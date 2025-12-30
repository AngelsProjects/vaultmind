import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Disable powered-by header
  poweredByHeader: false,

  serverExternalPackages: ['openai'],

  // TypeScript strict mode
  typescript: {
    ignoreBuildErrors: false,
  },

  // Disable telemetry (privacy-first)
  // telemetry: false,

  // Enable strict mode for React
  reactStrictMode: true,
};

export default nextConfig;
