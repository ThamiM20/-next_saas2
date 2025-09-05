/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    ppr: true,
    clientSegmentCache: true,
    nodeMiddleware: true,
    // Enable TypeScript type checking in Next.js
    typedRoutes: true,
  },
  // Enable TypeScript type checking during build
  typescript: {
    // !! WARN !!
    // Dangerously allow production builds to successfully complete even if
    // your project has type errors.
    // !! WARN !!
    ignoreBuildErrors: false,
  },
  // Configure webpack to handle TypeScript paths
  webpack: (config) => {
    // Add TypeScript path resolution
    config.resolve.alias = {
      ...config.resolve.alias,
      '@/lib': path.resolve(__dirname, './lib'),
    };
    return config;
  },
};

// Ensure path is available
const path = require('path');

module.exports = nextConfig;
