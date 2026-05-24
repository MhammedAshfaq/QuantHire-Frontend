import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: ['@coe/ui', '@coe/utils', '@coe/config'],
  images: { domains: [] },
  experimental: { optimizePackageImports: ['@coe/ui'] },
};

export default nextConfig;