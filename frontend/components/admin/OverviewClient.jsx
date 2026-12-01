'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, XCircle } from 'lucide-react';
import { api, fmtDate, STATUS_LABELS } from '@/lib/admin/client';

const ENV_ITEMS = [
  ['storage', 'Database (Upstash Redis)', (v) => v === 'redis' || v === 'file', (v) => (v === 'file' ? 'Local file (dev only)' : v === 'redis' ? 'Connected' : 'Not configured — add Upstash in Vercel')],
  ['smtp', 'Gmail SMTP (SMTP_USER / SMTP_PASS)', Boolean, (v) => (v ? 'Configured' : 'Not configured')],
  ['ai', 'AI drafts (OPENROUTER_API_KEY)', Boolean, (v) => (v ? 'Configured' : 'Not configured')],
  ['blob', 'Image uploads (Vercel Blob)', Boolean, (v) => (v ? 'Configured' : 'Optional — paste image URLs instead')],
];

export default function OverviewClient() {
  const [d, setD] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => { api('/overview').then(setD).catch((e) => setErr(e.message)); }, []);
  if (err) return <div className="adm-alert adm-alert--bad">{err}</div>;
  if (!d) return <p className="adm-muted">Loading…</p>;

  const s = d.byStatus;
  const stats = [
    ['Leads', d.totals.leads, '/admin/leads'],
    ['Ready to draft', s.new || 0, '/admin/leads?status=new'],
    ['Awaiting approval', (s.drafted || 0) + (s.followup_drafted || 0), '/admin/leads?status=drafted'],
    ['In send queue', (s.approved || 0) + (s.followup_approved || 0), '/admin/outreach'],
    ['Sent today', `${d.sentToday} / ${d.dailyCap}`, '/admin/outreach'],
    ['Follow-ups due', d.followUpsDue, '/admin/outreach'],
    ['Replied / won', (s.replied || 0) + (s.won || 0), '/admin/leads?status=replied'],
    ['Projects', `${d.totals.projects}${d.totals.hiddenProjects ? ` (${d.totals.hiddenProjects} hidden)` : ''}`, '/admin/projects'],
  ];

  return (
    <>
      <h1 className="adm-h1">Overview</h1>
      <p className="adm-sub">Leads, outreach and site content in one place.</p>
      <div className="adm-grid">
        {stats.map(([label, value, href]) => (
          <Link key={label} href={href} className="adm-card adm-stat" style={{ textDecoration: 'none' }}>
            <b>{value}</b><span>{label}</span>
          </Link>
        ))}
      </div>

      <div className="adm-split">
        <div className="adm-card">
          <h2 className="adm-section-title" style={{ marginTop: 0 }}>Recent activity</h2>
          {d.recent.length === 0 && <p className="adm-muted">Nothing yet — upload leads to get started.</p>}
          <table className="adm-table"><tbody>
            {d.recent.map((r, i) => (
              <tr key={i}>
                <td className="adm-small adm-muted">{fmtDate(r.ts)}</td>
                <td>{r.lead}</td>
                <td className="adm-small">{r.event.replace(/_/g, ' ')}</td>
              </tr>
            ))}
          </tbody></table>
        </div>
        <div className="adm-card">
          <h2 className="adm-section-title" style={{ marginTop: 0 }}>Setup</h2>
          {ENV_ITEMS.map(([key, label, ok, text]) => (
            <div key={key} className="adm-row" style={{ marginBottom: 10, alignItems: 'flex-start' }}>
              {ok(d.env[key]) ? <CheckCircle2 size={16} color="#22c55e" /> : <XCircle size={16} color="#f59e0b" />}
              <div><div>{label}</div><div className="adm-small adm-muted">{text(d.env[key])}</div></div>
            </div>
          ))}
          <h2 className="adm-section-title">Lead pipeline</h2>
          {Object.entries(s).length === 0 && <p className="adm-muted adm-small">No leads yet.</p>}
          {Object.entries(s).map(([k, v]) => (
            <div key={k} className="adm-row" style={{ justifyContent: 'space-between' }}>
              <span className={`adm-pill adm-pill--${k}`}>{STATUS_LABELS[k] || k}</span><span>{v}</span>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
