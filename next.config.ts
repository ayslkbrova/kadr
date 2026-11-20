import type { NextConfig } from "next";

const supabaseHost = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname
  : undefined;

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      // Sample photos: resized by Unsplash's CDN (see lib/image-loader.ts), not by Vercel.
      { protocol: "https", hostname: "images.unsplash.com" },
      // Portfolio uploads: optimised by Next.js and cached, from the public bucket only.
      ...(supabaseHost
        ? [{ protocol: "https" as const, hostname: supabaseHost, pathname: "/storage/v1/object/public/**" }]
        : []),
    ],
    // Fewer widths = fewer image transformations on the Vercel Hobby quota.
    deviceSizes: [640, 960, 1280, 1920],
    imageSizes: [96, 256, 384],
    minimumCacheTTL: 2678400,
  },
  poweredByHeader: false,
};

export default nextConfig;
