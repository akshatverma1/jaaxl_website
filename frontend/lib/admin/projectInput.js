/** Validate + normalise a project submitted from the admin form. */
const lines = (v) => (Array.isArray(v) ? v : String(v || '').split('\n')).map((s) => String(s).trim()).filter(Boolean);
const str = (v, max = 2000) => String(v ?? '').trim().slice(0, max);
const url = (v) => {
  const s = str(v, 500);
  if (!s) return undefined;
  if (s.startsWith('/')) return s;
  try { const u = new URL(s); return ['http:', 'https:'].includes(u.protocol) ? u.toString() : undefined; } catch { return undefined; }
};

export function normaliseProject(input) {
  const errors = [];
  const slug = str(input.slug, 80).toLowerCase();
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) errors.push('Slug must be lowercase letters, numbers and dashes');
  const name = str(input.name, 160);
  if (!name) errors.push('Name is required');
  const description = str(input.description, 3000);
  if (!description) errors.push('Description is required');
  const image = url(input.image);
  if (!image) errors.push('Image URL is required (upload one or paste a link)');

  const specs = (Array.isArray(input.specs) ? input.specs : [])
    .map((s) => ({ label: str(s.label, 60), value: str(s.value, 200), href: url(s.href) }))
    .filter((s) => s.label && s.value)
    .map((s) => (s.href ? s : { label: s.label, value: s.value }));

  let caseStudy;
  const cs = input.caseStudy || {};
  if (str(cs.challenge) || str(cs.solution)) {
    caseStudy = {
      client: str(cs.client, 120) || undefined,
      challenge: str(cs.challenge, 3000),
      solution: str(cs.solution, 3000),
      results: (Array.isArray(cs.results) ? cs.results : [])
        .map((r) => ({ value: str(r.value, 40), label: str(r.label, 120) }))
        .filter((r) => r.value && r.label),
      quote: str(cs.quote?.text, 600)
        ? { text: str(cs.quote.text, 600), author: str(cs.quote.author, 120), role: str(cs.quote.role, 120) || undefined }
        : undefined,
    };
  }

  const project = {
    slug,
    name,
    category: str(input.category, 120) || 'Project',
    badge: str(input.badge, 40) || undefined,
    badgeType: ['active', 'proposal'].includes(input.badgeType) ? input.badgeType : 'active',
    description,
    image,
    imageFit: input.imageFit === 'contain' ? 'contain' : undefined,
    hasVideo: Boolean(url(input.videoUrl)),
    videoUrl: url(input.videoUrl) || null,
    liveUrl: url(input.liveUrl),
    githubUrl: url(input.githubUrl),
    href: url(input.href),
    stack: lines(input.stack).slice(0, 12),
    tags: lines(input.tags).slice(0, 20),
    features: lines(input.features).slice(0, 20),
    specs,
    caseStudy,
    hidden: Boolean(input.hidden),
    order: Number.isFinite(Number(input.order)) ? Number(input.order) : 999,
  };
  if (!project.tags.length) project.tags = project.stack.length ? project.stack : [project.category];
  // drop undefined keys
  return { project: JSON.parse(JSON.stringify(project)), errors };
}
