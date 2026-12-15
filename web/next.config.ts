import type { NextConfig } from 'next';

// Static export: `next build` writes plain HTML/CSS/JS to ./out (no server at runtime).
const config: NextConfig = {
  output: 'export',
  trailingSlash: true,
  reactStrictMode: true,
  poweredByHeader: false,
  images: { unoptimized: true },
};

export default config;
