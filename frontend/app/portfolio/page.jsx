import { getPublicProjects } from '@/lib/projects';
import PortfolioPageClient from '@/components/pages/PortfolioPageClient';

export const metadata = {
  title: 'Our Work — Software Built by JAQYI',
  description: 'A showcase of software the JAQYI team has built across AI agents, automation, SaaS, cloud and more — the engineering behind our products.',
  alternates: { canonical: 'https://jaqyi.com/portfolio' },
  keywords: [
    'JAQYI work', 'JAQYI projects', 'AI agents', 'SaaS projects', 'automation projects', 'cloud projects',
  ],
  openGraph: {
    title: 'Our Work | JAQYI',
    description: 'Software the JAQYI team has built across AI, automation, SaaS and cloud.',
    url: 'https://jaqyi.com/portfolio',
  },
};

export default async function PortfolioPage() {
  const projects = await getPublicProjects();
  return <PortfolioPageClient projects={projects} />;
}
