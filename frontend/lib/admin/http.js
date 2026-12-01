/** Helpers for /admin/api route handlers (auth itself is enforced by proxy.js). */
export const json = (data, status = 200) =>
  Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } });

/** Block cross-site writes: mutating requests must come from our own pages. */
export function sameOrigin(request) {
  if (request.method === 'GET' || request.method === 'HEAD') return true;
  const origin = request.headers.get('origin');
  if (!origin) return false;
  try {
    return new URL(origin).host === request.headers.get('host');
  } catch {
    return false;
  }
}

/** Wrap a handler: origin check + uniform error responses. */
export function handler(fn) {
  return async (request, ctx) => {
    if (!sameOrigin(request)) return json({ error: 'Forbidden' }, 403);
    try {
      return await fn(request, ctx);
    } catch (e) {
      if (e.code === 'STORAGE_NOT_CONFIGURED') return json({ error: e.message, code: e.code }, 503);
      console.error('[admin api]', e);
      return json({ error: e.message || 'Server error' }, 500);
    }
  };
}
