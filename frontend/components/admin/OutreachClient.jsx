'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Play, Square, Sparkles, RefreshCw } from 'lucide-react';
import { api, fmtDate, STATUS_LABELS } from '@/lib/admin/client';

export default function OutreachClient() {
  const [d, setD] = useState(null);
  const [err, setErr] = useState('');
  const [running, setRunning] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [log, setLog] = useState([]);
  const [busy, setBusy] = useState('');
  const [sentLog, setSentLog] = useState('');
  const stopRef = useRef(false);

  const load = useCallback(() => api('/outbox').then(setD).catch((e) => setErr(e.message)), []);
  useEffect(() => { load(); }, [load]);
  const addLog = (line) => setLog((l) => [`${new Date().toLocaleTimeString('en-IN')} ${line}`, ...l].slice(0, 200));

  // Warn before closing the tab while a batch is running
  useEffect(() => {
    if (!running) return;
    const h = (e) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', h);
    return () => window.removeEventListener('beforeunload', h);
  }, [running]);

  async function wait(sec) {
    for (let s = sec; s > 0; s--) {
      if (stopRef.current) return;
      setCountdown(s);
      await new Promise((r) => setTimeout(r, 1000));
    }
    setCountdown(0);
  }

  async function start() {
    if (!d?.queue.length) return;
    if (!confirm(`Start sending ${d.queue.length} approved email(s) from ${d.smtp}? Keep this tab open.`)) return;
    stopRef.current = false;
    setRunning(true);
    addLog('▶ started');
    while (!stopRef.current) {
      let r;
      try { r = await api('/outbox', { method: 'POST', body: { action: 'send_next' } }); }
      catch (e) { addLog(`✗ ${e.message}`); break; }
      if (r.ok) addLog(`✓ sent to ${r.lead.name || ''} <${r.lead.email}> (${r.sentToday} today)`);
      else if (r.reason === 'too_soon') addLog(`… waiting ${r.retryInSec}s (minimum gap)`);
      else { addLog(`■ ${r.reason}`); break; }
      const fresh = await api('/outbox');
      setD(fresh);
      if (!fresh.queue.length) { addLog('✓ queue empty — done'); break; }
      await wait(r.nextInSec || 60);
    }
    stopRef.current = false;
    setRunning(false);
    setCountdown(0);
    load();
  }

  async function draftFollowUps() {
    const due = d.followUpsDue;
    let ok = 0;
    for (const [i, l] of due.entries()) {
      setBusy(`Drafting follow-up ${i + 1}/${due.length}…`);
      try { await api(`/leads/${l.id}`, { method: 'PATCH', body: { action: 'followup' } }); ok++; } catch (e) { addLog(`✗ follow-up for ${l.email}: ${e.message}`); }
    }
    setBusy('');
    addLog(`✓ ${ok} follow-up draft(s) created — review and approve them on the Leads page`);
    load();
  }

  async function applyLog() {
    setBusy('Importing…');
    try {
      const r = await api('/outbox', { method: 'POST', body: { action: 'apply_sent_log', text: sentLog } });
      addLog(`✓ send log applied: ${r.matched} matched, ${r.unmatched} unmatched`);
      setSentLog('');
      load();
    } catch (e) { addLog(`✗ ${e.message}`); }
    setBusy('');
  }

  if (err) return <div className="adm-alert adm-alert--bad">{err}</div>;
  if (!d) return <p className="adm-muted">Loading…</p>;
  const capLeft = Math.max(0, d.dailyCap - d.sentToday);

  return (
    <>
      <div className="adm-between">
        <div>
          <h1 className="adm-h1">Outreach</h1>
          <p className="adm-sub" style={{ margin: 0 }}>Sends approved emails one at a time from your Gmail, {d.minDelaySec}–{d.maxDelaySec}s apart.</p>
        </div>
        <button className="adm-btn" onClick={load} disabled={running}><RefreshCw size={14} /> Refresh</button>
      </div>

      {!d.smtp && <div className="adm-alert adm-alert--bad">Gmail is not configured. Set SMTP_USER and SMTP_PASS (a Gmail App Password) in your environment.</div>}

      <div className="adm-grid">
        <div className="adm-card adm-stat"><b>{d.queue.length}</b><span>In queue</span></div>
        <div className="adm-card adm-stat"><b>{d.sentToday} / {d.dailyCap}</b><span>Sent today (IST)</span></div>
        <div className="adm-card adm-stat"><b>{d.followUpsDue.length}</b><span>Follow-ups due</span></div>
        <div className="adm-card adm-stat"><b className="adm-small" style={{ fontSize: 14 }}>{d.smtp || '—'}</b><span>Sending from</span></div>
      </div>

      <div className="adm-split">
        <div>
          <div className="adm-card" style={{ marginBottom: 16 }}>
            <div className="adm-between" style={{ marginBottom: 10 }}>
              <span className="adm-section-title" style={{ margin: 0 }}>Send queue</span>
              {running ? (
                <button className="adm-btn adm-btn--danger" onClick={() => { stopRef.current = true; addLog('■ stopping…'); }}><Square size={14} /> Stop {countdown ? `(next in ${countdown}s)` : ''}</button>
              ) : (
                <button className="adm-btn adm-btn--primary" disabled={!d.smtp || !d.queue.length || !capLeft} onClick={start}><Play size={14} /> Start sending</button>
              )}
            </div>
            {!capLeft && <div className="adm-alert">Daily cap reached — sending resumes tomorrow (IST).</div>}
            {d.queue.length === 0 && <p className="adm-muted">Nothing approved yet. Approve drafts on the <Link href="/admin/leads?status=drafted">Leads page</Link>.</p>}
            <table className="adm-table"><tbody>
              {d.queue.map((l, i) => (
                <tr key={l.id}>
                  <td className="adm-muted">{i + 1}</td>
                  <td><div>{l.name || l.email}</div><div className="adm-small adm-muted">{l.email}</div></td>
                  <td className="adm-small">{l.subject}</td>
                  <td><span className={`adm-pill adm-pill--${l.status}`}>{STATUS_LABELS[l.status]}</span></td>
                </tr>
              ))}
            </tbody></table>
          </div>

          <div className="adm-card">
            <div className="adm-between" style={{ marginBottom: 10 }}>
              <span className="adm-section-title" style={{ margin: 0 }}>Follow-ups due</span>
              <button className="adm-btn" disabled={!d.followUpsDue.length || !!busy || running} onClick={draftFollowUps}><Sparkles size={14} /> Draft all follow-ups</button>
            </div>
            {d.followUpsDue.length === 0 && <p className="adm-muted">No follow-ups due yet.</p>}
            <table className="adm-table"><tbody>
              {d.followUpsDue.map((l) => (
                <tr key={l.id}><td>{l.name || l.email}</td><td className="adm-small adm-muted">{l.email}</td><td className="adm-small adm-muted">sent {fmtDate(l.sentAt)}</td></tr>
              ))}
            </tbody></table>
          </div>
        </div>

        <div>
          <div className="adm-card" style={{ marginBottom: 16 }}>
            <span className="adm-section-title" style={{ marginTop: 0, display: 'block' }}>Activity</span>
            <div className="adm-log" style={{ minHeight: 160 }}>{log.length ? log.map((l, i) => <div key={i}>{l}</div>) : <span className="adm-muted">Start sending to see live progress.</span>}</div>
            {busy && <p className="adm-small adm-muted">{busy}</p>}
          </div>
          <div className="adm-card">
            <span className="adm-section-title" style={{ marginTop: 0, display: 'block' }}>Import a send log</span>
            <p className="adm-small adm-muted">Paste JSON lines (<code>{'{"ts","to","subject","status":"sent","messageId"}'}</code>) for emails sent outside the panel. Matching leads are marked Sent and their follow-ups will thread.</p>
            <textarea className="adm-textarea" value={sentLog} onChange={(e) => setSentLog(e.target.value)} placeholder='{"ts":"2026-11-05T15:06:40Z","to":"client@example.com","subject":"…","status":"sent"}' />
            <button className="adm-btn" style={{ marginTop: 8 }} disabled={!sentLog.trim() || !!busy} onClick={applyLog}>Apply log</button>
          </div>
        </div>
      </div>
    </>
  );
}
