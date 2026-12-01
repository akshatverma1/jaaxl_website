import Link from 'next/link';
import {
  ArrowRight, ArrowUpRight, ShieldCheck, Lightbulb, Users, Eye, Target, MapPin, Globe2, Rocket, Linkedin,
} from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { SITE_URL, company, whatsappUrl, jsonLd } from '@/data/site';
import { getProduct } from '@/data/products';

export const metadata = {
  title: 'About JAQYI — Software Product Company in Indore, India',
  description:
    'JAQYI is a software product company founded by Akshat Verma in Indore, India. We build, ship and run our own software that solves real problems at a fair price, starting with Doott.',
  alternates: { canonical: `${SITE_URL}/about` },
  openGraph: {
    title: 'About JAQYI',
    description: 'A software product company from Indore, India.',
    url: `${SITE_URL}/about`,
  },
};

const values = [
  { icon: ShieldCheck, title: 'Quality first', desc: 'No throwaway work and no cutting corners. We only ship what we are proud to sign.' },
  { icon: Lightbulb, title: 'Innovation driven', desc: 'AI, automation and modern stacks where they genuinely help — not as buzzwords.' },
  { icon: Users, title: 'User focused', desc: 'Real users set the roadmap. We talk to the people who use our products and build what they actually need.' },
  { icon: Eye, title: 'Radical transparency', desc: 'Simple, honest pricing. No per-seat traps, no hidden limits, no surprise renewals.' },
  { icon: Target, title: 'Ownership mindset', desc: 'We build, ship and run every product ourselves. Our name is on it, so we keep improving it.' },
];

const stats = [
  ['43.9M+', 'Contacts in Doott'],
  ['50+', 'Projects shipped'],
  ['7+', 'Years building software'],
  ['5+', 'Core team members'],
];

const schema = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'AboutPage',
      '@id': `${SITE_URL}/about#webpage`,
      url: `${SITE_URL}/about`,
      name: 'About JAQYI',
      isPartOf: { '@id': `${SITE_URL}/#website` },
      about: { '@id': `${SITE_URL}/#organization` },
      mainEntity: { '@id': `${SITE_URL}/#organization` },
    },
    {
      '@type': 'Person',
      '@id': `${SITE_URL}/about#founder`,
      name: company.founder,
      jobTitle: 'Founder',
      worksFor: { '@id': `${SITE_URL}/#organization` },
      email: company.email,
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: 'About', item: `${SITE_URL}/about` },
      ],
    },
  ],
};

export default function AboutPage() {
  const doott = getProduct('doott');
  return (
    <div className="svc-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(schema)} />
      <Header />

      <section className="svc-page-hero">
        <div className="svc-page-hero-inner">
          <nav className="svc-page-breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link> <span>/</span> <span>About</span>
          </nav>
          <h1 className="svc-page-title">We build software that earns trust</h1>
          <p className="svc-page-subtitle">
            JAQYI is a software product company from Indore, India. We find problems we see everywhere, then build,
            ship and run the software that solves them, at a price that is fair.
          </p>
        </div>
      </section>

      {/* Story */}
      <section className="svc-page-section">
        <div className="svc-page-container">
          <div className="svc-page-why">
            <div className="svc-page-why-content">
              <h2 className="section-title" style={{ textAlign: 'left' }}>Our story</h2>
              <p className="product-prose">
                JAQYI started as a high-craft software studio: a small senior team that businesses hire when the
                work has to be right — CRMs, SaaS platforms, mobile apps and AI automation for clients in India,
                the USA and beyond.
              </p>
              <p className="product-prose">
                Building for clients showed us the same problems again and again. So we started building our own
                products to solve them. Our first, {doott.name}, gives sales teams, founders and recruiters a 43.9M+
                contact database for a one-time price — the kind of tool we wanted for ourselves.
              </p>
              <p className="product-prose">
                Today JAQYI is a product company. We have stopped taking client work so the whole team can focus on
                building, running and improving our own products.
              </p>
            </div>
            <div className="svc-page-why-stats">
              {stats.map(([v, l]) => (
                <div key={l} className="stat-card">
                  <p className="stat-value">{v}</p>
                  <p className="stat-label">{l}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* What we make */}
      <section className="svc-page-section svc-page-section--alt">
        <div className="svc-page-container">
          <div className="section-header">
            <h2 className="section-title">What we make</h2>
          </div>
          <Link href={`/products/${doott.slug}`} className="segment-card segment-card--products">
            <span className="segment-card__label">JAQYI Products · {doott.status}</span>
            <h3 className="segment-card__title">{doott.name}: {doott.headline}</h3>
            <p className="segment-card__desc">{doott.summary}</p>
            <span className="segment-card__cta">Explore {doott.name} <ArrowRight size={18} /></span>
          </Link>
        </div>
      </section>

      {/* Mission & values */}
      <section className="svc-page-section">
        <div className="svc-page-container">
          <div className="section-header">
            <h2 className="section-title">What we stand for</h2>
            <p className="section-subtitle">
              Mission: build software that earns trust — solutions that solve real problems with precision,
              creativity and craft.
            </p>
          </div>
          <div className="svc-page-grid">
            {values.map((v) => (
              <div key={v.title} className="svc-page-card">
                <div className="service-icon-wrapper"><v.icon className="service-icon" /></div>
                <h3 className="service-name">{v.title}</h3>
                <p className="service-description">{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Founder + how we work */}
      <section className="svc-page-section svc-page-section--alt">
        <div className="svc-page-container">
          <div className="about-founder">
            <div className="about-founder__card">
              <div className="about-founder__avatar" aria-hidden="true">AV</div>
              <div>
                <h2 className="about-founder__name">{company.founder}</h2>
                <p className="about-founder__role">Founder, JAQYI</p>
              </div>
              <p className="product-prose">
                Akshat founded JAQYI to prove that a small, senior team can build software that outperforms tools
                from much larger companies, and sell it at a price people can actually afford.
              </p>
              <div className="about-founder__links">
                <a href={company.socials.linkedin} target="_blank" rel="noopener noreferrer"><Linkedin size={16} /> JAQYI on LinkedIn</a>
                <a href={`mailto:${company.email}`}>{company.email}</a>
              </div>
            </div>
            <div className="about-facts">
              {[
                { icon: MapPin, title: 'Headquarters', desc: 'Industrial Estate, Sector-C, Indore, Madhya Pradesh, India' },
                { icon: Globe2, title: 'Remote-first, global', desc: 'A remote-first team building products used in India, the USA and beyond.' },
                { icon: Rocket, title: 'What we build', desc: 'Our own software products. First up: Doott, a 43.9M+ B2B contact database. More are in the lab.' },
              ].map((f) => (
                <div key={f.title} className="about-fact">
                  <f.icon size={20} />
                  <div>
                    <h3>{f.title}</h3>
                    <p>{f.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="svc-page-cta">
        <div className="svc-page-container">
          <div className="svc-page-cta-inner">
            <h2>Try what we build</h2>
            <p>Start with Doott, ask us anything, or come work with us.</p>
            <div className="svc-page-cta-btns">
              <Link href="/products/doott" className="spotlight-btn spotlight-btn--primary">
                Explore Doott <ArrowRight size={18} />
              </Link>
              <a href={whatsappUrl()} className="spotlight-btn spotlight-btn--ghost" target="_blank" rel="noopener noreferrer">
                Chat on WhatsApp <ArrowUpRight size={18} />
              </a>
              {company.bookingUrl && (
                <a href={company.bookingUrl} className="spotlight-btn spotlight-btn--ghost" target="_blank" rel="noopener noreferrer">
                  Book a call
                </a>
              )}
              <Link href="/careers" className="spotlight-btn spotlight-btn--ghost">See open roles</Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
