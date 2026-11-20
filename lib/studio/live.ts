"use client";

import type { SupabaseClient } from "@supabase/supabase-js";
import { PORTFOLIO_BUCKET, publicImageUrl } from "@/lib/supabase/config";
import { normalizeAttributes } from "@/lib/data/mappers";
import { categoryLabel } from "@/lib/data/photographers";
import { resizeForUpload } from "@/lib/image/resize";
import type { CategorySlug, District, Inquiry } from "@/lib/types";
import type { AdminApi, AdminImage, AdminPhotographer, AdminReport, StudioApi, StudioImage, StudioProfile } from "./types";

/** Turns a Supabase/Postgres error into a sentence the photographer can act on. */
function fail(error: { message?: string; code?: string } | null, action: string): never {
  const msg = error?.message ?? "";
  if (error?.code === "23505" && msg.includes("slug")) {
    throw new Error("That profile link is already taken. Choose a different one.");
  }
  if (msg.toLowerCase().includes("row-level security")) {
    throw new Error(`You don't have permission to ${action}. Sign in again and retry.`);
  }
  throw new Error(`Couldn't ${action}. ${msg || "Check your connection and try again."}`);
}

const IMAGE_COLUMNS =
  "id, storage_path, category_slug, alt, status, created_at, image_metadata(description, attributes, source, approved_at)";

interface ImageRow {
  id: string;
  storage_path: string;
  category_slug: string | null;
  alt: string | null;
  status: StudioImage["moderation"];
  image_metadata: { description: string | null; attributes: unknown; source: string; approved_at: string | null } | { description: string | null; attributes: unknown; source: string; approved_at: string | null }[] | null;
}

function toStudioImage(row: ImageRow): StudioImage {
  const meta = Array.isArray(row.image_metadata) ? row.image_metadata[0] : row.image_metadata;
  return {
    id: row.id,
    src: publicImageUrl(row.storage_path),
    alt: row.alt ?? "",
    category: (row.category_slug as CategorySlug) ?? "portrait",
    description: meta?.description ?? "",
    attributes: normalizeAttributes(meta?.attributes),
    moderation: row.status,
    reviewed: Boolean(meta?.approved_at),
  };
}

export function createLiveStudio(supabase: SupabaseClient, userId: string): StudioApi {
  return {
    mode: "live",

    async loadProfile() {
      const { data, error } = await supabase
        .from("photographer_profiles")
        .select("*, photographer_categories(category_slug)")
        .eq("id", userId)
        .maybeSingle();
      if (error) fail(error, "load your profile");
      if (!data) return null;
      return {
        displayName: data.display_name,
        slug: data.slug,
        tagline: data.tagline ?? "",
        bio: data.bio ?? "",
        district: (data.district as District) ?? "Sabail",
        travels: data.travels,
        priceFrom: data.price_from ?? 0,
        priceUnit: data.price_unit,
        languages: data.languages ?? [],
        yearsActive: data.years_active ?? 0,
        responseHours: data.response_hours ?? 24,
        instagram: data.instagram ?? "",
        categories: ((data.photographer_categories ?? []) as { category_slug: string }[]).map(
          (c) => c.category_slug as CategorySlug,
        ),
        status: data.status,
        coverImageId: data.cover_image_id,
      };
    },

    async saveProfile(p) {
      const row = {
        id: userId,
        slug: p.slug,
        display_name: p.displayName.trim(),
        tagline: p.tagline.trim() || null,
        bio: p.bio.trim() || null,
        district: p.district,
        travels: p.travels,
        price_from: p.priceFrom,
        price_unit: p.priceUnit,
        languages: p.languages,
        years_active: p.yearsActive || null,
        response_hours: p.responseHours || null,
        instagram: p.instagram.trim() || null,
      };
      const { error } = await supabase.from("photographer_profiles").upsert(row, { onConflict: "id" });
      if (error) fail(error, "save your profile");

      // Replace categories: delete the ones removed, add the new ones.
      const { error: delError } = await supabase
        .from("photographer_categories")
        .delete()
        .eq("photographer_id", userId)
        .not("category_slug", "in", `(${p.categories.map((c) => `"${c}"`).join(",") || '""'})`);
      if (delError) fail(delError, "update your shoot types");
      if (p.categories.length) {
        const { error: insError } = await supabase
          .from("photographer_categories")
          .upsert(
            p.categories.map((category_slug) => ({ photographer_id: userId, category_slug })),
            { ignoreDuplicates: true },
          );
        if (insError) fail(insError, "update your shoot types");
      }
      return (await this.loadProfile()) ?? p;
    },

    async listImages() {
      const { data, error } = await supabase
        .from("portfolio_images")
        .select(IMAGE_COLUMNS)
        .eq("photographer_id", userId)
        .neq("status", "removed")
        .order("created_at", { ascending: false });
      if (error) fail(error, "load your photos");
      return (data as unknown as ImageRow[]).map(toStudioImage);
    },

    async uploadImage(file, draft) {
      const { blob, width, height, extension } = await resizeForUpload(file);
      const path = `${userId}/${crypto.randomUUID()}.${extension}`;
      const { error: upError } = await supabase.storage
        .from(PORTFOLIO_BUCKET)
        .upload(path, blob, { contentType: blob.type, cacheControl: "31536000", upsert: false });
      if (upError) fail(upError, "upload the photo");

      const { data, error } = await supabase
        .from("portfolio_images")
        .insert({
          photographer_id: userId,
          storage_path: path,
          category_slug: draft.category,
          alt: draft.alt.slice(0, 200),
          width,
          height,
        })
        .select("id")
        .single();
      if (error || !data) {
        await supabase.storage.from(PORTFOLIO_BUCKET).remove([path]);
        fail(error, "save the photo");
      }
      const { error: metaError } = await supabase.from("image_metadata").insert({
        image_id: data.id,
        description: draft.description.slice(0, 1000),
        attributes: draft.attributes,
        source: "manual",
      });
      if (metaError) fail(metaError, "save the photo's description");

      return {
        id: data.id,
        src: publicImageUrl(path),
        ...draft,
        moderation: "pending",
        reviewed: false,
      };
    },

    async saveMetadata(id, draft) {
      const { error } = await supabase
        .from("portfolio_images")
        .update({ alt: draft.alt.slice(0, 200), category_slug: draft.category })
        .eq("id", id);
      if (error) fail(error, "save the photo details");
      const { error: metaError } = await supabase.from("image_metadata").upsert(
        {
          image_id: id,
          description: draft.description.slice(0, 1000),
          attributes: draft.attributes,
          source: "edited",
          approved_at: new Date().toISOString(),
        },
        { onConflict: "image_id" },
      );
      if (metaError) fail(metaError, "save the description and tags");
    },

    async setCover(id) {
      const { error } = await supabase.from("photographer_profiles").update({ cover_image_id: id }).eq("id", userId);
      if (error) fail(error, "set the cover photo");
    },

    async deleteImage(id) {
      const { data, error } = await supabase.from("portfolio_images").delete().eq("id", id).select("storage_path").single();
      if (error) fail(error, "delete the photo");
      if (data?.storage_path) await supabase.storage.from(PORTFOLIO_BUCKET).remove([data.storage_path]);
    },

    async listInquiries() {
      const { data, error } = await supabase
        .from("inquiries")
        .select("*")
        .eq("photographer_id", userId)
        .order("created_at", { ascending: false })
        .limit(200);
      if (error) fail(error, "load your inquiries");
      return (data ?? []).map(
        (r): Inquiry => ({
          id: r.id,
          photographerId: r.photographer_id,
          clientName: r.client_name,
          clientEmail: r.client_email,
          shootType: r.shoot_type ?? "portrait",
          date: r.preferred_date ?? "",
          message: r.message,
          receivedAt: r.created_at,
          status: r.status,
        }),
      );
    },

    async setInquiryStatus(id, status) {
      const { error } = await supabase.from("inquiries").update({ status }).eq("id", id);
      if (error) fail(error, "update the inquiry");
    },
  };
}

export function createLiveAdmin(supabase: SupabaseClient): AdminApi {
  const weekAgo = () => new Date(Date.now() - 7 * 864e5).toISOString();
  const count = async (table: string, extra?: (q: any) => any) => {
    let q = supabase.from(table).select("*", { count: "exact", head: true }).gte("created_at", weekAgo());
    if (extra) q = extra(q);
    const { count: n } = await q;
    return n ?? 0;
  };

  return {
    mode: "live",

    async activity() {
      const [searches, imageSearches, inquiries, photographers, recent] = await Promise.all([
        count("search_history"),
        count("search_history", (q) => q.eq("mode", "image")),
        count("inquiries"),
        count("photographer_profiles"),
        supabase.from("search_history").select("query_text").not("query_text", "is", null).order("created_at", { ascending: false }).limit(300),
      ]);
      const tally = new Map<string, number>();
      for (const r of recent.data ?? []) {
        const k = String(r.query_text).trim().toLowerCase();
        if (k) tally.set(k, (tally.get(k) ?? 0) + 1);
      }
      return {
        stats: [
          { label: "Searches", value: searches, note: "last 7 days" },
          { label: "Image searches", value: imageSearches, note: "last 7 days" },
          { label: "Inquiries sent", value: inquiries, note: "last 7 days" },
          { label: "New photographers", value: photographers, note: "last 7 days" },
        ],
        topQueries: [...tally.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([q]) => q),
      };
    },

       async listPhotographers() {
      const { data, error } = await supabase
        .from("photographer_profiles")
        .select("id, slug, display_name, district, price_from, status, created_at, cover_image_id, photographer_categories(category_slug), portfolio_images!portfolio_images_photographer_id_fkey(id, storage_path)")
        .order("created_at", { ascending: false });
      if (error) fail(error, "load photographers");
      return (data ?? []).map((r: any): AdminPhotographer => {
        const imgs = (r.portfolio_images ?? []) as { id: string; storage_path: string }[];
        const cover = imgs.find((i) => i.id === r.cover_image_id) ?? imgs[0];
        return {
          id: r.id,
          name: r.display_name,
          slug: r.slug,
          categories: (r.photographer_categories ?? []).map((c: { category_slug: string }) => categoryLabel(c.category_slug)).join(", "),
          district: r.district ?? "",
          priceFrom: r.price_from ?? 0,
          status: r.status,
          imageCount: imgs.length,
          sample: cover ? publicImageUrl(cover.storage_path) : null,
          submitted: String(r.created_at).slice(0, 10),
        };
      });
    },

    async setPhotographerStatus(id, status) {
      const { error } = await supabase.from("photographer_profiles").update({ status }).eq("id", id);
      if (error) fail(error, "change the photographer's status");
    },

    async listImages() {
      const { data, error } = await supabase
        .from("portfolio_images")
        .select("id, storage_path, status, created_at, photographer_profiles!portfolio_images_photographer_id_fkey(display_name)")
        .eq("status", "pending")
        .order("created_at", { ascending: true })
        .limit(100);
      if (error) fail(error, "load the moderation queue");
      return (data ?? []).map((r: any): AdminImage => ({
        id: r.id,
        photographer: r.photographer_profiles?.display_name ?? "Unknown",
        src: publicImageUrl(r.storage_path),
        uploaded: String(r.created_at).slice(0, 16).replace("T", " "),
        note: "New upload",
        status: r.status,
      }));
    },

    async setImageStatus(id, status) {
      const { error } = await supabase.from("portfolio_images").update({ status }).eq("id", id);
      if (error) fail(error, "moderate the photo");
    },

    async listReports() {
      const { data, error } = await supabase
        .from("reports")
        .select("id, target_type, target_id, reason, status, created_at")
        .order("created_at", { ascending: false })
        .limit(100);
      if (error) fail(error, "load reports");
      return (data ?? []).map((r: any): AdminReport => ({
        id: r.id,
        target: `${r.target_type === "image" ? "Photo" : "Profile"} ${String(r.target_id).slice(0, 8)}`,
        reason: r.reason,
        reporter: "a signed-in user",
        created: String(r.created_at).slice(0, 10),
        status: r.status,
      }));
    },

    async setReportStatus(id, status) {
      const { data } = await supabase.auth.getUser();
      const { error } = await supabase.from("reports").update({ status, resolved_by: data.user?.id ?? null }).eq("id", id);
      if (error) fail(error, "update the report");
    },
  };
}
