import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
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
  images: {
    remotePatterns: [new URL("https://cdn.sanity.io/images/**")],
  },
  // Keep links to the old Astro site working.
  async redirects() {
    return [
      { source: "/projects/politics-in-young-digital-cities", destination: "/projects/youth-bulge-and-youth-political-behavior-in-africa", permanent: true },
      { source: "/rss.xml", destination: "/news/feed.xml", permanent: true },
    ];
  },
};

export default nextConfig;
