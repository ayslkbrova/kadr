"use client";

import Link from "next/link";
import { useState } from "react";
import { Flag } from "lucide-react";
import { getBrowserSupabase } from "@/lib/supabase/client";
import { useViewer } from "@/lib/supabase/use-viewer";
import { cn } from "@/lib/utils";

/** Lets a signed-in visitor flag a profile or photo for the admin team. */
export function ReportButton({
  targetType,
  targetId,
  label,
  tone = "light",
  className,
}: {
  targetType: "image" | "profile";
  targetId: string;
  label: string;
  tone?: "light" | "dark";
  className?: string;
}) {
  const viewer = useViewer();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const muted = tone === "dark" ? "text-paper/60 hover:text-paper" : "text-graphite hover:text-ink";

  if (state === "sent") {
    return <p className={cn("text-xs", muted, className)}>Thanks. The Kadr team will review this report.</p>;
  }

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className={cn("inline-flex items-center gap-1.5 text-xs", muted, className)}>
        <Flag className="size-3.5" aria-hidden /> {label}
      </button>
    );
  }

  if (viewer.status !== "signed-in") {
    return (
      <p className={cn("text-xs", muted, className)}>
        <Link href="/auth" className="underline underline-offset-2">
          Sign in
        </Link>{" "}
        to report content.
      </p>
    );
  }

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (reason.trim().length < 5) return;
    setState("sending");
    const { error } = await getBrowserSupabase()!.from("reports").insert({
      reporter_id: viewer.id,
      target_type: targetType,
      target_id: targetId,
      reason: reason.trim().slice(0, 1000),
    });
    setState(error ? "error" : "sent");
  };

  return (
    <form onSubmit={send} className={cn("w-full max-w-sm space-y-2", className)}>
      <label htmlFor={`report-${targetId}`} className={cn("block text-xs", tone === "dark" ? "text-paper/80" : "text-ink")}>
        What's wrong?
      </label>
      <textarea
        id={`report-${targetId}`}
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        rows={3}
        maxLength={1000}
        className={cn(
          "w-full rounded-sm border px-3 py-2 text-sm",
          tone === "dark" ? "border-white/20 bg-white/5 text-paper" : "border-rule bg-white",
        )}
        placeholder="For example: I'm in this photo and didn't agree to it being online."
      />
      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={reason.trim().length < 5 || state === "sending"}
          className={cn(
            "h-9 rounded-sm px-3 text-xs disabled:opacity-40",
            tone === "dark" ? "bg-paper text-ink" : "bg-ink text-paper",
          )}
        >
          {state === "sending" ? "Sending" : "Send report"}
        </button>
        <button type="button" onClick={() => setOpen(false)} className={cn("text-xs", muted)}>
          Cancel
        </button>
        {state === "error" && <span className="text-xs text-safelight">Not sent. Try again.</span>}
      </div>
    </form>
  );
}
