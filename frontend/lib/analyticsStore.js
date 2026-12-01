/**
 * Analytics event storage.
 *
 * Uses Upstash Redis (or Vercel KV, which is Upstash under the hood) over its
 * REST API when configured, so events survive cold starts and are shared by
 * every serverless instance. Falls back to an in-memory buffer for local dev.
 *
 * Env vars (either pair works):
 *   UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN
 *   KV_REST_API_URL        + KV_REST_API_TOKEN
 */

export const MAX_EVENTS = 5000;
const KEY = 'jaqyi:analytics:events';

import { hasRedis, redisPipeline } from '@/lib/redis';

export const isPersistent = hasRedis;

const memoryEvents = []; // newest first

export async function addEvent(event) {
  if (!isPersistent) {
    memoryEvents.unshift(event);
    if (memoryEvents.length > MAX_EVENTS) memoryEvents.length = MAX_EVENTS;
    return;
  }
  await redisPipeline([
    ['LPUSH', KEY, JSON.stringify(event)],
    ['LTRIM', KEY, '0', String(MAX_EVENTS - 1)],
  ]);
}

export async function getEvents() {
  if (!isPersistent) return memoryEvents;
  const [result] = await redisPipeline([['LRANGE', KEY, '0', String(MAX_EVENTS - 1)]]);
  return (result || [])
    .map((raw) => {
      try {
        return JSON.parse(raw);
      } catch {
        return null;
      }
    })
    .filter(Boolean);
}
