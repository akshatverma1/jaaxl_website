import { handler, json } from '@/lib/admin/http';
import { list } from '@/lib/admin/leads';

export const dynamic = 'force-dynamic';

export const GET = handler(async () => {
  const leads = await list('leads');
  leads.sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));
  return json({ leads });
});
