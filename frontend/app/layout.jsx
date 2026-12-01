import './globals.css';
import './app.css';
import AnalyticsTracker from '@/components/AnalyticsTracker';
import WhatsAppButton from '@/components/WhatsAppButton';
import MotionProvider from '@/components/MotionProvider';
import { company, organizationSchema, jsonLd } from '@/data/site';
import { products } from '@/data/products';

export const metadata = {
  metadataBase: new URL('https://jaqyi.com'),
  title: {
    default: 'JAQYI | Software Product Company — Makers of Doott',
    template: '%s | JAQYI',
  },
  description:
    'JAQYI is a software product company from India. We build and run our own software that solves real problems at a fair price — starting with Doott, a 43.9M+ B2B contact database.',
  applicationName: 'JAQYI',
  authors: [{ name: company.founder }],
  creator: 'JAQYI',
  publisher: 'JAQYI',
  keywords: [
    'JAQYI',
    'software product company india',
    'SaaS products india',
    'Doott',
    'B2B contact database',
    'B2B lead generation tool',
    'software company indore',
  ],
  openGraph: {
    type: 'website',
    siteName: 'JAQYI',
    locale: 'en_IN',
  },
  twitter: {
    card: 'summary_large_image',
    site: '@jaqyi_com',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
  },
  icons: {
    icon: [
      { url: '/favicon-16.png', sizes: '16x16', type: 'image/png' },
      { url: '/favicon-32.png', sizes: '32x32', type: 'image/png' },
    ],
    apple: '/apple-touch-icon.png',
  },
  manifest: '/site.webmanifest',
  // Set GOOGLE_SITE_VERIFICATION in Vercel to verify jaqyi.com in Google Search Console
  ...(process.env.GOOGLE_SITE_VERIFICATION
    ? { verification: { google: process.env.GOOGLE_SITE_VERIFICATION } }
    : {}),
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="App">
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(organizationSchema(products))} />
        <AnalyticsTracker />
        <MotionProvider>{children}</MotionProvider>
        <WhatsAppButton />
      </body>
    </html>
  );
}
