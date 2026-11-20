import type { ImageLoaderProps } from "next/image";

/**
 * Unsplash resizes on its CDN via query params, so we hand it the width
 * instead of routing sample photos through Vercel's optimiser (Hobby quota).
 * Supabase Storage images will get their own loader in Phase 2.
 */
export function unsplashLoader({ src, width, quality }: ImageLoaderProps) {
  const url = new URL(src);
  url.searchParams.set("w", String(width));
  url.searchParams.set("q", String(quality ?? 70));
  url.searchParams.set("auto", "format");
  url.searchParams.set("fit", "crop");
  return url.toString();
}

export function unsplash(id: string) {
  return `https://images.unsplash.com/photo-${id}`;
}
