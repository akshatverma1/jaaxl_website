'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Upload, RefreshCw, Sparkles, Check, Send, Trash2, FileSearch, X } from 'lucide-react';
import { api, fmtDate, STATUS_LABELS } from '@/lib/admin/client';

const projectTitle = (l) => l.projects?.map((p) => p.title || p.link?.split('/projects/')[1]?.split('/')[1]?.replace(/-/g, ' ')).filter(Boolean).join(' · ') || '—';

export default function LeadsClient() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState(null);
  const [status, setStatus] = useState('all');
  const [q, setQ] = useState('');
  const [selected, setSelected] = useState(new Set());
  const [openId, setOpenId] = useState(null);
  const [busy, setBusy] = useState('');

  const load = useCallback(async () => {
    try {
      const { leads } = await api('/leads');
      setLeads(leads);
    } catch (e) {
      setMsg({ type: 'bad', text: e.message });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const s = new URLSearchParams(window.location.search).get('status');
    if (s) setStatus(s);
    load();
  }, [load]);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return leads.filter((l) =>
      (status === 'all' || l.status === status || (status === 'drafted' && l.status === 'followup_drafted')) &&
      (!needle || [l.name, l.email, projectTitle(l), l.notes].join(' ').toLowerCase().includes(needle))
    );
  }, [leads, status, q]);

  const counts = useMemo(() => leads.reduce((c, l) => ({ ...c, [l.status]: (c[l.status] || 0) + 1 }), {}), [leads]);
  const open = leads.find((l) => l.id === openId);
  const updateLead = (lead) => setLeads((ls) => ls.map((l) => (l.id === lead.id ? lead : l)));

  const toggle = (id) => setSelected((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const allVisibleSelected = filtered.length > 0 && filtered.every((l) => selected.has(l.id));
  const toggleAll = () => setSelected(allVisibleSelected ? new Set() : new Set(filtered.map((l) => l.id)));

  /** Run an action on each selected lead one by one (briefs/drafts take a few seconds each). */
  async function runEach(action, label) {
    const ids = [...selected];
    let ok = 0, fail = 0;
    for (const [i, id] of ids.entries()) {
      setBusy(`${label} ${i + 1}/${ids.length}…`);
      try { const { lead } = await api(`/leads/${id}`, { method: 'PATCH', body: { action } }); updateLead(lead); ok++; }
      catch { fail++; }
    }
    setBusy('');
    setMsg({ type: fail ? 'bad' : 'ok', text: `${label}: ${ok} done${fail ? `, ${fail} failed` : ''}` });
  }

  async function bulk(action, extra = {}) {
    if (action === 'delete' && !confirm(`Delete ${selected.size} lead(s)? This cannot be undone.`)) return;
    setBusy('Working…');
    try {
      const r = await api('/leads/bulk', { method: 'POST', body: { ids: [...selected], action, ...extra } });
      setMsg({ type: 'ok', text: `${r.count} lead(s) updated` });
      setSelected(new Set());
      await load();
    } catch (e) { setMsg({ type: 'bad', text: e.message }); }
    setBusy('');
  }

  return (
    <>
      <div className="adm-between">
        <div>
          <h1 className="adm-h1">Leads</h1>
          <p className="adm-sub" style={{ margin: 0 }}>{leads.length} leads · upload, research, draft and approve</p>
        </div>
        <button className="adm-btn" onClick={load}><RefreshCw size={14} /> Refresh</button>
      </div>

      <UploadBox onDone={(r) => { setMsg({ type: 'ok', text: `Imported: ${r.created} new, ${r.merged} merged into existing leads (${r.files.map((f) => `${f.file}: ${f.leads}`).join(', ')})` }); load(); }} onError={(e) => setMsg({ type: 'bad', text: e })} />

      {msg && <div className={`adm-alert ${msg.type === 'ok' ? 'adm-alert--ok' : 'adm-alert--bad'}`}>{msg.text} <button className="adm-btn adm-btn--sm" style={{ float: 'right' }} onClick={() => setMsg(null)}><X size={12} /></button></div>}

      <div className="adm-row" style={{ margin: '16px 0' }}>
        <select className="adm-select" style={{ width: 210 }} value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="all">All statuses ({leads.length})</option>
          {Object.entries(STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v} ({counts[k] || 0})</option>)}
        </select>
        <input className="adm-input" style={{ width: 260 }} placeholder="Search name, email, project…" value={q} onChange={(e) => setQ(e.target.value)} />
        {selected.size > 0 && (
          <>
            <span className="adm-muted">{selected.size} selected:</span>
            <button className="adm-btn" disabled={!!busy} onClick={() => runEach('brief', 'Fetching briefs')}><FileSearch size={14} /> Fetch briefs</button>
            <button className="adm-btn" disabled={!!busy} onClick={() => runEach('draft', 'Drafting')}><Sparkles size={14} /> Generate drafts</button>
            <button className="adm-btn adm-btn--ok" disabled={!!busy} onClick={() => bulk('approve')}><Check size={14} /> Approve</button>
            <select className="adm-select" style={{ width: 150 }} value="" disabled={!!busy} onChange={(e) => e.target.value && bulk('status', { status: e.target.value })}>
              <option value="">Set status…</option>
              {Object.entries(STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
            <button className="adm-btn adm-btn--danger" disabled={!!busy} onClick={() => bulk('delete')}><Trash2 size={14} /> Delete</button>
          </>
        )}
        {busy && <span className="adm-muted">{busy}</span>}
      </div>

      <div className="adm-split">
        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr>
                <th><input type="checkbox" className="adm-chk" checked={allVisibleSelected} onChange={toggleAll} aria-label="Select all" /></th>
                <th>Lead</th><th>Project</th><th>Status</th><th>Updated</th>
              </tr>
            </thead>
            <tbody>
              {loading && <tr><td colSpan={5} className="adm-muted">Loading…</td></tr>}
              {!loading && filtered.length === 0 && <tr><td colSpan={5} className="adm-muted">No leads here.</td></tr>}
              {filtered.map((l) => (
                <tr key={l.id} className={openId === l.id || selected.has(l.id) ? 'is-selected' : ''} style={{ cursor: 'pointer' }} onClick={() => setOpenId(l.id)}>
                  <td onClick={(e) => e.stopPropagation()}><input type="checkbox" className="adm-chk" checked={selected.has(l.id)} onChange={() => toggle(l.id)} aria-label={`Select ${l.name}`} /></td>
                  <td><div>{l.name || '—'}</div><div className="adm-small adm-muted">{l.email}</div></td>
                  <td className="adm-small"><div>{projectTitle(l)}</div><div className="adm-muted">{l.projects?.map((p) => p.budget).filter(Boolean).join(' · ')}</div></td>
                  <td><span className={`adm-pill adm-pill--${l.status}`}>{STATUS_LABELS[l.status] || l.status}</span>{l.draft?.warnings?.length > 0 && ['drafted', 'approved'].includes(l.status) && <div className="adm-small" style={{ color: '#fcd34d' }}>⚠ {l.draft.warnings.join(', ')}</div>}</td>
                  <td className="adm-small adm-muted">{fmtDate(l.updatedAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="adm-panel-sticky">
          {open ? <LeadPanel key={open.id} lead={open} onChange={updateLead} onDeleted={() => { setLeads((ls) => ls.filter((l) => l.id !== open.id)); setOpenId(null); }} /> : <div className="adm-card adm-muted">Select a lead to see its brief and draft.</div>}
        </div>
      </div>
    </>
  );
}

function UploadBox({ onDone, onError }) {
  const input = useRef(null);
  const [over, setOver] = useState(false);
  const [contacted, setContacted] = useState(false);
  const [busy, setBusy] = useState(false);
  async function upload(files) {
    if (!files?.length) return;
    const form = new FormData();
    [...files].forEach((f) => form.append('files', f));
    form.append('alreadyContacted', String(contacted));
    setBusy(true);
    try { onDone(await api('/leads/upload', { method: 'POST', form })); }
    catch (e) { onError(e.message); }
    setBusy(false);
    if (input.current) input.current.value = '';
  }
  return (
    <div className="adm-card">
      <div
        className={`adm-drop ${over ? 'is-over' : ''}`}
        onClick={() => input.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); upload(e.dataTransfer.files); }}
      >
        <Upload size={20} /><div>{busy ? 'Importing…' : 'Drop .xlsx / .csv lead files here, or click to choose'}</div>
        <div className="adm-small">Columns: Sno · PROJECT LINK · BUDGET · CLIENT NAME · CLIENT ID · OTHER CONTACT DETAILS (extra-email rows are merged). Duplicates are skipped.</div>
        <input ref={input} type="file" accept=".xlsx,.csv" multiple hidden onChange={(e) => upload(e.target.files)} />
      </div>
      <label className="adm-row adm-small" style={{ marginTop: 10 }}>
        <input type="checkbox" className="adm-chk" checked={contacted} onChange={(e) => setContacted(e.target.checked)} />
        These leads were already emailed (import them as &quot;Sent&quot; so they never get a first email again)
      </label>
    </div>
  );
}

function LeadPanel({ lead, onChange, onDeleted }) {
  const [draft, setDraft] = useState(lead.draft || { subject: '', body: '' });
  const [fu, setFu] = useState(lead.followUp || { subject: '', body: '' });
  const [notes, setNotes] = useState(lead.notes || '');
  const [busy, setBusy] = useState('');
  const [err, setErr] = useState('');

  async function act(body, label) {
    setBusy(label); setErr('');
    try {
      const r = await api(`/leads/${lead.id}`, { method: 'PATCH', body });
      if (r.lead) {
        onChange(r.lead);
        if (r.lead.draft) setDraft(r.lead.draft);
        if (r.lead.followUp) setFu(r.lead.followUp);
      } else if (r.ok === false) setErr(r.reason);
      if (body.action === 'send') {
        if (r.ok) { const { lead: fresh } = await api(`/leads/${lead.id}`); onChange(fresh); }
      }
    } catch (e) { setErr(e.message); }
    setBusy('');
  }
  const sent = Boolean(lead.sentAt);
  const canFollowUp = ['sent', 'followup_drafted', 'followup_approved'].includes(lead.status);

  return (
    <div className="adm-card">
      <div className="adm-between" style={{ marginBottom: 10 }}>
        <div>
          <div style={{ fontSize: 16 }}>{lead.name || lead.email}</div>
          <div className="adm-small adm-muted">{lead.emails?.join(', ')}</div>
          {lead.profile && <a className="adm-small" href={lead.profile} target="_blank" rel="noopener noreferrer">Profile ↗</a>}
        </div>
        <select className="adm-select" style={{ width: 170 }} value={lead.status} onChange={(e) => act({ status: e.target.value }, 'Saving')}>
          {Object.entries(STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </div>
      {err && <div className="adm-alert adm-alert--bad">{err}</div>}

      <div className="adm-between" style={{ marginBottom: 6 }}>
        <span className="adm-label" style={{ margin: 0 }}>Projects</span>
        <button className="adm-btn adm-btn--sm" disabled={!!busy} onClick={() => act({ action: 'brief' }, 'Fetching')}><FileSearch size={12} /> {lead.projects?.some((p) => p.fetchedAt) ? 'Refresh briefs' : 'Fetch briefs'}</button>
      </div>
      {lead.projects?.map((p, i) => (
        <div key={i} style={{ marginBottom: 10 }}>
          <a href={p.link} target="_blank" rel="noopener noreferrer">{p.title || 'Project link'} ↗</a>
          <span className="adm-small adm-muted"> · {p.budget || 'budget n/a'}{p.daysLeft != null ? ` · ${p.daysLeft} days left` : ''}{p.needsLogin ? ' · page needs login' : ''}</span>
          {p.brief && <div className="adm-brief" style={{ marginTop: 6 }}>{p.brief}</div>}
        </div>
      ))}

      <div className="adm-section-title">First email {sent && <span className="adm-pill adm-pill--sent">sent {fmtDate(lead.sentAt)}</span>}</div>
      {!sent && (
        <>
          <div className="adm-field"><input className="adm-input" placeholder="Subject" value={draft.subject || ''} onChange={(e) => setDraft({ ...draft, subject: e.target.value })} /></div>
          <div className="adm-field"><textarea className="adm-textarea" style={{ minHeight: 260 }} placeholder="Generate a draft, or write one…" value={draft.body || ''} onChange={(e) => setDraft({ ...draft, body: e.target.value })} /></div>
          {lead.draft?.warnings?.length > 0 && <div className="adm-alert">Check: {lead.draft.warnings.join(', ')}</div>}
          <div className="adm-row">
            <button className="adm-btn" disabled={!!busy} onClick={() => act({ action: 'draft' }, 'Drafting')}><Sparkles size={14} /> {lead.draft ? 'Regenerate' : 'Generate draft'}</button>
            <button className="adm-btn" disabled={!!busy || !draft.body} onClick={() => act({ draft: { subject: draft.subject, body: draft.body }, status: lead.status === 'new' ? 'drafted' : lead.status }, 'Saving')}>Save edits</button>
            <button className="adm-btn adm-btn--ok" disabled={!!busy || !draft.body || !draft.subject} onClick={async () => { await act({ draft: { subject: draft.subject, body: draft.body }, status: 'drafted' }, 'Saving'); await act({ action: 'approve' }, 'Approving'); }}><Check size={14} /> Approve</button>
            <button className="adm-btn adm-btn--primary" disabled={!!busy || lead.status !== 'approved'} onClick={() => confirm(`Send this email to ${lead.email} now?`) && act({ action: 'send' }, 'Sending')}><Send size={14} /> Send now</button>
          </div>
        </>
      )}
      {sent && <div className="adm-brief"><b>{lead.sentSubject || lead.draft?.subject}</b>{'\n\n'}{lead.draft?.body || '(sent outside the panel)'}</div>}

      {canFollowUp && (
        <>
          <div className="adm-section-title">Follow-up</div>
          <div className="adm-field"><input className="adm-input" placeholder="Subject" value={fu.subject || ''} onChange={(e) => setFu({ ...fu, subject: e.target.value })} /></div>
          <div className="adm-field"><textarea className="adm-textarea" style={{ minHeight: 180 }} value={fu.body || ''} onChange={(e) => setFu({ ...fu, body: e.target.value })} /></div>
          <div className="adm-row">
            <button className="adm-btn" disabled={!!busy} onClick={() => act({ action: 'followup' }, 'Drafting')}><Sparkles size={14} /> {lead.followUp ? 'Regenerate' : 'Generate follow-up'}</button>
            <button className="adm-btn adm-btn--ok" disabled={!!busy || !fu.body} onClick={async () => { await act({ followUp: { subject: fu.subject, body: fu.body } }, 'Saving'); await act({ action: 'approve_followup' }, 'Approving'); }}><Check size={14} /> Approve</button>
            <button className="adm-btn adm-btn--primary" disabled={!!busy || lead.status !== 'followup_approved'} onClick={() => confirm(`Send the follow-up to ${lead.email} now?`) && act({ action: 'send' }, 'Sending')}><Send size={14} /> Send now</button>
          </div>
        </>
      )}

      <div className="adm-section-title">Notes</div>
      <textarea className="adm-textarea" style={{ minHeight: 70 }} value={notes} onChange={(e) => setNotes(e.target.value)} onBlur={() => notes !== (lead.notes || '') && act({ notes }, 'Saving')} placeholder="Call notes, reply summary…" />

      <div className="adm-section-title">History</div>
      <div className="adm-log">{(lead.history || []).slice().reverse().map((h, i) => <div key={i}>{fmtDate(h.ts)} — {h.event.replace(/_/g, ' ')}{h.error ? `: ${h.error}` : ''}</div>)}</div>

      <div className="adm-row" style={{ marginTop: 14, justifyContent: 'space-between' }}>
        <span className="adm-small adm-muted">{busy}</span>
        <button className="adm-btn adm-btn--danger adm-btn--sm" onClick={async () => { if (confirm('Delete this lead?')) { await api(`/leads/${lead.id}`, { method: 'DELETE' }); onDeleted(); } }}><Trash2 size={12} /> Delete lead</button>
      </div>
    </div>
  );
}
