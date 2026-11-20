import Link from "next/link";
import { cn } from "@/lib/utils";

/** Wordmark: the name set in Bodoni inside a viewfinder's corner marks. */
export function Logo({ className, inverse }: { className?: string; inverse?: boolean }) {
  return (
    <Link
      href="/"
      aria-label="Kadr, home"
      className={cn(
        "crop-marks inline-block px-1.5 font-display text-[1.65rem] leading-none tracking-tight",
        inverse ? "text-paper" : "text-ink",
        className,
      )}
    >
      Kadr
    </Link>
  );
}
