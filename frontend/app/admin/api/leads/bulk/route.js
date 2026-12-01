import { handler, json } from '@/lib/admin/http';
import { get, put, remove } from '@/lib/admin/leads';

export const dynamic = 'force-dynamic';

/** Bulk: { ids: [...], action: 'approve' | 'status' | 'delete', status? } */
export const POST = handler(async (request) => {
  const { ids = [], action, status } = await request.json();
  if (!Array.isArray(ids) || !ids.length) return json({ error: 'No leads selected' }, 400);
  if (action === 'delete') {
    await remove('leads', ids);
    return json({ ok: true, count: ids.length });
  }
  const now = new Date().toISOString();
  let count = 0;
  for (const id of ids) {
    const lead = await get('leads', id);
    if (!lead) continue;
    if (action === 'approve') {
      if (lead.status === 'drafted' && lead.draft?.body) { lead.status = 'approved'; lead.approvedAt = now; count++; }
      else if (lead.status === 'followup_drafted' && lead.followUp?.body) { lead.status = 'followup_approved'; lead.approvedAt = now; count++; }
      else continue;
    } else if (action === 'status' && status) {
      lead.status = status; count++;
    } else continue;
    lead.updatedAt = now;
    lead.history = [...(lead.history || []), { ts: now, event: `bulk_${action}` }].slice(-50);
    await put('leads', lead);
  }
  return json({ ok: true, count });
});
