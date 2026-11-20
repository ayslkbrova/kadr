import {
  STYLE_DIMENSIONS,
  type ImageMatch,
  type Photographer,
  type PhotographerResult,
  type PortfolioImage,
  type QueryReading,
  type SearchFilters,
  type SearchQuery,
  type SearchResponse,
  type StyleAttributes,
  type StyleDimension,
} from "@/lib/types";
import { DIMENSION_WEIGHT, SYNONYMS, labelFor } from "./vocabulary";
import type { SearchProvider } from "./provider";

/* ------------------------------------------------------------------ */
/* Query reading                                                       */
/* ------------------------------------------------------------------ */

const STOPWORDS = new Set(
  "a an and the in on at for with of to i we want need looking like some very really photo photos photoshoot shoot session photographer baku please our my me".split(
    " ",
  ),
);

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Turn free text into canonical style tags plus leftover keywords. */
export function readText(text: string): QueryReading {
  let rest = ` ${text.toLowerCase().replace(/[,.;:!?()"]/g, " ")} `;
  const attributes: Partial<StyleAttributes> = {};

  // Longest phrases first so "black and white" wins over "white".
  const sorted = [...SYNONYMS].sort((a, b) => b[0].length - a[0].length);
  for (const [phrase, dim, tag] of sorted) {
    const re = new RegExp(`(^|\\s)${escape(phrase)}(?=\\s)`, "g");
    if (re.test(rest)) {
      const list = (attributes[dim] ??= []);
      if (!list.includes(tag)) list.push(tag);
      rest = rest.replace(re, " ");
    }
  }

  const freeTerms = rest
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOPWORDS.has(w));

  return { attributes, freeTerms };
}

/* ------------------------------------------------------------------ */
/* Scoring                                                             */
/* ------------------------------------------------------------------ */

function scoreImage(image: PortfolioImage, reading: QueryReading): ImageMatch {
  let wanted = 0;
  let got = 0;
  const matched: Partial<StyleAttributes> = {};

  for (const dim of STYLE_DIMENSIONS) {
    const tags = reading.attributes[dim];
    if (!tags?.length) continue;
    const w = DIMENSION_WEIGHT[dim];
    for (const tag of tags) {
      wanted += w;
      if (image.attributes[dim].includes(tag)) {
        got += w;
        (matched[dim] ??= []).push(tag);
      }
    }
  }

  // Leftover words can still hit the written description, at low weight.
  const desc = image.description.toLowerCase();
  for (const term of reading.freeTerms) {
    wanted += 0.3;
    if (desc.includes(term)) got += 0.3;
  }

  return { image, score: wanted ? got / wanted : 0, matched };
}

function passesFilters(p: Photographer, f: SearchFilters) {
  if (p.status !== "active") return false;
  if (f.categories.length && !f.categories.some((c) => p.categories.includes(c))) return false;
  if (f.districts.length && !f.districts.includes(p.district) && !p.travels) return false;
  if (f.maxBudget != null && p.priceFrom > f.maxBudget) return false;
  return true;
}

function explain(
  matches: ImageMatch[],
  reading: QueryReading,
): { reasons: string[]; missing: string[] } {
  const counts = new Map<string, { dim: StyleDimension; tag: string; n: number }>();
  for (const m of matches) {
    for (const dim of STYLE_DIMENSIONS) {
      for (const tag of m.matched[dim] ?? []) {
        const key = `${dim}:${tag}`;
        const entry = counts.get(key) ?? { dim, tag, n: 0 };
        entry.n += 1;
        counts.set(key, entry);
      }
    }
  }
  const ranked = [...counts.values()].sort(
    (a, b) => b.n * DIMENSION_WEIGHT[b.dim] - a.n * DIMENSION_WEIGHT[a.dim],
  );
  const reasons = ranked.slice(0, 4).map(
    ({ dim, tag, n }) =>
      `${labelFor(dim, tag)} in ${n} of ${matches.length} matching frames`,
  );
  const missing: string[] = [];
  for (const dim of STYLE_DIMENSIONS) {
    for (const tag of reading.attributes[dim] ?? []) {
      if (!counts.has(`${dim}:${tag}`)) missing.push(labelFor(dim, tag));
    }
  }
  return { reasons, missing };
}

/* ------------------------------------------------------------------ */
/* Provider                                                            */
/* ------------------------------------------------------------------ */

export function createDemoProvider(data: {
  photographers: Photographer[];
  images: PortfolioImage[];
}): SearchProvider {
  return {
    id: "demo-keyword",
    async search(query: SearchQuery): Promise<SearchResponse> {
      const reading: QueryReading =
        query.mode === "text"
          ? readText(query.text)
          : { attributes: query.reference.attributes, freeTerms: [] };

      const hasQuery =
        Object.values(reading.attributes).some((v) => v?.length) ||
        reading.freeTerms.length > 0;

      const results: PhotographerResult[] = [];
      for (const photographer of data.photographers) {
        if (!passesFilters(photographer, query.filters)) continue;
        const own = data.images.filter((i) => i.photographerId === photographer.id);
        const scored = own
          .map((img) => scoreImage(img, reading))
          .sort((a, b) => b.score - a.score);

        const top = hasQuery ? scored.filter((m) => m.score > 0).slice(0, 4) : scored.slice(0, 4);
        if (hasQuery && top.length === 0) continue;

        // Photographer score: mean of their best three frames.
        const best = top.slice(0, 3);
        const score = hasQuery
          ? best.reduce((s, m) => s + m.score, 0) / Math.max(best.length, 3)
          : 0;
        // Drop weak, incidental matches so results stay meaningful.
        if (hasQuery && score < 0.15) continue;
        const { reasons, missing } = hasQuery
          ? explain(top, reading)
          : { reasons: [], missing: [] };

        results.push({ photographer, score, matches: top, reasons, missing });
      }

      results.sort((a, b) => b.score - a.score);

      return {
        reading,
        results,
        engine: {
          id: "demo-keyword",
          label: "Demo matcher",
          isDemo: true,
          note:
            query.mode === "image"
              ? "Demo mode: your reference was read for colour and tone in your browser, then matched to hand-written tags. No AI model is connected yet."
              : "Demo mode: your words were matched against hand-written style tags. No AI model is connected yet.",
        },
      };
    },
  };
}
