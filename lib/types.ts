/**
 * Domain types shared by the UI, the demo data and (later) Supabase rows.
 * Style attributes describe HOW a photo looks, separately from WHAT it shows,
 * so search can weigh lighting/palette/mood/composition above subject.
 */

export const STYLE_DIMENSIONS = [
  "lighting",
  "palette",
  "mood",
  "composition",
  "setting",
  "subject",
] as const;
export type StyleDimension = (typeof STYLE_DIMENSIONS)[number];

export type StyleAttributes = Record<StyleDimension, string[]>;

export type CategorySlug =
  | "wedding"
  | "couple"
  | "portrait"
  | "editorial"
  | "street"
  | "documentary"
  | "lifestyle"
  | "commercial"
  | "family"
  | "event";

export interface Category {
  slug: CategorySlug;
  label: string;
}

export type District =
  | "Sabail"
  | "Nasimi"
  | "Yasamal"
  | "Narimanov"
  | "Khatai"
  | "Nizami"
  | "Absheron";

export type PhotographerStatus = "active" | "pending" | "suspended";

export interface Photographer {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  bio: string;
  district: District;
  travels: boolean;
  categories: CategorySlug[];
  priceFrom: number; // AZN
  priceUnit: "session" | "hour";
  languages: string[];
  yearsActive: number;
  responseHours: number;
  instagram: string;
  email: string;
  avatar: string;
  coverImageId: string;
  status: PhotographerStatus;
  joined: string; // ISO date
}

export type MetadataStatus = "ai-suggested" | "approved" | "edited";

export interface PortfolioImage {
  id: string;
  photographerId: string;
  src: string;
  alt: string;
  orientation: "portrait" | "landscape" | "square";
  category: CategorySlug;
  description: string;
  attributes: StyleAttributes;
  metadataStatus: MetadataStatus;
}

export interface Inquiry {
  id: string;
  photographerId: string;
  clientName: string;
  clientEmail: string;
  shootType: CategorySlug;
  date: string;
  message: string;
  receivedAt: string;
  status: "new" | "replied" | "archived";
}

/* ---------- Search ---------- */

export interface SearchFilters {
  categories: CategorySlug[];
  districts: District[];
  maxBudget: number | null;
}

export type SearchQuery =
  | { mode: "text"; text: string; filters: SearchFilters }
  | {
      mode: "image";
      reference: ReferenceAnalysis;
      filters: SearchFilters;
    };

/** What the system understood from the query, shown back to the user. */
export interface QueryReading {
  attributes: Partial<StyleAttributes>;
  freeTerms: string[];
}

export interface ImageMatch {
  image: PortfolioImage;
  score: number; // 0..1
  matched: Partial<StyleAttributes>;
}

export interface PhotographerResult {
  photographer: Photographer;
  score: number; // 0..1
  matches: ImageMatch[];
  reasons: string[];
  missing: string[];
}

export interface SearchResponse {
  reading: QueryReading;
  results: PhotographerResult[];
  engine: {
    id: string;
    label: string;
    isDemo: boolean;
    note: string;
  };
}

/** Browser-side reading of a reference image (demo mode: colour and tone only). */
export interface ReferenceAnalysis {
  previewUrl: string; // small data URL, safe for sessionStorage
  swatches: string[];
  luminance: number; // 0..1
  contrast: number; // 0..1
  saturation: number; // 0..1
  warmth: number; // -1 (cool) .. 1 (warm)
  attributes: Partial<StyleAttributes>;
}

export type Role = "client" | "photographer" | "admin";

/** Where public data came from: the live database or the built-in sample set. */
export type DataSource = "live" | "sample";
