import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  devIndicators: false,
  // ESM-only packages; listed so next/jest transforms them too.
  transpilePackages: ["d3-force", "d3-dispatch", "d3-quadtree", "d3-timer"]
};

export default nextConfig;
