import type { MetadataRoute } from 'next';

const SITE_URL = process.env.APP_URL || 'https://foodloop-beta.vercel.app';
const PUBLIC_PAGES: [string, number][] = [
  ['/', 1], ['/docs', 0.8], ['/about', 0.7], ['/guidelines', 0.6], ['/food-safety', 0.6], ['/help', 0.5],
  ['/contact', 0.5], ['/register', 0.5], ['/login', 0.4], ['/privacy', 0.3], ['/terms', 0.3], ['/data-use', 0.3],
];

/** Only public pages; everything behind sign-in is left out (and blocked in robots.ts). */
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return PUBLIC_PAGES.map(([path, priority]) => ({ url: `${SITE_URL}${path}`, lastModified, changeFrequency: 'weekly', priority }));
}
