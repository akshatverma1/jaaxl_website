import { handler, json } from '@/lib/admin/http';
import { getSettings, saveSettings } from '@/lib/admin/settings';
import { storageMode } from '@/lib/store';
import { smtpConfigured } from '@/lib/admin/leads';

export const dynamic = 'force-dynamic';

const EDITABLE = ['fromName', 'signature', 'optOutLine', 'bio', 'proofPoints', 'rules', 'model', 'dailyCap', 'minDelaySec', 'maxDelaySec', 'followUpDays', 'suppression'];

export const GET = handler(async () =>
  json({
    settings: await getSettings(),
    env: {
      storage: storageMode,
      smtp: smtpConfigured() ? process.env.SMTP_USER : null,
      ai: Boolean(process.env.OPENROUTER_API_KEY),
      blob: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
    },
  })
);

export const PUT = handler(async (request) => {
  const body = await request.json();
  const patch = Object.fromEntries(Object.entries(body).filter(([k, v]) => EDITABLE.includes(k) && (typeof v === 'string' || typeof v === 'number')));
  for (const k of Object.keys(patch)) if (typeof patch[k] === 'string') patch[k] = patch[k].slice(0, 20000);
  return json({ settings: await saveSettings(patch) });
});
