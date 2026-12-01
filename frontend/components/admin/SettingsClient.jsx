'use client';
import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { api } from '@/lib/admin/client';

export default function SettingsClient() {
  const [s, setS] = useState(null);
  const [env, setEnv] = useState(null);
  const [msg, setMsg] = useState(null);
  const [saving, setSaving] = useState(false);
  useEffect(() => { api('/settings').then((r) => { setS(r.settings); setEnv(r.env); }).catch((e) => setMsg({ type: 'bad', text: e.message })); }, []);
  if (!s) return msg ? <div className="adm-alert adm-alert--bad">{msg.text}</div> : <p className="adm-muted">Loading…</p>;
  const set = (k, v) => setS((x) => ({ ...x, [k]: v }));

  async function save() {
    setSaving(true);
    try { const r = await api('/settings', { method: 'PUT', body: s }); setS(r.settings); setMsg({ type: 'ok', text: 'Settings saved' }); }
    catch (e) { setMsg({ type: 'bad', text: e.message }); }
    setSaving(false);
  }

  const text = (label, k, hint, rows = 120) => (
    <div className="adm-field">
      <label className="adm-label">{label}</label>
      <textarea className="adm-textarea" style={{ minHeight: rows }} value={s[k] ?? ''} onChange={(e) => set(k, e.target.value)} />
      {hint && <div className="adm-small adm-muted" style={{ marginTop: 4 }}>{hint}</div>}
    </div>
  );
  const num = (label, k) => (
    <div className="adm-field">
      <label className="adm-label">{label}</label>
      <input className="adm-input" type="number" value={s[k] ?? ''} onChange={(e) => set(k, e.target.value)} />
    </div>
  );

  return (
    <>
      <div className="adm-between">
        <div>
          <h1 className="adm-h1">Settings</h1>
          <p className="adm-sub" style={{ margin: 0 }}>How your outreach emails are written and sent.</p>
        </div>
        <button className="adm-btn adm-btn--primary" disabled={saving} onClick={save}><Save size={14} /> {saving ? 'Saving…' : 'Save settings'}</button>
      </div>
      {msg && <div className={`adm-alert ${msg.type === 'ok' ? 'adm-alert--ok' : 'adm-alert--bad'}`}>{msg.text}</div>}

      <div className="adm-split">
        <div className="adm-card">
          <div className="adm-section-title" style={{ marginTop: 0 }}>Sender</div>
          <div className="adm-field">
            <label className="adm-label">From name</label>
            <input className="adm-input" value={s.fromName} onChange={(e) => set('fromName', e.target.value)} />
          </div>
          {text('Signature (added to every email)', 'signature', null, 100)}
          {text('Opt-out line (P.S.)', 'optOutLine', null, 50)}

          <div className="adm-section-title">AI writing</div>
          {text('About you (your own words)', 'bio', null, 160)}
          {text('Proof points — the ONLY experience the AI may claim (one per line)', 'proofPoints', 'Keep these 100% true. Anything not listed here will not be claimed.', 180)}
          {text('Hard rules', 'rules', 'E.g. no company branding, no links, no prices.', 80)}
          <div className="adm-field">
            <label className="adm-label">AI model (OpenRouter id)</label>
            <input className="adm-input" value={s.model} onChange={(e) => set('model', e.target.value)} />
          </div>
        </div>

        <div className="adm-panel-sticky">
          <div className="adm-card" style={{ marginBottom: 16 }}>
            <div className="adm-section-title" style={{ marginTop: 0 }}>Sending limits</div>
            <div className="adm-form-grid">
              {num('Daily cap (emails/day)', 'dailyCap')}
              {num('Follow up after (days)', 'followUpDays')}
              {num('Min gap between emails (s)', 'minDelaySec')}
              {num('Max gap between emails (s)', 'maxDelaySec')}
            </div>
            <p className="adm-small adm-muted">A personal Gmail account can send ~500/day, but cold outreach above 30–50/day risks spam flags.</p>
          </div>
          <div className="adm-card" style={{ marginBottom: 16 }}>
            <div className="adm-section-title" style={{ marginTop: 0 }}>Do-not-contact list</div>
            {text('One email per line — these are never emailed', 'suppression', 'Add anyone who replies "no", unsubscribes or bounces.', 140)}
          </div>
          {env && (
            <div className="adm-card">
              <div className="adm-section-title" style={{ marginTop: 0 }}>Environment</div>
              <div className="adm-small" style={{ lineHeight: 1.9 }}>
                <div>Storage: <b>{env.storage}</b>{env.storage === 'file' ? ' (local dev — use Upstash Redis in production)' : ''}</div>
                <div>Gmail SMTP: <b>{env.smtp || 'not set'}</b> <span className="adm-muted">(SMTP_USER / SMTP_PASS env vars)</span></div>
                <div>AI drafts: <b>{env.ai ? 'ready' : 'OPENROUTER_API_KEY missing'}</b></div>
                <div>Image uploads: <b>{env.blob ? 'Vercel Blob' : 'local only / paste URLs'}</b></div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
