/** Outreach settings, editable in /admin/settings. */
import { get, put } from '@/lib/store';

export const DEFAULT_SETTINGS = {
  id: 'main',
  fromName: 'Akshat Verma',
  signature: `Best,
Akshat Verma
Full-stack & AI Automation Developer
+91 91096 21850 (call / WhatsApp)`,
  optOutLine: 'P.S. If this isn\'t relevant, just reply "no" and I won\'t follow up.',
  bio: `I build things — fast, lean, and with intent.
Currently running a creative software studio delivering web apps, mobile products, AI automation pipelines, and digital marketing solutions for clients across India and beyond.
Alongside that, I've spent nearly a year as a Software Engineer Intern at Deal Source B.V. (Netherlands) — working on real data engineering challenges at an international scale.
My background spans full-stack development, AI/automation workflows (n8n, LangChain, LLM integrations), and systems thinking — with roots in Electronics & Communications Engineering.
Previously founded Onkaam, built internal tech at Aashirwad Enterprises, and briefly worked at Walkover.`,
  proofPoints: [
    'Software Engineer Intern at Deal Source B.V. (Netherlands) for nearly a year — data engineering at international scale',
    'Built an ERP for a precision sheet-metal manufacturer: machine maintenance, gauge management, certificates, inventory, laser-cutting cost calculation',
    'Built and run a B2B data platform with 40M+ records (do not name it)',
    'Built an AI HR agent: resume shortlisting and HR Q&A',
    'Built AI lead-generation pipelines, scrapers and AI sales agents (n8n, LangChain, LLMs)',
    'Built a healthcare platform for patients, hospitals and doctors',
    'Built a wellness content platform',
    'Builds with Claude and other LLM tools daily',
  ].join('\n'),
  rules: `Never mention JAQYI, Doott or any company/brand of mine. Never include links or prices. Never claim experience that is not in the proof points. Do not name past clients.`,
  model: 'google/gemini-3.5-flash',
  dailyCap: 40,
  minDelaySec: 60,
  maxDelaySec: 120,
  followUpDays: 4,
  suppression: '', // one email per line — never contacted
};

export async function getSettings() {
  const saved = await get('settings', 'main');
  return { ...DEFAULT_SETTINGS, ...(saved || {}) };
}

export async function saveSettings(patch) {
  const current = await getSettings();
  const next = { ...current, ...patch, id: 'main' };
  next.dailyCap = Math.max(1, Math.min(400, Number(next.dailyCap) || DEFAULT_SETTINGS.dailyCap));
  next.minDelaySec = Math.max(20, Number(next.minDelaySec) || 60);
  next.maxDelaySec = Math.max(next.minDelaySec, Number(next.maxDelaySec) || 120);
  next.followUpDays = Math.max(1, Number(next.followUpDays) || 4);
  await put('settings', next);
  return next;
}

export const suppressionSet = (settings) =>
  new Set(String(settings.suppression || '').split(/[\s,;]+/).map((e) => e.trim().toLowerCase()).filter(Boolean));
