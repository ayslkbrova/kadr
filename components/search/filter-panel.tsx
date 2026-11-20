"use client";

import { Chip } from "@/components/ui/chip";
import { Select } from "@/components/ui/input";
import { CATEGORIES, DISTRICTS } from "@/lib/data/photographers";
import type { SearchFilters } from "@/lib/types";
import { cn } from "@/lib/utils";

export const BUDGETS = [150, 250, 400, 600];

export function FilterPanel({
  id,
  value,
  onChange,
  className,
}: {
  id?: string;
  value: SearchFilters;
  onChange: (f: SearchFilters) => void;
  className?: string;
}) {
  const toggle = <T,>(list: T[], item: T) =>
    list.includes(item) ? list.filter((x) => x !== item) : [...list, item];

  return (
    <div id={id} className={cn("space-y-7", className)}>
      <fieldset>
        <legend className="mb-3 text-sm font-medium">Type of shoot</legend>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <Chip
              key={c.slug}
              selected={value.categories.includes(c.slug)}
              onClick={() => onChange({ ...value, categories: toggle(value.categories, c.slug) })}
            >
              {c.label}
            </Chip>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="mb-1 text-sm font-medium">Area of Baku</legend>
        <p className="meta mb-3">Photographers who travel are always included.</p>
        <div className="flex flex-wrap gap-2">
          {DISTRICTS.map((d) => (
            <Chip
              key={d}
              selected={value.districts.includes(d)}
              onClick={() => onChange({ ...value, districts: toggle(value.districts, d) })}
            >
              {d}
            </Chip>
          ))}
        </div>
      </fieldset>
      <div className="max-w-xs space-y-2">
        <label htmlFor="budget" className="block text-sm font-medium">
          Starting price up to
        </label>
        <Select
          id="budget"
          value={value.maxBudget ?? ""}
          onChange={(e) => onChange({ ...value, maxBudget: e.target.value ? Number(e.target.value) : null })}
        >
          <option value="">Any budget</option>
          {BUDGETS.map((b) => (
            <option key={b} value={b}>
              {b} ₼
            </option>
          ))}
        </Select>
      </div>
    </div>
  );
}
