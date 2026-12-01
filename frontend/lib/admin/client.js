'use client';
/** Fetch wrapper for /admin/api (same-origin, so the browser's Basic Auth is reused). */
export async function api(path, { method = 'GET', body, form } = {}) {
  const res = await fetch(`/admin/api${path}`, {
    method,
    headers: form ? undefined : body ? { 'Content-Type': 'application/json' } : undefined,
    body: form || (body ? JSON.stringify(body) : undefined),
    cache: 'no-store',
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok && !data.reason) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

export const fmtDate = (iso) =>
  iso ? new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '—';

export const STATUS_LABELS = {
  new: 'New',
  drafted: 'Drafted',
  approved: 'Approved',
  sent: 'Sent',
  followup_drafted: 'Follow-up drafted',
  followup_approved: 'Follow-up approved',
  followed_up: 'Followed up',
  replied: 'Replied',
  won: 'Won',
  lost: 'Lost',
  bounced: 'Bounced',
  unsubscribed: 'Do not contact',
};
