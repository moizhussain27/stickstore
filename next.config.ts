import type { NextConfig } from "next";

const supabaseHostname = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname
  : undefined;

const nextConfig: NextConfig = {
  cacheComponents: true,
  // Admin product-image uploads go through a server action, one file per request (max 5 MB each).
  experimental: {
    serverActions: { bodySizeLimit: "6mb" },
  },
  partialPrefetching: true,
  async redirects() {
    return [
      { source: "/studio", destination: "/customized", permanent: false },
      { source: "/category/custom-posters", destination: "/customized", permanent: false },
      {
        source: "/product/:slug(custom-a4-poster|custom-a5-poster|custom-hexagon-poster|custom-wanted-poster)",
        destination: "/customized?product=:slug",
        permanent: false,
      },
    ];
  },
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: supabaseHostname
      ? [{ protocol: "https", hostname: supabaseHostname, pathname: "/storage/v1/object/public/**" }]
      : [],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
