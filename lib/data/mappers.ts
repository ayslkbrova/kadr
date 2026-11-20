import {
  STYLE_DIMENSIONS,
  type CategorySlug,
  type District,
  type MetadataStatus,
  type Photographer,
  type PortfolioImage,
  type StyleAttributes,
} from "@/lib/types";
import { publicImageUrl } from "@/lib/supabase/config";

/** Database row shapes (snake_case), as selected in lib/data/catalog.ts. */
export interface PhotographerRow {
  id: string;
  slug: string;
  display_name: string;
  tagline: string | null;
  bio: string | null;
  district: string | null;
  travels: boolean;
  price_from: number | null;
  price_unit: "session" | "hour";
  languages: string[] | null;
  years_active: number | null;
  response_hours: number | null;
  instagram: string | null;
  cover_image_id: string | null;
  status: "pending" | "active" | "suspended";
  created_at: string;
  photographer_categories?: { category_slug: string }[] | null;
}

export interface MetadataRow {
  description: string | null;
  attributes: unknown;
  source: "ai" | "edited" | "manual";
}

export interface ImageRow {
  id: string;
  photographer_id: string;
  storage_path: string;
  category_slug: string | null;
  alt: string | null;
  width: number | null;
  height: number | null;
  status: "pending" | "approved" | "removed";
  sort_order: number;
  image_metadata?: MetadataRow | MetadataRow[] | null;
}

/** Accepts any JSON and returns all six dimensions as string arrays. */
export function normalizeAttributes(raw: unknown): StyleAttributes {
  const obj = raw && typeof raw === "object" && !Array.isArray(raw) ? (raw as Record<string, unknown>) : {};
  const out = {} as StyleAttributes;
  for (const dim of STYLE_DIMENSIONS) {
    const v = obj[dim];
    out[dim] = Array.isArray(v) ? v.filter((x): x is string => typeof x === "string").slice(0, 12) : [];
  }
  return out;
}

const METADATA_STATUS: Record<MetadataRow["source"], MetadataStatus> = {
  ai: "ai-suggested",
  edited: "edited",
  manual: "approved",
};

export function mapImage(row: ImageRow): PortfolioImage {
  const meta = Array.isArray(row.image_metadata) ? row.image_metadata[0] : row.image_metadata;
  const w = row.width ?? 0;
  const h = row.height ?? 0;
  const orientation: PortfolioImage["orientation"] =
    !w || !h ? "portrait" : Math.abs(w - h) / Math.max(w, h) < 0.08 ? "square" : w > h ? "landscape" : "portrait";
  return {
    id: row.id,
    photographerId: row.photographer_id,
    src: publicImageUrl(row.storage_path),
    alt: row.alt?.trim() || "Portfolio photo",
    orientation,
    category: (row.category_slug as CategorySlug) ?? "portrait",
    description: meta?.description ?? "",
    attributes: normalizeAttributes(meta?.attributes),
    metadataStatus: meta ? METADATA_STATUS[meta.source] : "ai-suggested",
  };
}

export function mapPhotographer(row: PhotographerRow, images: PortfolioImage[]): Photographer {
  const own = images.filter((i) => i.photographerId === row.id);
  const cover = own.find((i) => i.id === row.cover_image_id) ?? own[0];
  return {
    id: row.id,
    slug: row.slug,
    name: row.display_name,
    tagline: row.tagline ?? "",
    bio: row.bio ?? "",
    district: (row.district as District) ?? "Sabail",
    travels: row.travels,
    categories: (row.photographer_categories ?? []).map((c) => c.category_slug as CategorySlug),
    priceFrom: row.price_from ?? 0,
    priceUnit: row.price_unit,
    languages: row.languages ?? [],
    yearsActive: row.years_active ?? 0,
    responseHours: row.response_hours ?? 24,
    instagram: row.instagram ?? "",
    email: "",
    avatar: cover?.src ?? "",
    coverImageId: cover?.id ?? "",
    status: row.status,
    joined: row.created_at,
  };
}

/** "Leyla Məmmədova" → "leyla-memmedova" (Azerbaijani letters transliterated). */
export function slugify(input: string) {
  const map: Record<string, string> = { ə: "e", ı: "i", ö: "o", ü: "u", ğ: "g", ş: "s", ç: "c", İ: "i" };
  return input
    .trim()
    .replace(/[əıöüğşçİ]/gi, (ch) => map[ch] ?? map[ch.toLowerCase()] ?? ch)
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}
