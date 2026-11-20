import { cache } from "react";
import { createClient } from "@supabase/supabase-js";
import { SUPABASE_KEY, SUPABASE_URL, isSupabaseConfigured } from "@/lib/supabase/config";
import { PHOTOGRAPHERS } from "./photographers";
import { PORTFOLIO } from "./portfolio";
import { mapImage, mapPhotographer, type ImageRow, type PhotographerRow } from "./mappers";
import type { DataSource, Photographer, PortfolioImage } from "@/lib/types";

export interface Catalog {
  photographers: Photographer[];
  images: PortfolioImage[];
  source: DataSource;
}

const SAMPLE: Catalog = {
  photographers: PHOTOGRAPHERS.filter((p) => p.status === "active"),
  images: PORTFOLIO,
  source: "sample",
};

/**
 * Public catalogue: active photographers and their approved photos.
 * Reads anonymously (no cookies), so pages can be cached and revalidated.
 * Until the first photographer is approved, the sample set is shown instead,
 * and the UI says so.
 */
export const getCatalog = cache(async (): Promise<Catalog> => {
  if (!isSupabaseConfigured) return SAMPLE;
  try {
    const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false } });
    const [people, pics] = await Promise.all([
      supabase
        .from("photographer_profiles")
        .select(
          "id, slug, display_name, tagline, bio, district, travels, price_from, price_unit, languages, years_active, response_hours, instagram, cover_image_id, status, created_at, photographer_categories(category_slug)",
        )
        .eq("status", "active")
        .order("created_at", { ascending: true }),
      supabase
        .from("portfolio_images")
        .select("id, photographer_id, storage_path, category_slug, alt, width, height, status, sort_order, image_metadata(description, attributes, source)")
        .eq("status", "approved")
        .order("sort_order", { ascending: true })
        .limit(2000),
    ]);
    if (people.error) throw people.error;
    if (pics.error) throw pics.error;

    const images = (pics.data as unknown as ImageRow[]).map(mapImage);
    const photographers = (people.data as unknown as PhotographerRow[])
      .map((row) => mapPhotographer(row, images))
      .filter((p) => p.coverImageId); // a profile needs at least one approved photo to be listed

    if (photographers.length === 0) return SAMPLE;
    return { photographers, images, source: "live" };
  } catch (error) {
    console.error("[catalog] falling back to sample data:", error);
    return SAMPLE;
  }
});

export async function getCatalogPhotographer(slug: string) {
  const catalog = await getCatalog();
  const photographer = catalog.photographers.find((p) => p.slug === slug);
  if (!photographer) return null;
  return {
    photographer,
    images: catalog.images.filter((i) => i.photographerId === photographer.id),
    source: catalog.source,
  };
}
