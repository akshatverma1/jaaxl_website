import { handler, json } from '@/lib/admin/http';
import { getAdminProjects, saveProject, reorderProjects } from '@/lib/projects';
import { normaliseProject } from '@/lib/admin/projectInput';
import { revalidateProjects } from '@/lib/admin/revalidate';

export const dynamic = 'force-dynamic';

export const GET = handler(async () => json({ projects: await getAdminProjects() }));

/** POST creates a project; POST { action: 'reorder', slugs: [...] } reorders. */
export const POST = handler(async (request) => {
  const body = await request.json();
  if (body.action === 'reorder') {
    await reorderProjects(body.slugs || []);
    revalidateProjects();
    return json({ ok: true });
  }
  const { project, errors } = normaliseProject(body);
  if (errors.length) return json({ error: errors.join('. ') }, 400);
  const existing = await getAdminProjects();
  if (existing.some((p) => p.slug === project.slug)) return json({ error: 'A project with this slug already exists' }, 409);
  project.order = body.order ?? existing.length;
  const saved = await saveProject(project);
  revalidateProjects();
  return json({ project: saved }, 201);
});
