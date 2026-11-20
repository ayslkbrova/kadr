"use client";

import { PHOTOGRAPHERS, categoryLabel } from "@/lib/data/photographers";
import { imagesFor } from "@/lib/data/portfolio";
import { ACTIVITY, APPLICANTS, INQUIRIES, MODERATION_QUEUE, REPORTS, TOP_QUERIES } from "@/lib/data/activity";
import type { AdminApi, AdminPhotographer, StudioApi, StudioImage, StudioProfile } from "./types";

/** In-memory studio for demo mode: changes last until the page is left. */
export function createDemoStudio(): StudioApi {
  const me = PHOTOGRAPHERS[0];
  let profile: StudioProfile = {
    displayName: me.name,
    slug: me.slug,
    tagline: me.tagline,
    bio: me.bio,
    district: me.district,
    travels: me.travels,
    priceFrom: me.priceFrom,
    priceUnit: me.priceUnit,
    languages: me.languages,
    yearsActive: me.yearsActive,
    responseHours: me.responseHours,
    instagram: me.instagram,
    categories: me.categories,
    status: "active",
    coverImageId: me.coverImageId,
  };
  let images: StudioImage[] = imagesFor(me.id).map((i) => ({
    id: i.id,
    src: i.src,
    alt: i.alt,
    category: i.category,
    description: i.description,
    attributes: i.attributes,
    moderation: "approved",
    reviewed: true,
  }));
  let inquiries = INQUIRIES.filter((q) => q.photographerId === me.id);

  return {
    mode: "demo",
    loadProfile: async () => profile,
    saveProfile: async (p) => (profile = p),
    listImages: async () => images,
    uploadImage: async (file, draft) => {
      const img: StudioImage = {
        id: `new-${crypto.randomUUID()}`,
        src: URL.createObjectURL(file),
        ...draft,
        moderation: "pending",
        reviewed: false,
      };
      images = [img, ...images];
      return img;
    },
    saveMetadata: async (id, draft) => {
      images = images.map((i) => (i.id === id ? { ...i, ...draft, reviewed: true } : i));
    },
    setCover: async (id) => {
      profile = { ...profile, coverImageId: id };
    },
    deleteImage: async (id) => {
      images = images.filter((i) => i.id !== id);
    },
    listInquiries: async () => inquiries,
    setInquiryStatus: async (id, status) => {
      inquiries = inquiries.map((q) => (q.id === id ? { ...q, status } : q));
    },
  };
}

export function createDemoAdmin(): AdminApi {
  let people: AdminPhotographer[] = [
    ...APPLICANTS.map((a) => ({
      id: a.id,
      name: a.name,
      slug: "",
      categories: a.categories,
      district: a.district,
      priceFrom: 0,
      status: "pending" as const,
      imageCount: 1,
      sample: a.sample,
      submitted: a.submitted,
    })),
    ...PHOTOGRAPHERS.map((p) => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      categories: p.categories.map(categoryLabel).join(", "),
      district: p.district,
      priceFrom: p.priceFrom,
      status: p.status,
      imageCount: imagesFor(p.id).length,
      sample: null,
      submitted: p.joined,
    })),
  ];
  let queue = MODERATION_QUEUE.map((m) => ({ id: m.id, photographer: m.photographer, src: m.src, uploaded: m.uploaded, note: m.reason, status: m.status }));
  let reports = REPORTS.map((r) => ({ id: r.id, target: r.target, reason: r.reason, reporter: r.reporter, created: r.created, status: r.status }));

  return {
    mode: "demo",
    activity: async () => ({
      stats: ACTIVITY.map((a) => ({ label: a.label, value: a.value, note: `${a.change} on last week` })),
      topQueries: TOP_QUERIES,
    }),
    listPhotographers: async () => people,
    setPhotographerStatus: async (id, status) => {
      people = people.map((p) => (p.id === id ? { ...p, status } : p));
    },
    listImages: async () => queue,
    setImageStatus: async (id, status) => {
      queue = queue.map((q) => (q.id === id ? { ...q, status } : q));
    },
    listReports: async () => reports,
    setReportStatus: async (id, status) => {
      reports = reports.map((r) => (r.id === id ? { ...r, status } : r));
    },
  };
}
