# Kadr

**Find a photographer by the exact look you want.** A style-first photographer discovery platform for Baku, Azerbaijan.

Clients describe the light, colour and mood they want, or drop in a reference photo, and Kadr returns photographers whose portfolios already look like it, with an explanation of why each one matches.

> **Status: Phase 2 (backend connected, not yet tested end to end).** With the two public Supabase variables set, accounts, photographer profiles, photo uploads, moderation, favorites, inquiries and reports use the real database. Without them the app runs in demo mode on sample data. Search still uses a transparent keyword matcher over style tags; Gemini + CLIP search is Phase 3.
>
> **First run: follow [SETUP.md](SETUP.md).**

---

## Run it locally

Requirements: Node.js 20.9 or newer, npm.

```bash
npm install
npm run dev          # http://localhost:3000
npm run build        # production build (run this before deploying)
npm run typecheck
```

Copy `.env.example` to `.env.local` and fill in the Supabase URL and publishable key (both public). Leave them empty for demo mode.

Database schema, Row Level Security and storage: `supabase/migrations/20261120000001_init.sql` (already applied to the project).

## Deploy (GitHub + Vercel Hobby, free)

1. Create an empty repository on GitHub (no README, no .gitignore), for example `kadr`.
2. In this folder:
   ```bash
   git remote add origin https://github.com/<your-username>/kadr.git
   git push -u origin main
   ```
3. Go to https://vercel.com/new, sign in with GitHub, choose **Import** next to the repository.
4. Leave the build settings at their defaults (Framework preset: Next.js). Add the two `NEXT_PUBLIC_SUPABASE_*` environment variables. Click **Deploy**.
5. After about a minute Vercel shows the live URL (`https://kadr-xxxx.vercel.app`). Every later `git push` redeploys automatically.

## Pages

| Route | What it does |
| --- | --- |
| `/` | Landing: annotated hero photo, example searches, how a photo is read, style index, featured photographers |
| `/search` | Describe the look (with live "Kadr reads" tags) or upload a reference photo; optional filters |
| `/search/results` | Results grouped by photographer, style-match score, reasons, filters in the URL, sorting, empty/error states |
| `/photographers/[slug]` | Profile, style signature, portfolio with lightbox, inquiry form with validation |
| `/favorites` | Saved photographers (stored in this browser) |
| `/auth` | Sign in / create account for clients and photographers (demo) |
| `/dashboard` | Photographer overview, inquiries (reply/archive), profile editing with validation |
| `/dashboard/portfolio` | Upload (drag and drop, type/size checks), review and edit descriptions and style tags, approve, set cover, delete |
| `/admin` | Activity, photographer applications, suspend/reactivate, image moderation, reports |

## What is real (with Supabase configured)

| Feature | Behaviour |
| --- | --- |
| Accounts | Supabase Auth, email + password, client or photographer role chosen at sign-up; admins set in SQL only |
| Photographer profile | Saved to `photographer_profiles`; new profiles wait for admin approval |
| Portfolio | Resized in the browser to 1600 px WebP, uploaded to the `portfolio` bucket under the photographer's own folder; photos go public after admin approval |
| Descriptions and tags | Stored in `image_metadata`, edited and reviewed by the photographer; suggestions come from colour/tone only (not AI) |
| Public pages | Active photographers with at least one approved photo; sample profiles are shown until the first one exists |
| Favorites | Stored per account; saved-while-signed-out items are merged on sign-in |
| Inquiries | Signed-in clients only; visible to the client, the photographer and admins |
| Reports, moderation, activity | Admin panel on live data |

## Demo mode (no Supabase variables)

| Feature | Phase 1 behaviour |
| --- | --- |
| Text search | Real parsing into canonical style tags (`lib/search/vocabulary.ts`), weighted so lighting, colour, mood and composition count more than subject. Matched against hand-written tags on sample images. **Not AI.** |
| Image search | Real colour/tone analysis in the browser (brightness, contrast, saturation, warmth, palette). **Does not understand composition or content.** Nothing is uploaded. |
| Upload in portfolio | Real file validation and previews; suggested tags come from the same colour/tone analysis and are labelled as such. Not stored. |
| Auth, inquiries, admin actions | UI and validation only. Nothing is sent or saved; screens say so. |
| Favorites | Saved in `localStorage` on this device. |
| Photographers and photos | Fictional profiles. Photos from Unsplash, credited in the footer. |

## Architecture

```
app/
  (site)/            public pages with header + footer
  (studio)/          dashboard and admin with sidebar layout
  auth/              sign-in page
components/
  ui/                shadcn-style primitives (button, input, field, tabs, dialog, chip)
  site/ search/ photographer/ dashboard/ admin/
lib/
  types.ts           domain types (mirror the future database rows)
  data/              sample photographers, portfolio, activity
  search/
    provider.ts      SearchProvider interface (swap point for AI search)
    demo-provider.ts keyword matcher + explanations
    vocabulary.ts    canonical style tags, synonyms, dimension weights
    analyze-image.ts browser-side colour/tone reading
  store/             favorites (localStorage), reference photo hand-off
```

**Swapping in real AI later:** Phase 3 adds an `EmbeddingSearchProvider` that implements the same `SearchProvider` interface and runs in a Route Handler on the server. The UI, explanations and filters stay unchanged. API keys will only ever live in server-side environment variables.

**Images:** sample photos are resized by Unsplash's own CDN through a custom `next/image` loader (`lib/image-loader.ts`), so they don't use Vercel's image-optimisation quota.

## Design notes

- Palette: cool baryta-paper grey `#eeedea`, ink `#191919`, graphite `#6b6863`, darkroom safelight red `#b3261e` used only where the system reads a photo (detected tags, match score), Caspian green `#1e3138` for the one dark band.
- Type: Bodoni Moda (display, fashion-magazine contrast) and Archivo (interface), both via `next/font` with Latin Extended for Azerbaijani.
- One orchestrated motion: the hero photo "develops" like a print. Everything respects `prefers-reduced-motion`.
- Framer Motion is intentionally not installed yet: CSS covers the subtle motion used so far, which keeps the bundle smaller.

## Free-tier notes (checked November 2026)

- **Vercel Hobby** is free but limited to personal, non-commercial use. When Kadr starts earning money it must move to Pro. Hobby includes 1M function invocations and 5,000 image transformations a month; when a limit is exceeded you usually wait until the 30-day window resets.
- **Supabase Free**: 500 MB database per project, 1 GB file storage, 5 GB egress, 50,000 monthly active users, 2 active projects, no image transformations. **Free projects pause after one week of inactivity**; the first request afterwards is slow while it wakes up.
- Portfolio images will be resized in the browser before upload (about 2000 px, WebP) to stay well inside the 1 GB storage limit.

## Roadmap

- **Phase 2 (backend):** Supabase project, Auth with client/photographer/admin roles, schema and migrations (`profiles`, `photographer_profiles`, `categories`, `portfolio_images`, `image_metadata`, `image_embeddings`, `favorites`, `inquiries`, `reports`, `search_history`), Storage buckets, Row Level Security on every table.
- **Phase 3 (AI):** Gemini for image descriptions and structured style metadata (editable by photographers); a CLIP-compatible open model for text and image embeddings stored in pgvector; hybrid ranking with filters; rate-limit and missing-key handling with a visible fallback to demo mode.
- **Phase 4:** end-to-end tests, permissions tests, mobile QA, production deploy.
