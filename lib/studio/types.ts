import type { CategorySlug, District, Inquiry, StyleAttributes } from "@/lib/types";

/** What the photographer edits in the dashboard. */
export interface StudioProfile {
  displayName: string;
  slug: string;
  tagline: string;
  bio: string;
  district: District;
  travels: boolean;
  priceFrom: number;
  priceUnit: "session" | "hour";
  languages: string[];
  yearsActive: number;
  responseHours: number;
  instagram: string;
  categories: CategorySlug[];
  status: "pending" | "active" | "suspended";
  coverImageId: string | null;
}

export interface StudioImage {
  id: string;
  src: string;
  alt: string;
  category: CategorySlug;
  description: string;
  attributes: StyleAttributes;
  /** Admin moderation: only approved photos appear publicly. */
  moderation: "pending" | "approved" | "removed";
  /** The photographer has reviewed the description and tags. */
  reviewed: boolean;
}

export interface MetadataDraft {
  alt: string;
  category: CategorySlug;
  description: string;
  attributes: StyleAttributes;
}

export interface StudioApi {
  mode: "demo" | "live";
  loadProfile(): Promise<StudioProfile | null>;
  saveProfile(profile: StudioProfile): Promise<StudioProfile>;
  listImages(): Promise<StudioImage[]>;
  uploadImage(file: File, draft: MetadataDraft): Promise<StudioImage>;
  saveMetadata(id: string, draft: MetadataDraft): Promise<void>;
  setCover(id: string): Promise<void>;
  deleteImage(id: string): Promise<void>;
  listInquiries(): Promise<Inquiry[]>;
  setInquiryStatus(id: string, status: Inquiry["status"]): Promise<void>;
}

/* ---------------- Admin ---------------- */

export interface AdminPhotographer {
  id: string;
  name: string;
  slug: string;
  categories: string;
  district: string;
  priceFrom: number;
  status: "pending" | "active" | "suspended";
  imageCount: number;
  sample: string | null;
  submitted: string;
}

export interface AdminImage {
  id: string;
  photographer: string;
  src: string;
  uploaded: string;
  note: string;
  status: "pending" | "approved" | "removed";
}

export interface AdminReport {
  id: string;
  target: string;
  reason: string;
  reporter: string;
  created: string;
  status: "open" | "resolved" | "dismissed";
}

export interface AdminActivity {
  stats: { label: string; value: number; note: string }[];
  topQueries: string[];
}

export interface AdminApi {
  mode: "demo" | "live";
  activity(): Promise<AdminActivity>;
  listPhotographers(): Promise<AdminPhotographer[]>;
  setPhotographerStatus(id: string, status: AdminPhotographer["status"]): Promise<void>;
  listImages(): Promise<AdminImage[]>;
  setImageStatus(id: string, status: AdminImage["status"]): Promise<void>;
  listReports(): Promise<AdminReport[]>;
  setReportStatus(id: string, status: AdminReport["status"]): Promise<void>;
}
