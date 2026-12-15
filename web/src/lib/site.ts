/**
 * Site map: one entry per page. `summary` is the page's meta description and lede.
 * `phase` is the content phase from the website plan; `nav` marks pages in the main menus.
 */
export type SitePage = { path: string; title: string; summary: string; phase: string; nav?: boolean };

/**
 * Pages with real content. Only these are indexable at launch and listed in the sitemap;
 * placeholder pages ("What this page will contain") and the activation preview stay noindex.
 */
export const INDEXABLE = new Set(['/', '/security', '/pricing', '/demo']);

// The live site serves the apex; www redirects to it (see WEBSITE_CONTEXT.md).
export const SITE_URL = 'https://airgapmessenger.com';
export const SITE_NAME = 'AIR/GAP';
export const TAGLINE = 'Share in secret.';

/**
 * While the site is in development every page is `noindex, nofollow`.
 * At launch set NEXT_PUBLIC_INDEXING=1 (see web/README.md, "Launch checklist").
 */
export const INDEXING_ENABLED = process.env.NEXT_PUBLIC_INDEXING === '1';

export const PAGES: SitePage[] = [
  {
    path: '/',
    title: 'Home',
    summary:
      'Write and read on a phone that stays offline. Your everyday phone only carries an encrypted image it cannot open. Android, in development.',
    phase: 'B',
  },
  {
    path: '/technology',
    title: 'Technology',
    summary:
      'How the Vault Phone and the online phone split the work, and how an encrypted image carries a message between them.',
    phase: 'C',
    nav: true,
  },
  {
    path: '/security',
    title: 'Security',
    summary: 'The building blocks AIR/GAP uses, what each protects, and what is still in development.',
    phase: 'C',
    nav: true,
  },
  {
    path: '/use-cases',
    title: 'Use cases',
    summary: 'Short, sensitive text messages where keeping the readable text offline is worth an extra step.',
    phase: 'D',
  },
  {
    path: '/pricing',
    title: 'Access',
    summary:
      'AIR/GAP Access: prepaid, in four durations, with the same features. No account, no auto-renewal. Prices are not set yet.',
    phase: 'F',
    nav: true,
  },
  {
    path: '/activate',
    title: 'Activate',
    summary: 'Turn a purchase code into an activation your Vault Phone verifies offline.',
    phase: 'F',
  },
  {
    path: '/download',
    title: 'Download',
    summary: 'Official download and installation instructions, published once a release is approved.',
    phase: 'F',
  },
  {
    path: '/demo',
    title: 'Demo',
    summary: 'A visual simulation of two phones exchanging an encrypted image. Runs only in your browser.',
    phase: 'D',
    nav: true,
  },
  { path: '/help', title: 'Help', summary: 'Installation, activation, pairing, recovery and support.', phase: 'D' },
  {
    path: '/trust',
    title: 'Trust Center',
    summary: 'Status, audits, disclosure and release history in one place.',
    phase: 'C',
    nav: true,
  },
  {
    path: '/legal',
    title: 'Privacy and legal',
    summary: 'Privacy policy, terms, refunds and consumer information.',
    phase: 'C',
  },
  {
    path: '/get-started',
    title: 'Get started',
    summary: 'Turn a spare Android phone into your Vault Phone, check it, and pair in person.',
    phase: 'D',
    nav: true,
  },
  {
    path: '/security/threat-model',
    title: 'Threat model',
    summary: 'Who AIR/GAP protects against, and who it does not.',
    phase: 'C',
  },
  {
    path: '/trust/disclosure',
    title: 'Responsible disclosure',
    summary: 'How to report a security issue.',
    phase: 'C',
  },
  {
    path: '/trust/changelog',
    title: 'Changelog',
    summary: 'Versioned changes to the app and this website.',
    phase: 'C',
  },
  {
    path: '/trust/status',
    title: 'System status',
    summary: 'Status of the services that exist: the licence server and this website.',
    phase: 'C',
  },
];

export function page(path: string): SitePage {
  const p = PAGES.find((x) => x.path === path);
  if (!p) throw new Error(`Unknown page ${path}`);
  return p;
}

/** Trailing-slash URL as served by the static export. */
export function href(path: string): string {
  if (path === '/' || path.startsWith('/#')) return path;
  return path.endsWith('/') ? path : `${path}/`;
}

export const DOCK = [
  { href: '/', label: 'Home', icon: 'home' },
  { href: '/technology', label: 'Technology', icon: 'layers' },
  { href: '/#how-it-works', label: 'How it works', icon: 'qr' },
  { href: '/pricing', label: 'Access', icon: 'card' },
] as const;

export const SHEET_GROUPS = [
  { title: 'Product', paths: ['/', '/technology', '/get-started', '/demo', '/use-cases', '/download'] },
  { title: 'Access', paths: ['/pricing', '/activate', '/help'] },
  {
    title: 'Trust',
    paths: [
      '/security',
      '/security/threat-model',
      '/trust',
      '/trust/disclosure',
      '/trust/changelog',
      '/trust/status',
      '/legal',
    ],
  },
];

export const FOOTER_COLUMNS = [
  { title: 'Product', paths: ['/technology', '/get-started', '/demo', '/pricing'] },
  { title: 'Trust', paths: ['/security', '/security/threat-model', '/trust', '/trust/disclosure'] },
  { title: 'Support', paths: ['/help', '/trust/status', '/trust/changelog', '/legal'] },
];
