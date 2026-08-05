import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: false,
  // swcMinify removed (deprecated in Next.js 15)
  compiler: {
    removeConsole: process.env.NODE_ENV === "production",
  },
  // Remove dev indicators in development
  devIndicators: {
    position: 'bottom-right',
  },
  // Enable server actions with proper typing
  experimental: {
    serverActions: {
      bodySizeLimit: '2mb',
    },
  },
  // Configure images
  images: {
    remotePatterns: [],
    unoptimized: false,
  },
  // onDevMiddleware removed (not supported in Next.js 15)
};

export default nextConfig;
