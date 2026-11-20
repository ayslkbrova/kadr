import * as React from "react";
import { cn } from "@/lib/utils";

/** Toggleable filter chip. Selected state uses ink, not colour, to stay quiet. */
export function Chip({
  selected,
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { selected?: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={cn(
        "inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-xs transition-colors [&_svg]:size-3.5",
        selected
          ? "border-ink bg-ink text-paper"
          : "border-rule text-ink hover:border-ink",
        className,
      )}
      {...props}
    />
  );
}

/** Read-only style tag; `detected` marks tags the system read from a query or image. */
export function Tag({
  detected,
  className,
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & { detected?: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs leading-none",
        detected ? "bg-safelight-soft text-safelight" : "bg-paper-deep text-ink",
        className,
      )}
      {...props}
    />
  );
}
