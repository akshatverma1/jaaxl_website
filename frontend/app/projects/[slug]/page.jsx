import { notFound, permanentRedirect } from 'next/navigation';
import Link from 'next/link';
import { getPublicProject, getPublicProjects } from '@/lib/projects';
import ProjectDetailClient from '@/components/pages/ProjectDetailClient';

/** Build static paths for all project slugs */
export async function generateStaticParams() {
  // Projects with their own page (href) redirect instead of rendering here
  return (await getPublicProjects()).filter((p) => !p.href).map((p) => ({ slug: p.slug }));
}

/** Dynamic SEO metadata per project */
export async function generateMetadata({ params }) {
  const { slug } = await params;
  const project = await getPublicProject(slug);
  if (!project) return { title: 'Project Not Found' };
  return {
    title: `${project.name} — Case Study`,
    description: project.description,
    alternates: { canonical: `https://jaqyi.com/projects/${slug}` },
    openGraph: {
      title: project.name,
      description: project.description,
      url: `https://jaqyi.com/projects/${slug}`,
    },
  };
}

export default async function ProjectPage({ params }) {
  const { slug } = await params;
  const project = await getPublicProject(slug);
  // Projects with their own page (e.g. Doott → /products/doott) shouldn't have a duplicate here
  if (project?.href) permanentRedirect(project.href);
  if (!project) notFound();

  return <ProjectDetailClient project={project} />;
}
