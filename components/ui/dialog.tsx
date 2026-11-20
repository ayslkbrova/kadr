"use client";

import * as React from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

/** Modal built on the native <dialog> element: focus trap, Esc and backdrop for free. */
export function Dialog({
  open,
  onClose,
  label,
  className,
  children,
  tone = "light",
}: {
  open: boolean;
  onClose: () => void;
  label: string;
  className?: string;
  children: React.ReactNode;
  tone?: "light" | "dark";
}) {
  const ref = React.useRef<HTMLDialogElement>(null);
  React.useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      aria-label={label}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
      className={cn(
        "m-auto max-h-[92vh] max-w-[min(1200px,94vw)] overflow-visible p-0 backdrop:bg-ink/85",
        tone === "dark" ? "bg-transparent text-paper" : "rounded-sm bg-paper text-ink",
        className,
      )}
    >
      {open && children}
      <button
        type="button"
        onClick={onClose}
        aria-label="Close"
        className={cn(
          "absolute -top-12 right-0 grid size-10 place-items-center rounded-full",
          tone === "dark" ? "text-paper hover:bg-white/10" : "bg-paper text-ink",
        )}
      >
        <X className="size-5" />
      </button>
    </dialog>
  );
}
