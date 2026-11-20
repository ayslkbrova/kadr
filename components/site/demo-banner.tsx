import { FlaskConical } from "lucide-react";

/** Always-visible statement that this build runs on sample data and no AI. */
export function DemoBanner() {
  return (
    <div className="bg-ink text-paper">
      <p className="container-wide flex items-center gap-2 py-2 text-xs">
        <FlaskConical aria-hidden className="size-3.5 shrink-0 text-safelight-soft" />
        <span>
          <strong className="font-semibold">Demo build.</strong> Photographers are sample profiles, photos are from
          Unsplash, and search uses a keyword matcher. AI search arrives in a later phase.
        </span>
      </p>
    </div>
  );
}
