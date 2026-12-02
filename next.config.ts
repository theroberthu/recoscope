import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The sitemap reads Research frontmatter from disk when requested.
  outputFileTracingIncludes: {
    "/sitemap.xml": ["./content/blog/*.mdx"],
  },
  async redirects() {
    return [
      {
        source: "/tracker/evergreen/:slug",
        destination: "/tracker/:slug",
        permanent: true,
      },
      {
        source: "/tracker/seasonal/:slug",
        destination: "/tracker/:slug",
        permanent: true,
      },
      {
        source: "/tracker/evergreen/:slug/:period",
        destination: "/tracker/:slug?period=:period",
        permanent: true,
      },
      {
        source: "/tracker/seasonal/:slug/:period",
        destination: "/tracker/:slug?period=:period",
        permanent: true,
      },
      {
        source: "/tracker/:slug/:period",
        destination: "/tracker/:slug?period=:period",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
