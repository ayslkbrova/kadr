"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { ChevronDown } from "lucide-react";
import { Tabs, TabPanel } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { ReadingTags } from "./reading-tags";
import { ReferenceDropzone } from "./reference-dropzone";
import { FilterPanel } from "./filter-panel";
import { readText } from "@/lib/search";
import { buildResultsUrl } from "@/lib/search/params";
import { saveReference } from "@/lib/store/reference";
import type { ReferenceAnalysis, SearchFilters } from "@/lib/types";

type Mode = "text" | "image";

const PROMPTS = [
  "Cinematic outdoor couple shoot, warm colours, natural light, editorial feel",
  "Moody black and white portraits with hard light",
  "Light and airy family photos at home",
  "Minimal fashion lookbook in a studio, muted colours",
];

export function SearchStudio() {
  const router = useRouter();
  const params = useSearchParams();
  const [mode, setMode] = useState<Mode>(params.get("tab") === "image" ? "image" : "text");
  const [text, setText] = useState(params.get("q") ?? "");
  const [reference, setReference] = useState<ReferenceAnalysis | null>(null);
  const [filters, setFilters] = useState<SearchFilters>({ categories: [], districts: [], maxBudget: null });
  const [showFilters, setShowFilters] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reading = useMemo(() => readText(text), [text]);
  const activeFilters = filters.categories.length + filters.districts.length + (filters.maxBudget ? 1 : 0);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (mode === "text") {
      if (text.trim().length < 3) {
        setError("Describe the look in a few words first.");
        return;
      }
      router.push(buildResultsUrl({ q: text.trim(), filters }));
    } else {
      if (!reference) {
        setError("Add a reference photo first.");
        return;
      }
      if (!saveReference(reference)) {
        setError("Your browser blocked temporary storage, so the photo can't be carried to the results page.");
        return;
      }
      router.push(buildResultsUrl({ mode: "image", filters }));
    }
  }

  return (
    <form onSubmit={submit} noValidate className="container-wide max-w-5xl py-14 sm:py-20">
      <h1 className="display-lg max-w-[18ch]">What should the photos look like?</h1>

      <Tabs
        className="mt-10"
        label="Search method"
        value={mode}
        onChange={(v) => {
          setMode(v);
          setError(null);
        }}
        tabs={[
          { value: "text", label: "Describe it" },
          { value: "image", label: "Use a reference photo" },
        ]}
      />

      {mode === "text" ? (
        <TabPanel value="text" className="pt-8">
          <label htmlFor="look" className="sr-only">
            Describe the look
          </label>
          <textarea
            id="look"
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setError(null);
            }}
            rows={3}
            aria-invalid={!!error || undefined}
            aria-describedby="look-reading"
            placeholder="A cinematic outdoor couple shoot in Baku, warm colours, natural light and an editorial atmosphere"
            className="w-full resize-none border-b border-ink bg-transparent pb-4 font-display text-2xl leading-snug placeholder:text-graphite/50 focus:outline-none sm:text-[2rem]"
          />
          <div id="look-reading" className="mt-5" aria-live="polite">
            <p className="mb-2 text-sm text-graphite">Kadr reads</p>
            <ReadingTags attributes={reading.attributes} freeTerms={reading.freeTerms} />
          </div>

          <div className="mt-10">
            <p className="mb-3 text-sm text-graphite">Or start from one of these</p>
            <ul className="flex flex-col gap-2">
              {PROMPTS.map((p) => (
                <li key={p}>
                  <button
                    type="button"
                    onClick={() => setText(p)}
                    className="text-left text-sm underline decoration-rule underline-offset-4 hover:decoration-ink"
                  >
                    {p}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </TabPanel>
      ) : (
        <TabPanel value="image" className="pt-8">
          <ReferenceDropzone
            onChange={(r) => {
              setReference(r);
              setError(null);
            }}
          />
        </TabPanel>
      )}

      <div className="mt-12 border-t border-rule pt-6">
        <button
          type="button"
          onClick={() => setShowFilters((v) => !v)}
          aria-expanded={showFilters}
          aria-controls="search-filters"
          className="flex items-center gap-2 text-sm font-medium"
        >
          Narrow by type, area and budget {activeFilters > 0 && `(${activeFilters})`}
          <ChevronDown className={`size-4 transition-transform ${showFilters ? "rotate-180" : ""}`} />
        </button>
        {showFilters && <FilterPanel id="search-filters" value={filters} onChange={setFilters} className="mt-6" />}
      </div>

      <div className="mt-10 flex flex-wrap items-center gap-4">
        <Button type="submit" size="lg">
          Find photographers
        </Button>
        {error && (
          <p role="alert" className="text-sm text-safelight">
            {error}
          </p>
        )}
      </div>
    </form>
  );
}
