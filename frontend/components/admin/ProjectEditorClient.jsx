'use client';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Upload, Plus, X, Save } from 'lucide-react';
import { api } from '@/lib/admin/client';

const EMPTY = {
  slug: '', name: '', category: '', badge: '', badgeType: 'active', description: '', image: '', imageFit: '',
  videoUrl: '', liveUrl: '', githubUrl: '', href: '', stack: [], tags: [], features: [], specs: [], caseStudy: null, hidden: false,
};
const toLines = (a) => (Array.isArray(a) ? a.join('\n') : a || '');
const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80);

export default function ProjectEditorClient({ slug }) {
  const isNew = slug === 'new';
  const router = useRouter();
  const [p, setP] = useState(isNew ? EMPTY : null);
  const [err, setErr] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef(null);

  useEffect(() => {
    if (isNew) return;
    api(`/projects/${slug}`).then((r) => setP({ ...EMPTY, ...r.project })).catch((e) => setErr(e.message));
  }, [slug, isNew]);

  if (!p) return err ? <div className="adm-alert adm-alert--bad">{err}</div> : <p className="adm-muted">Loading…</p>;
  const set = (k, v) => setP((x) => ({ ...x, [k]: v }));
  const cs = p.caseStudy || { client: '', challenge: '', solution: '', results: [], quote: { text: '', author: '', role: '' } };
  const setCs = (k, v) => set('caseStudy', { ...cs, [k]: v });

  async function upload(file) {
    if (!file) return;
    const form = new FormData();
    form.append('file', file);
    setUploading(true); setErr('');
    try { const { url } = await api('/upload', { method: 'POST', form }); set('image', url); }
    catch (e) { setErr(e.message); }
    setUploading(false);
  }

  async function save() {
    setSaving(true); setErr('');
    const body = { ...p, stack: toLines(p.stack), tags: toLines(p.tags), features: toLines(p.features) };
    try {
      if (isNew) await api('/projects', { method: 'POST', body });
      else await api(`/projects/${slug}`, { method: 'PUT', body });
      router.push('/admin/projects');
    } catch (e) { setErr(e.message); setSaving(false); }
  }

  // Plain render helper (not a component) so inputs keep focus while typing
  const field = ({ label, k, ph, area, rows }) => (
    <div className="adm-field">
      <label className="adm-label">{label}</label>
      {area ? (
        <textarea className="adm-textarea" style={{ minHeight: rows || 110 }} placeholder={ph} value={toLines(p[k])} onChange={(e) => set(k, e.target.value)} />
      ) : (
        <input className="adm-input" placeholder={ph} value={p[k] || ''} onChange={(e) => set(k, e.target.value)} />
      )}
    </div>
  );

  return (
    <>
      <div className="adm-between">
        <div className="adm-row">
          <Link href="/admin/projects" className="adm-btn adm-btn--sm"><ArrowLeft size={12} /> Projects</Link>
          <h1 className="adm-h1" style={{ margin: 0 }}>{isNew ? 'New project' : p.name}</h1>
        </div>
        <div className="adm-row">
          {!isNew && <a className="adm-btn" href={p.href || `/projects/${slug}`} target="_blank" rel="noopener">View on site ↗</a>}
          <button className="adm-btn adm-btn--primary" disabled={saving} onClick={save}><Save size={14} /> {saving ? 'Saving…' : 'Save'}</button>
        </div>
      </div>
      {err && <div className="adm-alert adm-alert--bad">{err}</div>}

      <div className="adm-split">
        <div className="adm-card">
          <div className="adm-form-grid">
            <div className="adm-field">
              <label className="adm-label">Name *</label>
              <input className="adm-input" value={p.name} onChange={(e) => { set('name', e.target.value); if (isNew) set('slug', slugify(e.target.value)); }} />
            </div>
            {field({ label: 'Slug (URL) *', k: 'slug', ph: 'my-project' })}
            {field({ label: 'Category', k: 'category', ph: 'AI SaaS Product' })}
            {field({ label: 'Badge', k: 'badge', ph: 'Live Site' })}
          </div>
          {field({ label: 'Description *', k: 'description', area: true, rows: 120 })}
          <div className="adm-form-grid">
            {field({ label: 'Live URL', k: 'liveUrl', ph: 'https://…' })}
            {field({ label: 'GitHub URL', k: 'githubUrl', ph: 'https://github.com/…' })}
            {field({ label: 'Demo video URL', k: 'videoUrl', ph: '/videos/projects/x.mp4' })}
            {field({ label: 'Custom page link (optional)', k: 'href', ph: '/products/doott' })}
          </div>
          <div className="adm-form-grid">
            {field({ label: 'Stack (one per line, first 3–4 show on cards)', k: 'stack', area: true })}
            {field({ label: 'Tags (one per line)', k: 'tags', area: true })}
          </div>
          {field({ label: 'Key features (one per line)', k: 'features', area: true, rows: 140 })}

          <div className="adm-section-title">Technical specs</div>
          {(p.specs || []).map((s, i) => (
            <div key={i} className="adm-row" style={{ marginBottom: 6, flexWrap: 'nowrap' }}>
              <input className="adm-input" placeholder="Label" value={s.label} onChange={(e) => set('specs', p.specs.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))} />
              <input className="adm-input" placeholder="Value" value={s.value} onChange={(e) => set('specs', p.specs.map((x, j) => (j === i ? { ...x, value: e.target.value } : x)))} />
              <input className="adm-input" placeholder="Link (optional)" value={s.href || ''} onChange={(e) => set('specs', p.specs.map((x, j) => (j === i ? { ...x, href: e.target.value } : x)))} />
              <button className="adm-btn adm-btn--sm" onClick={() => set('specs', p.specs.filter((_, j) => j !== i))} aria-label="Remove"><X size={12} /></button>
            </div>
          ))}
          <button className="adm-btn adm-btn--sm" onClick={() => set('specs', [...(p.specs || []), { label: '', value: '', href: '' }])}><Plus size={12} /> Add spec</button>

          <div className="adm-section-title">Case study (optional — shown only when filled in)</div>
          <div className="adm-form-grid">
            <div className="adm-field"><label className="adm-label">Client</label><input className="adm-input" value={cs.client || ''} onChange={(e) => setCs('client', e.target.value)} /></div>
            <div />
          </div>
          <div className="adm-field"><label className="adm-label">The challenge</label><textarea className="adm-textarea" value={cs.challenge || ''} onChange={(e) => setCs('challenge', e.target.value)} /></div>
          <div className="adm-field"><label className="adm-label">What we built</label><textarea className="adm-textarea" value={cs.solution || ''} onChange={(e) => setCs('solution', e.target.value)} /></div>
          <label className="adm-label">Results (real numbers only)</label>
          {(cs.results || []).map((r, i) => (
            <div key={i} className="adm-row" style={{ marginBottom: 6, flexWrap: 'nowrap' }}>
              <input className="adm-input" style={{ width: 140 }} placeholder="60%" value={r.value} onChange={(e) => setCs('results', cs.results.map((x, j) => (j === i ? { ...x, value: e.target.value } : x)))} />
              <input className="adm-input" placeholder="less manual data entry" value={r.label} onChange={(e) => setCs('results', cs.results.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))} />
              <button className="adm-btn adm-btn--sm" onClick={() => setCs('results', cs.results.filter((_, j) => j !== i))}><X size={12} /></button>
            </div>
          ))}
          <button className="adm-btn adm-btn--sm" style={{ marginBottom: 14 }} onClick={() => setCs('results', [...(cs.results || []), { value: '', label: '' }])}><Plus size={12} /> Add result</button>
          <div className="adm-field"><label className="adm-label">Client quote (real, with permission)</label><textarea className="adm-textarea" style={{ minHeight: 70 }} value={cs.quote?.text || ''} onChange={(e) => setCs('quote', { ...cs.quote, text: e.target.value })} /></div>
          <div className="adm-form-grid">
            <div className="adm-field"><label className="adm-label">Quote author</label><input className="adm-input" value={cs.quote?.author || ''} onChange={(e) => setCs('quote', { ...cs.quote, author: e.target.value })} /></div>
            <div className="adm-field"><label className="adm-label">Author role</label><input className="adm-input" value={cs.quote?.role || ''} onChange={(e) => setCs('quote', { ...cs.quote, role: e.target.value })} /></div>
          </div>
        </div>

        <div className="adm-panel-sticky">
          <div className="adm-card">
            <label className="adm-label">Image *</label>
            {p.image ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img src={p.image} alt="" style={{ width: '100%', aspectRatio: '16/10', objectFit: p.imageFit || 'cover', borderRadius: 10, background: '#000', marginBottom: 10 }} />
            ) : <div className="adm-drop" style={{ marginBottom: 10 }} onClick={() => fileRef.current?.click()}>No image yet</div>}
            <div className="adm-row" style={{ marginBottom: 10 }}>
              <button className="adm-btn" disabled={uploading} onClick={() => fileRef.current?.click()}><Upload size={14} /> {uploading ? 'Uploading…' : 'Upload image'}</button>
              <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => upload(e.target.files?.[0])} />
            </div>
            <input className="adm-input" placeholder="…or paste an image URL" value={p.image || ''} onChange={(e) => set('image', e.target.value)} />
            <label className="adm-row adm-small" style={{ marginTop: 10 }}>
              <input type="checkbox" className="adm-chk" checked={p.imageFit === 'contain'} onChange={(e) => set('imageFit', e.target.checked ? 'contain' : '')} />
              Show whole image (no cropping) — for wide artwork/logos
            </label>
            <label className="adm-row adm-small" style={{ marginTop: 10 }}>
              <input type="checkbox" className="adm-chk" checked={!!p.hidden} onChange={(e) => set('hidden', e.target.checked)} />
              Hidden (not shown on the site)
            </label>
            <p className="adm-small adm-muted" style={{ marginTop: 12 }}>Use real screenshots of the project. Uploaded images: JPG/PNG/WebP up to 4 MB.</p>
          </div>
        </div>
      </div>
    </>
  );
}
