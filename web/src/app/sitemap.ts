import type { MetadataRoute } from 'next';
import { INDEXABLE, INDEXING_ENABLED, SITE_URL, href } from '@/lib/site';

export const dynamic = 'force-static';

/** Only pages with real content; empty until indexing is enabled at launch. */
export default function sitemap(): MetadataRoute.Sitemap {
  if (!INDEXING_ENABLED) return [];
  return [...INDEXABLE].map((path) => ({
    url: SITE_URL + href(path),
    changeFrequency: 'monthly',
    priority: path === '/' ? 1 : 0.7,
  }));
}
