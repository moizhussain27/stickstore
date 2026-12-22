import type { NextConfig } from "next";

const supabaseHostname = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname
  : undefined;

const nextConfig: NextConfig = {
  cacheComponents: true,
  // Admin product-image uploads go through a server action, one file per request (max 5 MB each).
  experimental: {
    serverActions: { bodySizeLimit: "6mb" },
    // Hostinger's build servers block the loopback connection Turbopack's CSS loader uses;
    // TURBOPACK_WORKER_THREADS=1 (set only there) runs the loader in worker threads instead.
    ...(process.env.TURBOPACK_WORKER_THREADS === "1" ? { turbopackPluginRuntimeStrategy: "workerThreads" as const } : {}),
  },
  partialPrefetching: true,
  async redirects() {
    return [
      // The old address sends everyone to the store's own domain. API calls stay put, so a bag
      // left open on the old address can still finish its order.
      {
        source: "/:path((?!api/|_next/).*)",
        has: [{ type: "host", value: "stickstore.vercel.app" }],
        destination: "https://stickstore.pk/:path",
        permanent: true,
      },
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
    // One format and a long cache: hundreds of designs, each resized once and kept.
    formats: ["image/webp"],
    minimumCacheTTL: 2678400,
    // Few widths, so each picture is made in only a few sizes: more of them are ready in the cache,
    // and the free plan's monthly allowance of new sizes lasts. A phone's product card and its
    // product page share the 750 version. `npm run warm-images` makes them ahead of customers.
    deviceSizes: [750, 1080, 1600, 2048],
    imageSizes: [64, 128, 256, 384],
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
