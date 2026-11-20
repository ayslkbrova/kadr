import type { Inquiry } from "@/lib/types";
import { unsplash } from "@/lib/image-loader";

/** SAMPLE DATA for the photographer dashboard and admin screens. */

export const INQUIRIES: Inquiry[] = [
  {
    id: "q1",
    photographerId: "p1",
    clientName: "Fidan R.",
    clientEmail: "fidan@example.com",
    shootType: "couple",
    date: "2026-12-12",
    message:
      "Hi Leyla! We'd love an engagement session on the Boulevard around sunset, something warm and cinematic like your hands photo. Is mid-December possible?",
    receivedAt: "2026-11-19T18:20:00+04:00",
    status: "new",
  },
  {
    id: "q2",
    photographerId: "p1",
    clientName: "Orkhan M.",
    clientEmail: "orkhan@example.com",
    shootType: "wedding",
    date: "2027-05-22",
    message:
      "Our wedding is in May at a venue in Mardakan, around 180 guests. Could you send your full-day package details?",
    receivedAt: "2026-11-18T10:05:00+04:00",
    status: "replied",
  },
  {
    id: "q3",
    photographerId: "p1",
    clientName: "Nargiz H.",
    clientEmail: "nargiz@example.com",
    shootType: "couple",
    date: "2026-11-30",
    message: "Do you shoot in the Old City in winter? We want something moody and romantic.",
    receivedAt: "2026-11-15T21:41:00+04:00",
    status: "archived",
  },
];

export interface Applicant {
  id: string;
  name: string;
  district: string;
  categories: string;
  submitted: string;
  sample: string;
  status: "pending" | "approved" | "rejected";
}

export const APPLICANTS: Applicant[] = [
  { id: "a1", name: "Rauf Abbasov", district: "Nasimi", categories: "Event, Documentary", submitted: "2026-11-19", sample: unsplash("1492684223066-81342ee5ff30"), status: "pending" },
  { id: "a2", name: "Gunay Safarova", district: "Sabail", categories: "Portrait, Editorial", submitted: "2026-11-18", sample: unsplash("1524504388940-b1c1722653e1"), status: "pending" },
  { id: "a3", name: "Javid Mirzayev", district: "Khatai", categories: "Commercial", submitted: "2026-11-16", sample: unsplash("1523275335684-37898b6baf30"), status: "pending" },
];

export interface ModerationItem {
  id: string;
  photographer: string;
  src: string;
  uploaded: string;
  reason: string;
  status: "pending" | "approved" | "removed";
}

export const MODERATION_QUEUE: ModerationItem[] = [
  { id: "m1", photographer: "Leyla Mammadova", src: unsplash("1465495976277-4387d4b0b4c6"), uploaded: "2026-11-20 09:12", reason: "New upload", status: "pending" },
  { id: "m2", photographer: "Murad Aliyev", src: unsplash("1517457373958-b7bdd4587205"), uploaded: "2026-11-19 22:47", reason: "Identifiable people in public space", status: "pending" },
  { id: "m3", photographer: "Elvin Rzayev", src: unsplash("1542291026-7eec264c27ff"), uploaded: "2026-11-19 14:03", reason: "Possible brand logo", status: "pending" },
  { id: "m4", photographer: "Aysu Karimova", src: unsplash("1517841905240-472988babdf9"), uploaded: "2026-11-19 11:30", reason: "New upload", status: "pending" },
];

export interface Report {
  id: string;
  target: string;
  kind: "image" | "profile";
  reason: string;
  reporter: string;
  created: string;
  status: "open" | "resolved" | "dismissed";
}

export const REPORTS: Report[] = [
  { id: "r1", target: "Photo i2-4, Murad Aliyev", kind: "image", reason: "I'm in this photo and didn't agree to it being online.", reporter: "an anonymous client", created: "2026-11-19", status: "open" },
  { id: "r2", target: "Profile of Elvin Rzayev", kind: "profile", reason: "Listed price doesn't match what was quoted.", reporter: "client Kamala T.", created: "2026-11-17", status: "open" },
  { id: "r3", target: "Photo i3-5, Nigar Huseynova", kind: "image", reason: "Possibly not the photographer's own work.", reporter: "an anonymous photographer", created: "2026-11-12", status: "resolved" },
];

export const ACTIVITY = [
  { label: "Searches this week", value: 1284, change: "+18%" },
  { label: "Image searches", value: 312, change: "+31%" },
  { label: "Inquiries sent", value: 96, change: "+9%" },
  { label: "New photographers", value: 7, change: "+3" },
];

export const TOP_QUERIES = [
  "cinematic couple shoot boulevard sunset",
  "black and white wedding",
  "minimal product photos white background",
  "warm film portrait",
  "editorial fashion old city",
];
