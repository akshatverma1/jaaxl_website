/** @type {import('next').NextConfig} */
// Portfolio entries removed in the Nov 2026 audit (dead, duplicate or unbuilt) → keep old links working
const REMOVED_PROJECTS = [
  'tennessee-upgrade', 'spa-app', 'jaqyi-website', 'meditative-wings', 'cred-manage-cloud', 'cred-manage',
  'florida-scraper', 'keli-sensing', 'leader-backend', 'one-link-scraper', 'email-sender', 'bulkreach-pro',
  'lead-intel', 'onkaam', 'eth-builder',
];

const nextConfig = {
  async redirects() {
    return [
      ...REMOVED_PROJECTS.map((slug) => ({
        source: `/projects/${slug}`,
        destination: slug === 'meditative-wings' ? '/projects/meditative-wing' : '/portfolio',
        permanent: true,
      })),
      { source: '/projects/doott', destination: '/products/doott', permanent: true },
      // Dec 2026: JAQYI became a product-only company — the services pages and service-pricing posts are gone
      { source: '/services', destination: '/products', permanent: true },
      { source: '/services/:path*', destination: '/products', permanent: true },
      { source: '/blog/website-development-cost-india', destination: '/blog', permanent: true },
      { source: '/blog/mobile-app-development-cost-india', destination: '/blog', permanent: true },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'doott.jaqyi.com',
      },
      {
        // project images uploaded from /admin (Vercel Blob)
        protocol: 'https',
        hostname: '*.public.blob.vercel-storage.com',
      },
    ],
    formats: ['image/avif', 'image/webp'],
  },
};

export default nextConfig;
