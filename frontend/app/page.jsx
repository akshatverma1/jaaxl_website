import Header from '@/components/Header';
import Hero from '@/components/Hero';
import ProductSpotlight from '@/components/ProductSpotlight';
import TabletShowcase from '@/components/TabletShowcase';
import TrustedPartners from '@/components/TrustedPartners';
import Portfolio from '@/components/Portfolio';
import About from '@/components/About';
import FAQ from '@/components/FAQ';
import Contact from '@/components/Contact';
import Footer from '@/components/Footer';
import { getPublicProjects } from '@/lib/projects';
import { faqs } from '@/data/faqs';

const homeSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": "https://jaqyi.com/#webpage",
      "url": "https://jaqyi.com/",
      "name": "JAQYI | Software Product Company — Makers of Doott",
      "isPartOf": { "@id": "https://jaqyi.com/#website" },
      "about": { "@id": "https://jaqyi.com/#organization" },
      "description": "JAQYI is a software product company from India. We build and run our own software that solves real problems at a fair price, starting with Doott, a 43.9M+ B2B contact database.",
      "inLanguage": "en-IN"
    },
    {
      // Generated from the same data the visible FAQ section renders
      "@type": "FAQPage",
      "mainEntity": faqs.map((f) => ({
        "@type": "Question",
        "name": f.q,
        "acceptedAnswer": { "@type": "Answer", "text": f.a },
      })),
    }
  ]
};

export const metadata = {
  title: { absolute: 'JAQYI | Software Product Company — Makers of Doott' },
  description:
    'JAQYI is a software product company from Indore, India. We build, ship and run our own software that solves real problems at a fair price, starting with Doott, a 43.9M+ B2B contact database for a one-time ₹179.',
  alternates: { canonical: 'https://jaqyi.com/' },
  keywords: [
    'software product company india', 'SaaS products india', 'Doott', 'B2B contact database',
    'B2B lead generation tool india', 'Apollo alternative india', 'JAQYI',
  ],
  openGraph: {
    title: 'JAQYI | Software Product Company',
    description: 'We build our own software that solves real problems at a fair price, starting with Doott.',
    url: 'https://jaqyi.com/',
  },
};

export default async function Home() {
  const projects = await getPublicProjects();
  return (
    <div className="home-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(homeSchema).replace(/</g, '\\u003c'),
        }}
      />
      <Header />
      <main>
        <div id="home"><Hero /></div>
        <TabletShowcase />
        <ProductSpotlight />
        <TrustedPartners />
        <div id="portfolio"><Portfolio projects={projects} /></div>
        <div id="about"><About /></div>
        <FAQ />
        <div id="contact"><Contact /></div>
      </main>
      <Footer />
    </div>
  );
}
