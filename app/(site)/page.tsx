import Link from "next/link";
import { Photo } from "@/components/site/photo";
import { StyleIndex } from "@/components/site/style-index";
import { QuickSearch } from "@/components/search/quick-search";
import { categoryLabel } from "@/lib/data/photographers";
import { getCatalog } from "@/lib/data/catalog";
import { getImage } from "@/lib/data/portfolio";
import { buildResultsUrl } from "@/lib/search/params";
import { formatAZN } from "@/lib/utils";

const HERO = getImage("i1-1")!;
const READING_EXAMPLE = getImage("i4-1")!;

/* Callouts drawn over the hero photo: what the system reads in this frame. */
const HERO_READING = [
  { dim: "Light", value: "Low evening sun, backlit", pos: "left-[58%] top-[20%]" },
  { dim: "Colour", value: "Warm, film grade", pos: "left-[72%] top-[44%]" },
  { dim: "Mood", value: "Cinematic, romantic", pos: "left-[62%] top-[66%]" },
];

const EXAMPLES = [
  "A cinematic outdoor couple shoot in Baku, warm colours, natural light, editorial feel",
  "Black and white street portraits at night",
  "Bright, airy portraits in soft window light",
  "Minimal product photos on a clean studio background",
];

export const revalidate = 60;

export default async function HomePage() {
  const catalog = await getCatalog();
  const preferred = ["leyla-mammadova", "nigar-huseynova", "murad-aliyev"];
  const featured =
    catalog.source === "sample"
      ? preferred.map((slug) => catalog.photographers.find((p) => p.slug === slug)!).filter(Boolean)
      : catalog.photographers.slice(0, 3);
  const imageById = new Map(catalog.images.map((i) => [i.id, i]));

  return (
    <>
      {/* ---------- Hero: the annotated photograph ---------- */}
      <section className="relative isolate -mt-px min-h-[min(92svh,900px)] overflow-hidden bg-ink text-paper">
        <Photo
          src={HERO.src}
          alt={HERO.alt}
          priority
          sizes="100vw"
          className="animate-develop absolute inset-0 -z-10 bg-ink"
        />
        <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(15,15,15,0.78)_0%,rgba(15,15,15,0.35)_55%,rgba(15,15,15,0.1)_100%)]" />

        <ul aria-label="How Kadr reads this photo" className="pointer-events-none absolute inset-0 hidden lg:block">
          {HERO_READING.map((r, i) => (
            <li
              key={r.dim}
              className={`animate-tick-in absolute ${r.pos} flex items-center gap-3`}
              style={{ animationDelay: `${1.1 + i * 0.25}s` }}
            >
              <span className="size-2.5 rounded-full bg-safelight ring-4 ring-safelight/30" />
              <span className="h-px w-10 bg-paper/70" />
              <span className="rounded-sm bg-ink/70 px-3 py-2 text-xs backdrop-blur-sm">
                <span className="text-paper/60">{r.dim}</span>{" "}
                <span className="font-medium">{r.value}</span>
              </span>
            </li>
          ))}
        </ul>

        <div className="container-wide flex min-h-[min(92svh,900px)] flex-col justify-end pb-12 pt-32 sm:pb-16">
          <h1 className="display-xl max-w-[13ch]">Find a photographer by the exact look you want.</h1>
          <p className="mt-6 max-w-xl text-base text-paper/80 sm:text-lg">
            Describe the light, colour and mood you have in mind, or drop in a reference photo. Kadr finds
            photographers in Baku whose portfolios already look like it.
          </p>
          <QuickSearch className="mt-8 max-w-3xl" />
        </div>
      </section>

      {/* ---------- Examples: say it the way you'd say it ---------- */}
      <section className="container-wide py-20 sm:py-28">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <div className="max-w-md">
            <h2 className="display-lg">Say it the way you&apos;d say it to a friend.</h2>
            <p className="mt-5 text-graphite">
              No categories to pick first. Write a sentence, and Kadr pulls out the parts that decide how a
              photo looks.
            </p>
          </div>
          <ul className="divide-y divide-rule border-y border-rule">
            {EXAMPLES.map((ex) => (
              <li key={ex}>
                <Link
                  href={buildResultsUrl({ q: ex })}
                  className="group flex items-baseline justify-between gap-6 py-5 font-display text-xl leading-snug sm:text-2xl"
                >
                  <span className="group-hover:underline group-hover:decoration-1 group-hover:underline-offset-[6px]">
                    &ldquo;{ex}&rdquo;
                  </span>
                  <span className="shrink-0 font-sans text-xs text-graphite">Try it</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- How a photo is read ---------- */}
      <section className="bg-paper-deep py-20 sm:py-28">
        <div className="container-wide grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <figure className="relative">
            <Photo
              src={READING_EXAMPLE.src}
              alt={READING_EXAMPLE.alt}
              sizes="(max-width:1024px) 100vw, 50vw"
              className="aspect-[4/5] w-full"
            />
            <figcaption className="meta mt-3">Sample photo (Unsplash)</figcaption>
          </figure>
          <div>
            <h2 className="display-lg max-w-[16ch]">Style first, subject second.</h2>
            <p className="mt-5 max-w-lg text-graphite">
              Two photos of a couple can look nothing alike. Kadr compares how a picture is made before what
              is in it, so a search for &ldquo;dramatic, low-key&rdquo; finds the right portraitist even if
              you never typed &ldquo;portrait&rdquo;.
            </p>
            <dl className="mt-10 divide-y divide-rule border-y border-rule">
              {[
                ["Light", "Single hard light, low-key"],
                ["Colour", "Neutral, near-monochrome"],
                ["Mood", "Dramatic, moody"],
                ["Composition", "Close-up"],
                ["Subject", "Portrait"],
              ].map(([k, v], i) => (
                <div key={k} className="grid grid-cols-[8rem_1fr] gap-4 py-3.5 text-sm">
                  <dt className="text-graphite">{k}</dt>
                  <dd className={i < 4 ? "text-ink" : "text-graphite"}>{v}</dd>
                </div>
              ))}
            </dl>
            <p className="meta mt-4">
              In this demo, tags are written by hand. AI-generated tags, which photographers can edit, come in a
              later phase.
            </p>
          </div>
        </div>
      </section>

      {/* ---------- Styles index ---------- */}
      <section className="container-wide py-20 sm:py-28">
        <h2 className="display-lg mb-12 max-w-xl">Start from a look.</h2>
        <StyleIndex />
      </section>

      {/* ---------- Featured photographers ---------- */}
      <section className="container-wide pb-24 sm:pb-32">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <h2 className="display-lg">Photographers in Baku</h2>
          <Link href="/search/results" className="text-sm underline underline-offset-4">
            See all photographers
          </Link>
        </div>
        <div className="grid gap-x-8 gap-y-14 md:grid-cols-12">
          {featured.map((p, i) => {
            const cover = imageById.get(p.coverImageId);
            if (!cover) return null;
            const layout = [
              "md:col-span-7",
              "md:col-span-5 md:mt-24",
              "md:col-span-6 md:col-start-4",
            ][i];
            return (
              <Link key={p.id} href={`/photographers/${p.slug}`} className={`group block ${layout}`}>
                <Photo
                  src={cover.src}
                  alt={cover.alt}
                  sizes="(max-width:768px) 100vw, 55vw"
                  className={i === 1 ? "aspect-[4/5]" : "aspect-[3/2]"}
                  imgClassName="transition-transform duration-700 group-hover:scale-[1.02]"
                />
                <div className="mt-4 flex items-baseline justify-between gap-4">
                  <h3 className="font-display text-3xl italic">{p.name}</h3>
                  <span className="meta shrink-0">from {formatAZN(p.priceFrom)}</span>
                </div>
                <p className="mt-1 text-sm text-graphite">
                  {p.tagline} {p.categories.map(categoryLabel).join(", ")}, {p.district}.
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* ---------- For photographers ---------- */}
      <section className="bg-caspian text-paper">
        <div className="container-wide grid gap-12 py-20 sm:py-28 lg:grid-cols-2">
          <h2 className="display-lg max-w-[14ch]">Clients find you by how your work looks.</h2>
          <div className="space-y-8">
            <ol className="space-y-6">
              {[
                ["Upload your portfolio", "JPG, PNG or WebP. We keep originals private and serve web-sized copies."],
                ["Review the descriptions", "Each photo gets a written description and style tags. Edit anything before it goes live."],
                ["Answer inquiries", "Clients send dates and details straight to your dashboard."],
              ].map(([t, d], i) => (
                <li key={t} className="grid grid-cols-[2rem_1fr] gap-3">
                  <span className="font-display text-2xl text-caspian-light">{i + 1}</span>
                  <div>
                    <p className="font-medium">{t}</p>
                    <p className="mt-1 text-sm text-caspian-light">{d}</p>
                  </div>
                </li>
              ))}
            </ol>
            <Link
              href="/auth?role=photographer"
              className="inline-flex h-12 items-center rounded-sm bg-paper px-6 text-sm font-medium text-ink hover:bg-white"
            >
              Create a photographer profile
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
