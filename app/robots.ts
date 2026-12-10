import type { MetadataRoute } from 'next';

const SITE_URL = process.env.APP_URL || 'https://foodloop-beta.vercel.app';

/** Public pages can be indexed; the signed-in app, onboarding, password flows and the API cannot. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/app', '/api', '/onboarding', '/reset-password', '/forgot-password'] },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
