/**
 * Minimal Upstash Redis REST client (also works with Vercel KV).
 * Env (either pair): UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN, or KV_REST_API_URL + KV_REST_API_TOKEN
 */
const REDIS_URL = (process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || '').replace(/\/+$/, '');
const REDIS_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || '';

export const hasRedis = Boolean(REDIS_URL && REDIS_TOKEN);

const authHeaders = () => ({ Authorization: `Bearer ${REDIS_TOKEN}` });

/** Run several commands in one round trip. Each command is an array of strings. */
export async function redisPipeline(commands) {
  const res = await fetch(`${REDIS_URL}/pipeline`, {
    method: 'POST',
    headers: { ...authHeaders(), 'Content-Type': 'application/json' },
    body: JSON.stringify(commands),
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(`Redis error ${res.status}`);
  const out = await res.json();
  const err = out.find?.((r) => r.error);
  if (err) throw new Error(`Redis: ${err.error}`);
  return out.map((r) => r.result);
}

export async function redis(...command) {
  const [result] = await redisPipeline([command.map(String)]);
  return result;
}

/**
 * Cacheable read (GET request) so public pages can be statically rendered and
 * revalidated with revalidateTag/revalidatePath after an admin edit.
 */
export async function redisCachedGet(command, tags = []) {
  const path = command.map((c) => encodeURIComponent(String(c))).join('/');
  const res = await fetch(`${REDIS_URL}/${path}`, {
    headers: authHeaders(),
    cache: 'force-cache',
    next: { tags },
  });
  if (!res.ok) throw new Error(`Redis error ${res.status}`);
  return (await res.json()).result;
}
