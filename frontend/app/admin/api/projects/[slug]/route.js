import { handler, json } from '@/lib/admin/http';
import { getAdminProject, getAdminProjects, saveProject, deleteProject } from '@/lib/projects';
import { normaliseProject } from '@/lib/admin/projectInput';
import { revalidateProjects } from '@/lib/admin/revalidate';

export const dynamic = 'force-dynamic';

export const GET = handler(async (_req, { params }) => {
  const project = await getAdminProject((await params).slug);
  return project ? json({ project }) : json({ error: 'Not found' }, 404);
});

export const PUT = handler(async (request, { params }) => {
  const { slug } = await params;
  const { project, errors } = normaliseProject(await request.json());
  if (errors.length) return json({ error: errors.join('. ') }, 400);
  if (project.slug !== slug && (await getAdminProjects()).some((p) => p.slug === project.slug)) {
    return json({ error: 'A project with this slug already exists' }, 409);
  }
  const saved = await saveProject(project, slug);
  revalidateProjects();
  return json({ project: saved });
});

export const DELETE = handler(async (_req, { params }) => {
  await deleteProject((await params).slug);
  revalidateProjects();
  return json({ ok: true });
});
