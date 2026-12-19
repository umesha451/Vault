import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  devIndicators: false,
  // ESM-only packages; listed so next/jest transforms them too.
  transpilePackages: ["d3-force", "d3-dispatch", "d3-quadtree", "d3-timer"],
  // The API is served under the app's own origin, so the session and CSRF cookies are
  // first-party in every browser and no CORS is needed.
  async rewrites() {
    return [
      {
        source: "/v1/:path*",
        destination: `${process.env.VAULT_API_ORIGIN}/v1/:path*`
      }
    ];
  }
};

export default nextConfig;
