import { handler, json } from '@/lib/admin/http';
import { getQueue, sendOne, sentToday, followUpsDue, smtpConfigured, applySentLog } from '@/lib/admin/leads';
import { getSettings } from '@/lib/admin/settings';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

export const GET = handler(async () => {
  const [queue, today, due, settings] = await Promise.all([getQueue(), sentToday(), followUpsDue(), getSettings()]);
  return json({
    queue: queue.map((l) => ({ id: l.id, name: l.name, email: l.email, status: l.status, subject: (l.status === 'followup_approved' ? l.followUp : l.draft)?.subject })),
    sentToday: today,
    dailyCap: settings.dailyCap,
    minDelaySec: settings.minDelaySec,
    maxDelaySec: settings.maxDelaySec,
    followUpsDue: due.map((l) => ({ id: l.id, name: l.name, email: l.email, sentAt: l.sentAt })),
    smtp: smtpConfigured() ? process.env.SMTP_USER : null,
  });
});

/** POST { action: 'send_next' } sends one queued email. POST { action: 'apply_sent_log', text } imports a log. */
export const POST = handler(async (request) => {
  const body = await request.json();
  if (body.action === 'send_next') {
    const r = await sendOne(null);
    const s = await getSettings();
    const wait = s.minDelaySec + Math.floor(Math.random() * (s.maxDelaySec - s.minDelaySec + 1));
    return json({ ...r, nextInSec: r.retryInSec ?? wait }, 200);
  }
  if (body.action === 'apply_sent_log') return json(await applySentLog(body.text || ''));
  return json({ error: 'Unknown action' }, 400);
});
