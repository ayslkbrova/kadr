"use client";

import Link from "next/link";
import { useState } from "react";
import { Photo } from "./photo";
import { buildResultsUrl } from "@/lib/search/params";
import { getImage } from "@/lib/data/portfolio";

const STYLES = [
  { name: "Cinematic", query: "cinematic golden hour", image: "i1-5", note: "Low sun, deep shadow, a story in one frame" },
  { name: "Editorial", query: "editorial minimal", image: "i3-1", note: "Spare frames, styled and deliberate" },
  { name: "Warm & film-like", query: "warm film", image: "i1-2", note: "Amber skin tones and soft grain" },
  { name: "Black & white", query: "black and white night street", image: "i2-1", note: "Contrast and shape instead of colour" },
  { name: "Light & airy", query: "airy high key natural light", image: "i5-2", note: "Bright, gentle, lifted shadows" },
  { name: "Documentary", query: "documentary candid raw", image: "i2-4", note: "Unposed, as it happened" },
  { name: "Minimal product", query: "minimal product studio", image: "i6-1", note: "One object, one light, clean edges" },
];

/** Typographic index of looks; the hovered row develops its photo on the right. */
export function StyleIndex() {
  const [active, setActive] = useState(0);
  const img = getImage(STYLES[active].image);

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)] lg:gap-16">
      <ol className="border-t border-rule">
        {STYLES.map((s, i) => {
          const thumb = getImage(s.image);
          return (
            <li key={s.name} className="border-b border-rule">
              <Link
                href={buildResultsUrl({ q: s.query })}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                className="group flex items-center gap-5 py-5 sm:py-6"
              >
                {thumb && (
                  <Photo src={thumb.src} alt="" sizes="64px" className="size-14 shrink-0 lg:hidden" />
                )}
                <span className="min-w-0 flex-1">
                  <span
                    className={`block font-display text-3xl leading-tight transition-colors sm:text-[2.6rem] ${
                      active === i ? "text-ink" : "text-ink/45 group-hover:text-ink"
                    }`}
                  >
                    {s.name}
                  </span>
                  <span className="meta mt-1 block">{s.note}</span>
                </span>
                <span
                  aria-hidden
                  className={`hidden text-sm transition-opacity sm:block ${active === i ? "opacity-100" : "opacity-0"}`}
                >
                  See photographers
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
      <div className="sticky top-24 hidden h-[min(70vh,640px)] lg:block">
        {img && (
          <Photo
            key={img.id}
            src={img.src}
            alt={img.alt}
            sizes="40vw"
            className="animate-develop h-full w-full"
          />
        )}
      </div>
    </div>
  );
}
