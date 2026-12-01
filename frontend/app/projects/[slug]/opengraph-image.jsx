import { ogCard, ogSize } from '@/lib/ogCard';
import { getPublicProject, getPublicProjects } from '@/lib/projects';

export const alt = 'JAQYI project case study';
export const size = ogSize;
export const contentType = 'image/png';

export async function generateStaticParams() {
  return (await getPublicProjects()).filter((p) => !p.href).map((p) => ({ slug: p.slug }));
}

export default async function Image({ params }) {
  const { slug } = await params;
  const project = await getPublicProject(slug);
  return ogCard({
    eyebrow: project?.category || 'Case study',
    title: project?.name || 'JAQYI project',
    subtitle: project?.description ? project.description.slice(0, 140) : undefined,
    footer: `jaqyi.com/projects/${slug}`,
  });
}
