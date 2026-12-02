import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Fully static export: the experience has no server runtime, API or storage.
  output: 'export',
  trailingSlash: true,
  reactStrictMode: true,
  poweredByHeader: false,
  images: { unoptimized: true },
};

export default nextConfig;
