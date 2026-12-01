'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Plus, ArrowUp, ArrowDown, Eye, EyeOff, Pencil, Trash2, ExternalLink } from 'lucide-react';
import { api } from '@/lib/admin/client';

export default function ProjectsListClient() {
  const [projects, setProjects] = useState(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const load = () => api('/projects').then((r) => setProjects(r.projects)).catch((e) => setErr(e.message));
  useEffect(() => { load(); }, []);

  async function move(i, dir) {
    const next = [...projects];
    const j = i + dir;
    if (j < 0 || j >= next.length) return;
    [next[i], next[j]] = [next[j], next[i]];
    setProjects(next);
    setBusy(true);
    try { await api('/projects', { method: 'POST', body: { action: 'reorder', slugs: next.map((p) => p.slug) } }); }
    catch (e) { setErr(e.message); load(); }
    setBusy(false);
  }
  async function toggleHidden(p) {
    setBusy(true);
    try { await api(`/projects/${p.slug}`, { method: 'PUT', body: { ...p, hidden: !p.hidden } }); await load(); }
    catch (e) { setErr(e.message); }
    setBusy(false);
  }
  async function del(p) {
    if (!confirm(`Delete "${p.name}"? It disappears from the site immediately.`)) return;
    setBusy(true);
    try { await api(`/projects/${p.slug}`, { method: 'DELETE' }); await load(); }
    catch (e) { setErr(e.message); }
    setBusy(false);
  }

  return (
    <>
      <div className="adm-between">
        <div>
          <h1 className="adm-h1">Projects</h1>
          <p className="adm-sub" style={{ margin: 0 }}>Portfolio shown on jaqyi.com · order here = order on the site</p>
        </div>
        <Link href="/admin/projects/new" className="adm-btn adm-btn--primary"><Plus size={14} /> New project</Link>
      </div>
      {err && <div className="adm-alert adm-alert--bad">{err}</div>}
      {!projects ? <p className="adm-muted">Loading…</p> : (
        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead><tr><th>Order</th><th></th><th>Project</th><th>Links</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {projects.map((p, i) => (
                <tr key={p.slug} style={{ opacity: p.hidden ? 0.5 : 1 }}>
                  <td>
                    <div className="adm-row" style={{ gap: 4 }}>
                      <button className="adm-btn adm-btn--sm" disabled={busy || i === 0} onClick={() => move(i, -1)} aria-label="Move up"><ArrowUp size={12} /></button>
                      <button className="adm-btn adm-btn--sm" disabled={busy || i === projects.length - 1} onClick={() => move(i, 1)} aria-label="Move down"><ArrowDown size={12} /></button>
                    </div>
                  </td>
                  <td>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={p.image} alt="" className="adm-thumb" style={{ objectFit: p.imageFit || 'cover' }} /></td>
                  <td><div>{p.name}</div><div className="adm-small adm-muted">{p.category} · /{p.slug}{p.hasVideo ? ' · video' : ''}{p.caseStudy ? ' · case study' : ''}</div></td>
                  <td className="adm-small">
                    {p.liveUrl && <a href={p.liveUrl} target="_blank" rel="noopener noreferrer">Live ↗ </a>}
                    {p.githubUrl && <a href={p.githubUrl} target="_blank" rel="noopener noreferrer">GitHub ↗</a>}
                  </td>
                  <td><span className={`adm-pill ${p.hidden ? 'adm-pill--lost' : 'adm-pill--sent'}`}>{p.hidden ? 'Hidden' : 'Live'}</span></td>
                  <td>
                    <div className="adm-row" style={{ gap: 4, justifyContent: 'flex-end' }}>
                      <a className="adm-btn adm-btn--sm" href={p.href || `/projects/${p.slug}`} target="_blank" rel="noopener" aria-label="View"><ExternalLink size={12} /></a>
                      <button className="adm-btn adm-btn--sm" disabled={busy} onClick={() => toggleHidden(p)} title={p.hidden ? 'Show on site' : 'Hide from site'}>{p.hidden ? <Eye size={12} /> : <EyeOff size={12} />}</button>
                      <Link className="adm-btn adm-btn--sm" href={`/admin/projects/${p.slug}`}><Pencil size={12} /> Edit</Link>
                      <button className="adm-btn adm-btn--sm adm-btn--danger" disabled={busy} onClick={() => del(p)} aria-label="Delete"><Trash2 size={12} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
