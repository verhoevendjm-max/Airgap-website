import type { Metadata } from 'next';
import { INDEXABLE, INDEXING_ENABLED, SITE_NAME, SITE_URL, TAGLINE, href, page } from './site';

const OG_IMAGE = {
  url: '/opengraph-image.png',
  width: 1200,
  height: 630,
  type: 'image/png',
  alt: 'AIR/GAP. Share in secret.',
};

/** Per-page metadata built from the site map, so titles and descriptions live in one place. */
export function metaFor(path: string, overrides: { title?: string; description?: string } = {}): Metadata {
  const p = page(path);
  const description = overrides.description ?? p.summary;
  const title = overrides.title ?? (path === '/' ? `${SITE_NAME}. ${TAGLINE}` : `${p.title} · ${SITE_NAME}`);
  const indexable = INDEXING_ENABLED && INDEXABLE.has(path);
  return {
    title: { absolute: title },
    robots: indexable ? { index: true, follow: true } : { index: false, follow: INDEXING_ENABLED },
    description,
    alternates: { canonical: href(path) },
    openGraph: {
      title: `${SITE_NAME}. ${TAGLINE}`,
      description,
      url: href(path),
      siteName: SITE_NAME,
      locale: 'en',
      type: 'website',
      images: [OG_IMAGE],
    },
    twitter: { card: 'summary_large_image', title: `${SITE_NAME}. ${TAGLINE}`, description, images: [OG_IMAGE.url] },
  };
}

export const rootMetadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: SITE_NAME,
  robots: INDEXING_ENABLED ? { index: true, follow: true } : { index: false, follow: false },
  icons: {
    icon: [{ url: '/icon.svg', type: 'image/svg+xml' }],
    apple: [{ url: '/apple-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  formatDetection: { telephone: false, email: false, address: false },
};
