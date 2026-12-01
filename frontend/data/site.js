// Company-wide facts — single source for metadata, JSON-LD, footer and chatbot copy.

export const SITE_URL = 'https://jaqyi.com';

export const company = {
  name: 'JAQYI',
  legalName: 'JAQYI',
  tagline: 'Software product company',
  description:
    'JAQYI is a software product company from Indore, India. We build, ship and run our own software that solves real, everyday problems at a fair price — starting with Doott, a B2B contact database.',
  email: 'akshat@jaqyi.com',
  phone: '+91 9109621850',
  whatsapp: '919109621850', // international format, digits only (wa.me)
  whatsappMessage: "Hi JAQYI! I have a question about your products.",
  // Optional: set NEXT_PUBLIC_BOOKING_URL (Cal.com / Calendly) to show "Book a call" buttons
  bookingUrl: process.env.NEXT_PUBLIC_BOOKING_URL || '',
  founder: 'Akshat Verma',
  address: {
    streetAddress: 'Industrial Estate, Sector-C',
    addressLocality: 'Indore',
    addressRegion: 'Madhya Pradesh',
    addressCountry: 'IN',
  },
  logo: `${SITE_URL}/jaqyi-logo.png`,
  socials: {
    linkedin: 'https://www.linkedin.com/company/jaqyi/',
    x: 'https://x.com/jaqyi_com',
  },
};

export const whatsappUrl = (message = company.whatsappMessage) =>
  `https://wa.me/${company.whatsapp}?text=${encodeURIComponent(message)}`;

/** Site-wide Organization + WebSite JSON-LD (rendered in the root layout). */
export function organizationSchema(products = []) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${SITE_URL}/#organization`,
        name: company.name,
        url: `${SITE_URL}/`,
        logo: company.logo,
        description: company.description,
        email: company.email,
        telephone: company.phone,
        founder: { '@type': 'Person', name: company.founder },
        address: { '@type': 'PostalAddress', ...company.address },
        areaServed: ['IN', 'US', 'GB', 'AE', 'AU'],
        sameAs: Object.values(company.socials),
        knowsAbout: ['Software products', 'SaaS', 'B2B lead generation software', 'B2B contact data'],
        brand: products.map((p) => ({ '@type': 'Brand', name: p.name, url: p.appUrl })),
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: 'JAQYI Products',
          url: `${SITE_URL}/products`,
          itemListElement: products.map((p) => ({
            '@type': 'Offer',
            itemOffered: {
              '@type': 'SoftwareApplication',
              '@id': `${SITE_URL}/products/${p.slug}#software`,
              name: p.name,
              url: `${SITE_URL}/products/${p.slug}`,
            },
          })),
        },
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name: company.name,
        description: company.description,
        publisher: { '@id': `${SITE_URL}/#organization` },
        inLanguage: 'en-IN',
      },
    ],
  };
}

/** Serialize JSON-LD safely for a <script> tag (per Next.js JSON-LD guide). */
export function jsonLd(data) {
  return { __html: JSON.stringify(data).replace(/</g, '\\u003c') };
}
