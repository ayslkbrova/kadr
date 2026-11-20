import type { CategorySlug, District, SearchFilters } from "@/lib/types";

/** Filters live in the URL so results are shareable and survive refresh. */
export function filtersFromParams(params: URLSearchParams): SearchFilters {
  const list = (k: string) => params.get(k)?.split(",").filter(Boolean) ?? [];
  const budget = Number(params.get("budget"));
  return {
    categories: list("cat") as CategorySlug[],
    districts: list("area") as District[],
    maxBudget: Number.isFinite(budget) && budget > 0 ? budget : null,
  };
}

export function buildResultsUrl(opts: {
  q?: string;
  mode?: "text" | "image";
  filters?: Partial<SearchFilters>;
}) {
  const p = new URLSearchParams();
  if (opts.mode === "image") p.set("mode", "image");
  if (opts.q) p.set("q", opts.q);
  const f = opts.filters;
  if (f?.categories?.length) p.set("cat", f.categories.join(","));
  if (f?.districts?.length) p.set("area", f.districts.join(","));
  if (f?.maxBudget) p.set("budget", String(f.maxBudget));
  const qs = p.toString();
  return `/search/results${qs ? `?${qs}` : ""}`;
}
