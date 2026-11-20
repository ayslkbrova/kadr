import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Unsplash sample photos are resized by Unsplash itself (see lib/image-loader.ts),
    // so they don't consume Vercel's image-optimisation quota on the Hobby plan.
    remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com" }],
  },
  poweredByHeader: false,
};

export default nextConfig;
