import CareersPage from '@/components/pages/Careers';

export const metadata = {
  title: 'Careers — Join a Software Product Company',
  description: 'We are hiring at JAQYI — a software product company in Indore, India. Join a small senior team building, selling and running products like Doott.',
  alternates: { canonical: 'https://jaqyi.com/careers' },
  keywords: [
    'careers JAQYI', 'software jobs indore', 'web developer jobs india',
    'AI developer jobs', 'sales jobs software company', 'tech jobs india',
    'remote jobs india', 'product company hiring',
  ],
};

export default function Careers() {
  return <CareersPage />;
}
