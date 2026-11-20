"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import { ImagePlus, Search } from "lucide-react";
import { buildResultsUrl } from "@/lib/search/params";
import { cn } from "@/lib/utils";

/** Single-line search used in the landing hero. */
export function QuickSearch({ className }: { className?: string }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [error, setError] = useState(false);

  return (
    <form
      role="search"
      className={cn("w-full", className)}
      onSubmit={(e) => {
        e.preventDefault();
        if (!q.trim()) {
          setError(true);
          return;
        }
        router.push(buildResultsUrl({ q: q.trim() }));
      }}
    >
      <label htmlFor="hero-search" className="sr-only">
        Describe the photos you want
      </label>
      <div className="flex flex-col gap-2 rounded-sm bg-paper p-2 shadow-[0_20px_60px_-20px_rgba(0,0,0,0.5)] sm:flex-row sm:items-center">
        <div className="flex flex-1 items-center gap-3 px-3">
          <Search aria-hidden className="size-5 shrink-0 text-graphite" />
          <input
            id="hero-search"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setError(false);
            }}
            aria-invalid={error || undefined}
            aria-describedby={error ? "hero-search-error" : undefined}
            placeholder="Warm, cinematic couple shoot on the Boulevard at sunset"
            className="h-12 w-full bg-transparent text-base text-ink placeholder:text-graphite/80 focus:outline-none"
          />
        </div>
        <div className="flex gap-2">
          <Link
            href="/search?tab=image"
            className="inline-flex h-12 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-sm px-3 text-sm text-ink hover:bg-ink/5 sm:flex-none"
          >
            <ImagePlus className="size-4" />
            <span>Use a photo</span>
          </Link>
          <button type="submit" className="h-12 flex-1 whitespace-nowrap rounded-sm bg-ink px-4 text-sm font-medium text-paper hover:bg-ink/85 sm:flex-none sm:px-6">
            Find photographers
          </button>
        </div>
      </div>
      {error && (
        <p id="hero-search-error" className="mt-2 text-sm text-paper">
          Describe the look first, for example the light, the colours or the mood.
        </p>
      )}
    </form>
  );
}
