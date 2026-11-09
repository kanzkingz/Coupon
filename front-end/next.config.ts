import type { NextConfig } from "next";

/** Where the NestJS back end runs. The browser only ever calls /api/... here. */
const API_URL = process.env.API_URL || "http://localhost:3000";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // Forwards /api/calculate to the back end's /calculate, so the browser
  // talks to one address and the back end needs no CORS setup.
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${API_URL}/:path*` }];
  },
};

export default nextConfig;
