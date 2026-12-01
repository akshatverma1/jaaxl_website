import { ogCard, ogSize } from '@/lib/ogCard';

export const alt = 'JAQYI — Software product company';
export const size = ogSize;
export const contentType = 'image/png';

export default function Image() {
  return ogCard({
    eyebrow: 'Software Products',
    title: 'We build software that solves real problems.',
    subtitle: 'Fair-priced software built and run by JAQYI — starting with Doott, 43.9M+ B2B contacts.',
  });
}
