import { handler, json } from '@/lib/admin/http';
import { get, put, remove, refreshBriefs, generateDraft, sendOne, STATUSES } from '@/lib/admin/leads';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

export const GET = handler(async (_req, { params }) => {
  const lead = await get('leads', (await params).id);
  return lead ? json({ lead }) : json({ error: 'Not found' }, 404);
});

/** PATCH: edit fields, or run an action: { action: 'brief' | 'draft' | 'followup' | 'approve' | 'approve_followup' | 'send' } */
export const PATCH = handler(async (request, { params }) => {
  const { id } = await params;
  const body = await request.json();
  let lead = await get('leads', id);
  if (!lead) return json({ error: 'Not found' }, 404);
  const now = new Date().toISOString();

  switch (body.action) {
    case 'brief': lead = await refreshBriefs(lead); break;
    case 'draft': lead = await generateDraft(lead, 'initial'); break;
    case 'followup': lead = await generateDraft(lead, 'followup'); break;
    case 'approve':
      if (!lead.draft?.body) return json({ error: 'Nothing to approve' }, 400);
      lead.status = 'approved'; lead.approvedAt = now; break;
    case 'approve_followup':
      if (!lead.followUp?.body) return json({ error: 'No follow-up to approve' }, 400);
      lead.status = 'followup_approved'; lead.approvedAt = now; break;
    case 'send': {
      if (!['approved', 'followup_approved'].includes(lead.status)) return json({ error: 'Approve it first' }, 400);
      const r = await sendOne(id);
      return json(r, r.ok ? 200 : 409);
    }
    default: {
      // plain edits
      if (body.draft) lead.draft = { ...lead.draft, ...pick(body.draft, ['subject', 'body']), edited: true };
      if (body.followUp) lead.followUp = { ...lead.followUp, ...pick(body.followUp, ['subject', 'body']), edited: true };
      if (typeof body.notes === 'string') lead.notes = body.notes.slice(0, 5000);
      if (typeof body.name === 'string') lead.name = body.name.slice(0, 200);
      if (body.status) {
        if (!STATUSES.includes(body.status)) return json({ error: 'Bad status' }, 400);
        lead.status = body.status;
      }
      lead.history = [...(lead.history || []), { ts: now, event: 'edited' }].slice(-50);
    }
  }
  lead.updatedAt = now;
  await put('leads', lead);
  return json({ lead });
});

export const DELETE = handler(async (_req, { params }) => {
  await remove('leads', (await params).id);
  return json({ ok: true });
});

const pick = (o, keys) => Object.fromEntries(keys.filter((k) => typeof o[k] === 'string').map((k) => [k, o[k]]));
