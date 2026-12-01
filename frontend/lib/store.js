/**
 * Tiny document store: named collections of JSON documents keyed by `id`.
 *   Production: Redis hash per collection (`jaqyi:<collection>`).
 *   Local dev without Redis: JSON files in frontend/.data/ (git-ignored).
 * Server-only — never import this from a Client Component.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { hasRedis, redis, redisPipeline, redisCachedGet } from '@/lib/redis';

const PREFIX = 'jaqyi:';
const DATA_DIR = path.join(process.cwd(), '.data');
const onVercel = Boolean(process.env.VERCEL);

export const storageMode = hasRedis ? 'redis' : onVercel ? 'unconfigured' : 'file';

export class StorageNotConfigured extends Error {
  constructor() {
    super('Storage is not configured. Add Upstash Redis (UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN) in Vercel.');
    this.code = 'STORAGE_NOT_CONFIGURED';
  }
}

// ── file fallback ─────────────────────────────────────────────
async function readFile(coll) {
  try {
    return JSON.parse(await fs.readFile(path.join(DATA_DIR, `${coll}.json`), 'utf8'));
  } catch {
    return {};
  }
}
async function writeFile(coll, map) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const file = path.join(DATA_DIR, `${coll}.json`);
  await fs.writeFile(`${file}.tmp`, JSON.stringify(map, null, 1));
  await fs.rename(`${file}.tmp`, file); // atomic replace
}

const parseAll = (flat) => {
  // Upstash HGETALL returns [field, value, field, value, ...]
  const out = [];
  for (let i = 0; i < (flat?.length || 0); i += 2) {
    try { out.push(JSON.parse(flat[i + 1])); } catch { /* skip corrupt */ }
  }
  return out;
};

/** List every document. `cacheTags` makes the read cacheable for public pages. */
export async function list(coll, { cacheTags } = {}) {
  if (storageMode === 'redis') {
    const flat = cacheTags ? await redisCachedGet(['hgetall', PREFIX + coll], cacheTags) : await redis('HGETALL', PREFIX + coll);
    return parseAll(flat);
  }
  if (storageMode === 'unconfigured') return [];
  return Object.values(await readFile(coll));
}

export async function get(coll, id) {
  if (storageMode === 'redis') {
    const raw = await redis('HGET', PREFIX + coll, id);
    return raw ? JSON.parse(raw) : null;
  }
  if (storageMode === 'unconfigured') return null;
  return (await readFile(coll))[id] || null;
}

export async function putMany(coll, docs) {
  if (!docs.length) return;
  if (storageMode === 'unconfigured') throw new StorageNotConfigured();
  if (storageMode === 'redis') {
    const cmd = ['HSET', PREFIX + coll];
    for (const d of docs) cmd.push(d.id, JSON.stringify(d));
    await redisPipeline([cmd]);
    return;
  }
  const map = await readFile(coll);
  for (const d of docs) map[d.id] = d;
  await writeFile(coll, map);
}

export const put = (coll, doc) => putMany(coll, [doc]);

export async function remove(coll, ids) {
  ids = [].concat(ids);
  if (!ids.length) return;
  if (storageMode === 'unconfigured') throw new StorageNotConfigured();
  if (storageMode === 'redis') {
    await redisPipeline([['HDEL', PREFIX + coll, ...ids]]);
    return;
  }
  const map = await readFile(coll);
  for (const id of ids) delete map[id];
  await writeFile(coll, map);
}

/** Atomic-ish counter (used for the daily send cap). */
export async function incr(key, ttlSeconds) {
  if (storageMode === 'unconfigured') throw new StorageNotConfigured();
  if (storageMode === 'redis') {
    const [n] = await redisPipeline([['INCR', PREFIX + key], ['EXPIRE', PREFIX + key, String(ttlSeconds)]]);
    return n;
  }
  const map = await readFile('_counters');
  map[key] = { id: key, n: (map[key]?.n || 0) + 1 };
  await writeFile('_counters', map);
  return map[key].n;
}

export async function getCounter(key) {
  if (storageMode === 'redis') return Number((await redis('GET', PREFIX + key)) || 0);
  if (storageMode === 'unconfigured') return 0;
  return (await readFile('_counters'))[key]?.n || 0;
}
