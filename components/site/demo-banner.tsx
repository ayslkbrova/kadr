import { FlaskConical } from "lucide-react";
import { isSupabaseConfigured } from "@/lib/supabase/config";

/** Always-visible, honest statement of what is and isn't real yet. */
export function DemoBanner() {
  return (
    <div className="bg-ink text-paper">
      <p className="container-wide flex items-center gap-2 py-2 text-xs">
        <FlaskConical aria-hidden className="size-3.5 shrink-0 text-safelight-soft" />
        <span>
          {isSupabaseConfigured ? (
            <>
              <strong className="font-semibold">Early version.</strong> Search matches style tags with a keyword
              matcher; AI search arrives later. Sample profiles are shown until the first photographers are approved.
            </>
          ) : (
            <>
              <strong className="font-semibold">Demo build.</strong> Photographers are sample profiles, photos are from
              Unsplash, and search uses a keyword matcher. AI search arrives in a later phase.
            </>
          )}
        </span>
      </p>
    </div>
  );
}
