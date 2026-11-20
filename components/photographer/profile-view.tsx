"use client";

import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, AtSign } from "lucide-react";
import { Photo } from "@/components/site/photo";
import { Dialog } from "@/components/ui/dialog";
import { Tag } from "@/components/ui/chip";
import { FavoriteButton } from "@/components/search/favorite-button";
import { InquiryForm } from "./inquiry-form";
import { ReportButton } from "./report-button";
import { categoryLabel } from "@/lib/data/photographers";
import { DIMENSION_LABEL, labelFor } from "@/lib/search/vocabulary";
import { STYLE_DIMENSIONS, type DataSource, type Photographer, type PortfolioImage, type StyleDimension } from "@/lib/types";
import { formatAZN } from "@/lib/utils";

const SIGNATURE_DIMS: StyleDimension[] = ["lighting", "palette", "mood", "composition"];

export function ProfileView({
  photographer: p,
  images,
  source = "sample",
}: {
  photographer: Photographer;
  images: PortfolioImage[];
  source?: DataSource;
}) {
  const live = source === "live";
  const [open, setOpen] = useState<number | null>(null);
  const cover = images.find((i) => i.id === p.coverImageId) ?? images[0];

  /* Open the lightbox when arriving from a search result with #imageId. */
  useEffect(() => {
    const id = window.location.hash.slice(1);
    const idx = images.findIndex((i) => i.id === id);
    if (idx >= 0) {
      document.getElementById(id)?.scrollIntoView({ block: "center" });
    }
  }, [images]);

  /* Style signature: the most frequent tag per dimension across the portfolio. */
  const signature = useMemo(
    () =>
      SIGNATURE_DIMS.map((dim) => {
        const counts = new Map<string, number>();
        images.forEach((img) => img.attributes[dim].forEach((t) => counts.set(t, (counts.get(t) ?? 0) + 1)));
        const top = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 2);
        return { dim, top };
      }),
    [images],
  );

  const current = open != null ? images[open] : null;
  const step = (d: number) => setOpen((i) => (i == null ? i : (i + d + images.length) % images.length));

  return (
    <article>
      {/* ---------- Header ---------- */}
      <section className="container-wide grid gap-10 py-10 lg:grid-cols-12 lg:gap-14 lg:py-14">
        <Photo
          src={cover.src}
          alt={cover.alt}
          priority
          sizes="(max-width:1024px) 100vw, 58vw"
          className="aspect-[4/3] lg:col-span-7 lg:aspect-auto lg:min-h-[560px]"
        />
        <div className="flex flex-col lg:col-span-5">
          <p className="meta">{p.categories.map(categoryLabel).join(", ")} photographer, Baku</p>
          <h1 className="display-lg mt-3 italic">{p.name}</h1>
          <p className="mt-4 text-lg text-graphite">{p.tagline}</p>

          <dl className="mt-8 divide-y divide-rule border-y border-rule text-sm">
            {[
              ["Based in", `${p.district}${p.travels ? ", travels across Azerbaijan" : ""}`],
              ["Starting price", `${formatAZN(p.priceFrom)} per ${p.priceUnit}`],
              ["Languages", p.languages.join(", ")],
              ["Usually replies", `within ${p.responseHours} hours`],
              ["Experience", `${p.yearsActive} years`],
            ].map(([k, v]) => (
              <div key={k} className="grid grid-cols-[9rem_1fr] gap-4 py-3">
                <dt className="text-graphite">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#inquire"
              className="inline-flex h-11 items-center rounded-sm bg-ink px-5 text-sm font-medium text-paper hover:bg-ink/85"
            >
              Send an inquiry
            </a>
            <FavoriteButton photographerId={p.id} name={p.name} variant="full" />
            {p.instagram && (
            <a
              href={`https://instagram.com/${p.instagram}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-11 items-center gap-2 px-2 text-sm text-graphite hover:text-ink"
            >
              <AtSign className="size-4" aria-hidden />{p.instagram} on Instagram
            </a>
            )}
          </div>
          <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-8">
            {!live && <p className="meta">Sample profile for the demo. Photos courtesy of Unsplash.</p>}
            {live && <ReportButton targetType="profile" targetId={p.id} label={`Report ${p.name}'s profile`} />}
          </div>
        </div>
      </section>

      {/* ---------- Style signature ---------- */}
      <section aria-labelledby="sig" className="border-y border-rule bg-paper-deep">
        <div className="container-wide grid gap-8 py-10 md:grid-cols-[12rem_repeat(4,minmax(0,1fr))]">
          <div>
            <h2 id="sig" className="font-display text-2xl">
              Style signature
            </h2>
            <p className="meta mt-1">Most frequent across {images.length} frames</p>
          </div>
          {signature.map(({ dim, top }) => (
            <div key={dim}>
              <p className="meta">{DIMENSION_LABEL[dim]}</p>
              <ul className="mt-2 space-y-1">
                {top.map(([tag, n]) => (
                  <li key={tag} className="flex items-baseline justify-between gap-3 text-sm">
                    <span>{labelFor(dim, tag)}</span>
                    <span className="tabular-nums text-graphite">
                      {n}/{images.length}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- About ---------- */}
      <section className="container-wide grid gap-6 py-16 lg:grid-cols-12">
        <h2 className="display-md lg:col-span-4">About</h2>
        <p className="max-w-[62ch] font-display text-xl leading-relaxed lg:col-span-8">{p.bio}</p>
      </section>

      {/* ---------- Portfolio ---------- */}
      <section aria-labelledby="portfolio" className="container-wide pb-20">
        <h2 id="portfolio" className="display-md mb-8">
          Portfolio
        </h2>
        <ul className="columns-1 gap-4 sm:columns-2 lg:columns-3 [&>li]:mb-4">
          {images.map((img, i) => (
            <li key={img.id} id={img.id} className="break-inside-avoid">
              <button
                type="button"
                onClick={() => setOpen(i)}
                className="group block w-full text-left"
                aria-label={`Open ${img.alt}`}
              >
                <Photo
                  src={img.src}
                  alt={img.alt}
                  sizes="(max-width:640px) 100vw, (max-width:1024px) 50vw, 33vw"
                  className={
                    img.orientation === "portrait"
                      ? "aspect-[4/5]"
                      : img.orientation === "square"
                        ? "aspect-square"
                        : "aspect-[3/2]"
                  }
                  imgClassName="transition-transform duration-500 group-hover:scale-[1.02]"
                />
              </button>
            </li>
          ))}
        </ul>
      </section>

      {/* ---------- Inquiry ---------- */}
      <section id="inquire" className="border-t border-rule bg-white/40">
        <div className="container-wide grid gap-10 py-16 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 className="display-md">Ask {p.name.split(" ")[0]} about your date</h2>
            <p className="mt-3 text-sm text-graphite">
              Share the essentials and a short description of the look. Prices start at {formatAZN(p.priceFrom)} per{" "}
              {p.priceUnit}.
            </p>
          </div>
          <div className="lg:col-span-8">
            <InquiryForm photographer={p} live={live} />
          </div>
        </div>
      </section>

      {/* ---------- Lightbox ---------- */}
      <Dialog open={current != null} onClose={() => setOpen(null)} label="Photo viewer" tone="dark">
        {current && (
          <div
            className="grid gap-6 md:grid-cols-[minmax(0,1fr)_18rem]"
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") step(1);
              if (e.key === "ArrowLeft") step(-1);
            }}
          >
            <div className="relative">
              <Photo
                key={current.id}
                src={current.src}
                alt={current.alt}
                sizes="80vw"
                className="h-[min(78vh,820px)] w-[min(70vw,900px)] max-md:h-[55vh] max-md:w-[88vw]"
                imgClassName="object-contain bg-ink"
              />
              <div className="absolute inset-x-0 bottom-3 flex justify-center gap-2">
                <button type="button" onClick={() => step(-1)} aria-label="Previous photo" className="grid size-11 place-items-center rounded-full bg-ink/70 hover:bg-ink">
                  <ChevronLeft className="size-5" />
                </button>
                <button type="button" onClick={() => step(1)} aria-label="Next photo" className="grid size-11 place-items-center rounded-full bg-ink/70 hover:bg-ink">
                  <ChevronRight className="size-5" />
                </button>
              </div>
            </div>
            <div className="max-md:w-[88vw]">
              <p className="text-xs text-paper/60">
                {open! + 1} of {images.length}
              </p>
              <p className="mt-3 text-sm leading-relaxed">{current.description}</p>
              {live && (
                <ReportButton targetType="image" targetId={current.id} label="Report this photo" tone="dark" className="mt-4" />
              )}
              <dl className="mt-5 space-y-3">
                {STYLE_DIMENSIONS.map((dim) =>
                  current.attributes[dim].length ? (
                    <div key={dim}>
                      <dt className="text-xs text-paper/60">{DIMENSION_LABEL[dim]}</dt>
                      <dd className="mt-1 flex flex-wrap gap-1">
                        {current.attributes[dim].map((t) => (
                          <Tag key={t} className="bg-white/10 text-paper">
                            {labelFor(dim, t)}
                          </Tag>
                        ))}
                      </dd>
                    </div>
                  ) : null,
                )}
              </dl>
            </div>
          </div>
        )}
      </Dialog>
    </article>
  );
}
