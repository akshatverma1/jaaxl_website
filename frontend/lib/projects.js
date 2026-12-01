/**
 * Portfolio projects repository (server-only).
 * Source of truth is the `projects` collection, managed in /admin/projects.
 * Until the admin saves anything, the static seed in data/projects.js is used,
 * so the public site never renders empty.
 */
import { list, get, putMany, remove } from '@/lib/store';
import { projects as seedProjects } from '@/data/projects';

export const PROJECTS_TAG = 'projects';

const withOrder = (arr) => arr.map((p, i) => ({ order: i, hidden: false, ...p, id: p.slug }));
const sortProjects = (arr) => [...arr].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

/** All projects for the admin (uncached, includes hidden). */
export async function getAdminProjects() {
  const stored = await list('projects');
  return sortProjects(stored.length ? stored : withOrder(seedProjects));
}

/** Public projects (cached; revalidated on admin save). */
export async function getPublicProjects() {
  let stored = [];
  try {
    stored = await list('projects', { cacheTags: [PROJECTS_TAG] });
  } catch (e) {
    console.error('[projects] store read failed, using seed:', e.message);
  }
  return sortProjects(stored.length ? stored : withOrder(seedProjects)).filter((p) => !p.hidden);
}

export async function getPublicProject(slug) {
  return (await getPublicProjects()).find((p) => p.slug === slug) || null;
}

/** First admin write copies the seed into the store so edits are additive. */
async function ensureSeeded() {
  const stored = await list('projects');
  if (!stored.length) await putMany('projects', withOrder(seedProjects));
}

export async function saveProject(project, previousSlug) {
  await ensureSeeded();
  const doc = { ...project, id: project.slug, updatedAt: new Date().toISOString() };
  if (previousSlug && previousSlug !== project.slug) await remove('projects', previousSlug);
  await putMany('projects', [doc]);
  return doc;
}

export async function deleteProject(slug) {
  await ensureSeeded();
  await remove('projects', slug);
}

export async function reorderProjects(slugs) {
  await ensureSeeded();
  const all = await list('projects');
  const pos = new Map(slugs.map((s, i) => [s, i]));
  await putMany('projects', all.map((p) => ({ ...p, order: pos.has(p.slug) ? pos.get(p.slug) : p.order })));
}

export async function getAdminProject(slug) {
  return (await get('projects', slug)) || withOrder(seedProjects).find((p) => p.slug === slug) || null;
}
