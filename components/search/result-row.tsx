import Link from "next/link";
import { Check, Clock, MapPin } from "lucide-react";
import { Photo } from "@/components/site/photo";
import { FavoriteButton } from "./favorite-button";
import { categoryLabel } from "@/lib/data/photographers";
import { labelFor } from "@/lib/search/vocabulary";
import { STYLE_DIMENSIONS, type PhotographerResult } from "@/lib/types";
import { formatAZN } from "@/lib/utils";

export function ResultRow({ result, rank, showScore }: { result: PhotographerResult; rank: number; showScore: boolean }) {
  const { photographer: p, matches, score, reasons, missing } = result;
  const pct = Math.round(score * 100);
  const href = `/photographers/${p.slug}`;

  return (
    <article aria-labelledby={`r-${p.id}`} className="grid gap-6 border-t border-rule py-10 lg:grid-cols-12 lg:gap-10">
      <div className="lg:col-span-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="meta">{showScore ? `Match ${rank}` : categoryLabel(p.categories[0])}</p>
            <h2 id={`r-${p.id}`} className="mt-1 font-display text-[2rem] italic leading-tight">
              <Link href={href} className="hover:underline hover:decoration-1 hover:underline-offset-4">
                {p.name}
              </Link>
            </h2>
          </div>
          <FavoriteButton photographerId={p.id} name={p.name} className="-mr-2" />
        </div>
        <p className="mt-2 text-sm text-graphite">{p.tagline}</p>

        <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-graphite">
          <li className="flex items-center gap-1">
            <MapPin className="size-3.5" aria-hidden /> {p.district}
            {p.travels && ", travels"}
          </li>
          <li>
            from <span className="text-ink">{formatAZN(p.priceFrom)}</span> per {p.priceUnit}
          </li>
          <li className="flex items-center gap-1">
            <Clock className="size-3.5" aria-hidden /> replies in ~{p.responseHours} h
          </li>
        </ul>

        {showScore && (
          <div className="mt-6">
            <div className="flex items-baseline justify-between text-sm">
              <span>Style match</span>
              <span className="tabular-nums">{pct}%</span>
            </div>
            <div className="mt-1.5 h-1 bg-rule" role="presentation">
              <div className="h-1 bg-safelight" style={{ width: `${Math.max(pct, 3)}%` }} />
            </div>
            {reasons.length > 0 && (
              <>
                <p className="mt-5 text-sm font-medium">Why this match</p>
                <ul className="mt-2 space-y-1.5">
                  {reasons.map((r) => (
                    <li key={r} className="flex gap-2 text-sm">
                      <Check className="mt-0.5 size-4 shrink-0 text-safelight" aria-hidden />
                      {r}
                    </li>
                  ))}
                </ul>
              </>
            )}
            {missing.length > 0 && (
              <p className="meta mt-3">Not seen in this portfolio: {missing.join(", ")}</p>
            )}
          </div>
        )}

        <Link
          href={href}
          className="mt-6 inline-flex h-10 items-center rounded-sm border border-ink px-4 text-sm transition-colors hover:bg-ink hover:text-paper"
        >
          View portfolio
        </Link>
      </div>

      <ul className="grid grid-cols-2 content-start gap-3 sm:grid-cols-3 lg:col-span-8">
        {matches.slice(0, 3).map((m, i) => {
          const tags = STYLE_DIMENSIONS.flatMap((d) => (m.matched[d] ?? []).map((t) => labelFor(d, t)));
          return (
            <li key={m.image.id} className={i === 0 ? "col-span-2 sm:row-span-2" : ""}>
              <Link href={`${href}#${m.image.id}`} className="group block">
                <Photo
                  src={m.image.src}
                  alt={m.image.alt}
                  sizes={i === 0 ? "(max-width:1024px) 100vw, 33vw" : "(max-width:1024px) 50vw, 16vw"}
                  className={i === 0 ? "aspect-[4/5]" : "aspect-square"}
                  imgClassName="transition-transform duration-500 group-hover:scale-[1.03]"
                />
                {showScore && (
                  <p className="mt-2 text-xs leading-snug text-graphite">
                    <span className="tabular-nums text-ink">{Math.round(m.score * 100)}%</span>
                    {tags.length > 0 && <> {tags.slice(0, i === 0 ? 4 : 2).join(", ")}</>}
                  </p>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </article>
  );
}
