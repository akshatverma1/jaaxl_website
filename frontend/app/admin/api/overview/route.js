import { handler, json } from '@/lib/admin/http';
import { list, sentToday, followUpsDue, smtpConfigured } from '@/lib/admin/leads';
import { getSettings } from '@/lib/admin/settings';
import { getAdminProjects } from '@/lib/projects';
import { storageMode } from '@/lib/store';

export const dynamic = 'force-dynamic';

export const GET = handler(async () => {
  const [leads, today, due, settings, projects] = await Promise.all([list('leads'), sentToday(), followUpsDue(), getSettings(), getAdminProjects()]);
  const byStatus = {};
  for (const l of leads) byStatus[l.status] = (byStatus[l.status] || 0) + 1;
  const recent = leads
    .flatMap((l) => (l.history || []).map((h) => ({ ...h, lead: l.name || l.email, id: l.id })))
    .sort((a, b) => b.ts.localeCompare(a.ts))
    .slice(0, 12);
  return json({
    totals: { leads: leads.length, projects: projects.length, hiddenProjects: projects.filter((p) => p.hidden).length },
    byStatus,
    sentToday: today,
    dailyCap: settings.dailyCap,
    followUpsDue: due.length,
    recent,
    env: { storage: storageMode, smtp: smtpConfigured(), ai: Boolean(process.env.OPENROUTER_API_KEY), blob: Boolean(process.env.BLOB_READ_WRITE_TOKEN) },
  });
});
