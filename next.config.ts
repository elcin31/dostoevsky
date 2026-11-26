import type { NextConfig } from 'next';
const config: NextConfig = {
  poweredByHeader: false,
  experimental: { optimizePackageImports: ['lucide-react', 'd3'] },
};
export default config;
