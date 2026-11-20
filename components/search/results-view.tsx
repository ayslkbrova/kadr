"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { FlaskConical, SlidersHorizontal } from "lucide-react";
import { createDemoProvider } from "@/lib/search/demo-provider";
import type { Catalog } from "@/lib/data/catalog";
import { getBrowserSupabase } from "@/lib/supabase/client";
import { buildResultsUrl, filtersFromParams } from "@/lib/search/params";
import { loadReference } from "@/lib/store/reference";
import type { ReferenceAnalysis, SearchFilters, SearchResponse } from "@/lib/types";
import { FilterPanel } from "./filter-panel";
import { ReadingTags } from "./reading-tags";
import { ResultRow } from "./result-row";
import { Skeleton } from "@/components/ui/skeleton";
import { Select } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

type Sort = "match" | "price" | "response";
type State =
  | { status: "loading" }
  | { status: "ready"; data: SearchResponse }
  | { status: "error"; message: string; missingReference?: boolean };

export function ResultsView({ catalog }: { catalog: Catalog }) {
  const params = useSearchParams();
  const router = useRouter();
  const q = params.get("q") ?? "";
  const mode = params.get("mode") === "image" ? "image" : "text";
  const paramKey = params.toString();
  const filters = useMemo(() => filtersFromParams(new URLSearchParams(paramKey)), [paramKey]);

  const [state, setState] = useState<State>({ status: "loading" });
  const [reference, setReference] = useState<ReferenceAnalysis | null>(null);
  const [sort, setSort] = useState<Sort>("match");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const searchProvider = useMemo(
    () => createDemoProvider({ photographers: catalog.photographers, images: catalog.images }),
    [catalog],
  );

  useEffect(() => {
    let cancelled = false;
    setState({ status: "loading" });
    (async () => {
      try {
        let data: SearchResponse;
        if (mode === "image") {
          const ref = loadReference();
          if (!ref) {
            if (!cancelled)
              setState({
                status: "error",
                missingReference: true,
                message: "The reference photo is only kept in the tab where you added it. Add it again to search.",
              });
            return;
          }
          setReference(ref);
          data = await searchProvider.search({ mode: "image", reference: ref, filters });
        } else {
          data = await searchProvider.search({ mode: "text", text: q, filters });
        }
        if (!cancelled) setState({ status: "ready", data });
        // Anonymous, best-effort analytics for the admin's "most searched" list.
        if (catalog.source === "live" && (q || mode === "image")) {
          void getBrowserSupabase()
            ?.from("search_history")
            .insert({ mode, query_text: mode === "text" ? q.slice(0, 500) : null, filters, result_count: data.results.length })
            .then(() => undefined);
        }
      } catch (e) {
        if (!cancelled)
          setState({ status: "error", message: e instanceof Error ? e.message : "Search failed. Try again." });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [q, mode, filters, attempt, searchProvider, catalog.source]);

  const setFilters = (f: SearchFilters) =>
    router.replace(buildResultsUrl({ q, mode, filters: f }), { scroll: false });

  const hasQuery = mode === "image" || q.trim().length > 0;

  const sorted = useMemo(() => {
    if (state.status !== "ready") return [];
    const list = [...state.data.results];
    if (sort === "price") list.sort((a, b) => a.photographer.priceFrom - b.photographer.priceFrom);
    if (sort === "response") list.sort((a, b) => a.photographer.responseHours - b.photographer.responseHours);
    return list;
  }, [state, sort]);

  const activeFilters = filters.categories.length + filters.districts.length + (filters.maxBudget ? 1 : 0);

  return (
    <div className="container-wide py-12 sm:py-16">
      {/* ---------- What was asked ---------- */}
      <header className="grid gap-8 border-b border-rule pb-10 lg:grid-cols-12">
        <div className="lg:col-span-8">
          {mode === "image" && reference ? (
            <div className="flex items-end gap-5">
              {/* eslint-disable-next-line @next/next/no-img-element -- local data URL */}
              <img src={reference.previewUrl} alt="Your reference photo" className="h-36 w-28 shrink-0 object-cover" />
              <div>
                <p className="meta">Photographers whose work looks like</p>
                <h1 className="display-md mt-1">your reference photo</h1>
              </div>
            </div>
          ) : hasQuery ? (
            <>
              <p className="meta">Results for</p>
              <h1 className="display-md mt-2 max-w-[28ch]">&ldquo;{q}&rdquo;</h1>
            </>
          ) : (
            <h1 className="display-lg">Photographers in Baku</h1>
          )}
          {hasQuery && state.status === "ready" && (
            <div className="mt-5">
              <p className="mb-2 text-sm text-graphite">Kadr read</p>
              <ReadingTags attributes={state.data.reading.attributes} freeTerms={state.data.reading.freeTerms} />
            </div>
          )}
        </div>
        <div className="flex flex-col justify-end gap-3 lg:col-span-4 lg:items-end">
          <Link
            href={mode === "image" ? "/search?tab=image" : `/search${q ? `?q=${encodeURIComponent(q)}` : ""}`}
            className="text-sm underline underline-offset-4"
          >
            {hasQuery ? "Edit search" : "Search by look instead"}
          </Link>
        </div>
      </header>

      {state.status === "ready" && hasQuery && state.data.engine.isDemo && (
        <p className="mt-6 flex items-start gap-2 rounded-sm bg-paper-deep px-4 py-3 text-xs text-graphite">
          <FlaskConical className="mt-px size-3.5 shrink-0" aria-hidden />
          {state.data.engine.note}
        </p>
      )}

      <div className="mt-8 grid gap-10 lg:grid-cols-[17rem_minmax(0,1fr)]">
        {/* ---------- Filters ---------- */}
        <aside aria-label="Filters" className="lg:sticky lg:top-24 lg:self-start">
          <Button
            variant="outline"
            className="w-full lg:hidden"
            aria-expanded={filtersOpen}
            aria-controls="results-filters"
            onClick={() => setFiltersOpen((v) => !v)}
          >
            <SlidersHorizontal /> Filters {activeFilters > 0 && `(${activeFilters})`}
          </Button>
          <div className={`${filtersOpen ? "mt-6 block" : "hidden"} lg:block`}>
            <FilterPanel id="results-filters" value={filters} onChange={setFilters} />
            {activeFilters > 0 && (
              <button
                type="button"
                onClick={() => setFilters({ categories: [], districts: [], maxBudget: null })}
                className="mt-6 text-sm underline underline-offset-4"
              >
                Clear filters
              </button>
            )}
          </div>
        </aside>

        {/* ---------- Results ---------- */}
        <section aria-live="polite" aria-busy={state.status === "loading"}>
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4">
            <p className="text-sm text-graphite" role="status">
              {state.status === "ready" &&
                `${sorted.length} ${sorted.length === 1 ? "photographer" : "photographers"}`}
              {state.status === "loading" && "Searching portfolios"}
            </p>
            <label className="flex items-center gap-3 text-sm">
              <span className="text-graphite">Sort by</span>
              <Select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="h-10 w-48">
                {hasQuery && <option value="match">Best style match</option>}
                {!hasQuery && <option value="match">Featured</option>}
                <option value="price">Lowest starting price</option>
                <option value="response">Fastest reply</option>
              </Select>
            </label>
          </div>

          {state.status === "loading" && (
            <div className="space-y-10">
              {[0, 1].map((i) => (
                <div key={i} className="grid gap-6 border-t border-rule pt-10 lg:grid-cols-12">
                  <div className="space-y-3 lg:col-span-4">
                    <Skeleton className="h-9 w-3/4" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-2/3" />
                  </div>
                  <Skeleton className="aspect-[2/1] lg:col-span-8" />
                </div>
              ))}
            </div>
          )}

          {state.status === "error" && (
            <div className="border-t border-rule py-16">
              <h2 className="display-md">
                {state.missingReference ? "Add your reference photo again" : "Search didn't finish"}
              </h2>
              <p className="mt-3 max-w-md text-graphite">{state.message}</p>
              {state.missingReference ? (
                <Link
                  href="/search?tab=image"
                  className="mt-6 inline-flex h-11 items-center rounded-sm bg-ink px-5 text-sm text-paper"
                >
                  Add a reference photo
                </Link>
              ) : (
                <Button className="mt-6" onClick={() => setAttempt((n) => n + 1)}>
                  Try again
                </Button>
              )}
            </div>
          )}

          {state.status === "ready" && sorted.length === 0 && (
            <div className="border-t border-rule py-16">
              <h2 className="display-md">No photographer matches all of that yet.</h2>
              <p className="mt-3 max-w-md text-graphite">
                {activeFilters > 0
                  ? "Your filters may be too narrow. Clear them to see photographers with this look in other areas or price ranges."
                  : "Try describing the light, colour or mood in other words, or start from one of the looks below."}
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                {activeFilters > 0 && (
                  <Button onClick={() => setFilters({ categories: [], districts: [], maxBudget: null })}>
                    Clear filters
                  </Button>
                )}
                <Link href="/search" className="inline-flex h-11 items-center rounded-sm border border-ink px-5 text-sm">
                  Write a new search
                </Link>
              </div>
            </div>
          )}

          {state.status === "ready" &&
            sorted.map((r, i) => (
              <ResultRow key={r.photographer.id} result={r} rank={i + 1} showScore={hasQuery} />
            ))}
        </section>
      </div>
    </div>
  );
}
