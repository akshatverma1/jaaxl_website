import ProjectEditorClient from '@/components/admin/ProjectEditorClient';

export const metadata = { title: 'Edit project' };

export default async function ProjectEditPage({ params }) {
  const { slug } = await params;
  return <ProjectEditorClient slug={slug} />;
}
