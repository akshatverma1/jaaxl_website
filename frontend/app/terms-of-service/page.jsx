import TermsOfServicePage from '@/components/pages/TermsOfService';

export const metadata = {
  title: 'Terms of Service | JAQYI',
  description: "Read JAQYI's Terms of Service. These terms govern your use of our website and software products, such as Doott.",
  alternates: { canonical: 'https://jaqyi.com/terms-of-service' },
  keywords: ['JAQYI terms of service', 'terms and conditions', 'JAQYI legal'],
};

export default function TermsOfService() {
  return <TermsOfServicePage />;
}
