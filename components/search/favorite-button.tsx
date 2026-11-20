"use client";

import { Heart } from "lucide-react";
import { useFavorites } from "@/lib/store/favorites";
import { cn } from "@/lib/utils";

export function FavoriteButton({
  photographerId,
  name,
  variant = "icon",
  className,
}: {
  photographerId: string;
  name: string;
  variant?: "icon" | "full";
  className?: string;
}) {
  const { has, toggle } = useFavorites();
  const saved = has(photographerId);
  return (
    <button
      type="button"
      onClick={() => toggle(photographerId)}
      aria-pressed={saved}
      aria-label={variant === "icon" ? (saved ? `Remove ${name} from saved` : `Save ${name}`) : undefined}
      className={cn(
        "inline-flex items-center justify-center gap-2 transition-colors",
        variant === "icon"
          ? "size-11 rounded-full hover:bg-ink/5"
          : "h-11 rounded-sm border border-ink px-4 text-sm hover:bg-ink hover:text-paper",
        className,
      )}
    >
      <Heart className={cn("size-[18px]", saved && "fill-safelight text-safelight")} />
      {variant === "full" && <span>{saved ? "Saved" : "Save"}</span>}
    </button>
  );
}
