import type { MetadataRoute } from 'next';
import { INDEXING_ENABLED, SITE_URL } from '@/lib/site';

export const dynamic = 'force-static';

/**
 * Crawling stays allowed in development so search engines can see the noindex meta tag
 * (a Disallow would hide it). The sitemap is only announced once indexing is enabled.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/' },
    ...(INDEXING_ENABLED ? { sitemap: `${SITE_URL}/sitemap.xml`, host: SITE_URL } : {}),
  };
}
