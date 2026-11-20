"use client";

import { useRef, useState } from "react";
import { ImagePlus, LoaderCircle, RotateCcw } from "lucide-react";
import { analyzeReference, ACCEPTED_IMAGE_TYPES, validateImageFile } from "@/lib/search/analyze-image";
import type { ReferenceAnalysis } from "@/lib/types";
import { ReadingTags } from "./reading-tags";
import { cn } from "@/lib/utils";

type State =
  | { status: "empty" }
  | { status: "reading"; name: string }
  | { status: "ready"; ref: ReferenceAnalysis; name: string }
  | { status: "error"; message: string };

export function ReferenceDropzone({
  onChange,
}: {
  onChange: (ref: ReferenceAnalysis | null) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [state, setState] = useState<State>({ status: "empty" });
  const [dragging, setDragging] = useState(false);

  async function handle(file: File | undefined) {
    if (!file) return;
    const problem = validateImageFile(file);
    if (problem) {
      setState({ status: "error", message: problem });
      onChange(null);
      return;
    }
    setState({ status: "reading", name: file.name });
    try {
      const ref = await analyzeReference(file);
      setState({ status: "ready", ref, name: file.name });
      onChange(ref);
    } catch (e) {
      setState({ status: "error", message: e instanceof Error ? e.message : "This image couldn't be read." });
      onChange(null);
    }
  }

  const reset = () => {
    setState({ status: "empty" });
    onChange(null);
    if (input.current) input.current.value = "";
  };

  const fileInput = (
    <input
      ref={input}
      type="file"
      accept={ACCEPTED_IMAGE_TYPES.join(",")}
      className="sr-only"
      id="reference-file"
      onChange={(e) => handle(e.target.files?.[0])}
    />
  );

  if (state.status === "ready") {
    const { ref } = state;
    return (
      <div className="grid gap-6 sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)]">
        {/* eslint-disable-next-line @next/next/no-img-element -- local data URL preview */}
        <img src={ref.previewUrl} alt="Your reference photo" className="aspect-[4/5] w-full bg-paper-deep object-cover" />
        <div className="space-y-6">
          <div>
            <p className="text-sm font-medium">Colours in your photo</p>
            <div className="mt-2 flex h-10 overflow-hidden rounded-sm">
              {ref.swatches.map((c) => (
                <span key={c} className="flex-1" style={{ background: c }} title={c} />
              ))}
            </div>
          </div>
          <dl className="grid grid-cols-3 gap-3 text-sm">
            {[
              ["Brightness", ref.luminance],
              ["Contrast", ref.contrast],
              ["Saturation", ref.saturation],
            ].map(([k, v]) => (
              <div key={k as string}>
                <dt className="meta">{k}</dt>
                <dd className="mt-1 tabular-nums">{Math.round((v as number) * 100)}%</dd>
                <div className="mt-1.5 h-1 bg-rule">
                  <div className="h-1 bg-ink" style={{ width: `${Math.round((v as number) * 100)}%` }} />
                </div>
              </div>
            ))}
          </dl>
          <div>
            <p className="text-sm font-medium">Kadr will search for</p>
            <ReadingTags attributes={ref.attributes} className="mt-2" />
          </div>
          <p className="meta">
            Demo mode reads colour and tone only, right here in your browser. Your photo isn&apos;t uploaded
            anywhere. AI image matching, which also reads composition and atmosphere, comes in a later phase.
          </p>
          <button type="button" onClick={reset} className="inline-flex items-center gap-2 text-sm underline underline-offset-4">
            <RotateCcw className="size-3.5" /> Use a different photo
          </button>
        </div>
        {fileInput}
      </div>
    );
  }

  return (
    <div>
      <label
        htmlFor="reference-file"
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handle(e.dataTransfer.files?.[0]);
        }}
        className={cn(
          "flex min-h-72 cursor-pointer flex-col items-center justify-center gap-3 border border-dashed px-6 py-12 text-center transition-colors",
          dragging ? "border-ink bg-white" : "border-graphite/50 hover:border-ink hover:bg-white/50",
        )}
      >
        {state.status === "reading" ? (
          <>
            <LoaderCircle className="size-6 animate-spin" aria-hidden />
            <span className="text-sm" role="status">
              Reading colour and tone in {state.name}
            </span>
          </>
        ) : (
          <>
            <ImagePlus className="size-7" aria-hidden />
            <span className="font-display text-2xl">Drop a reference photo here</span>
            <span className="meta max-w-sm">
              A screenshot from Pinterest or Instagram works. JPG, PNG or WebP, up to 10 MB.
            </span>
            <span className="mt-2 inline-flex h-10 items-center rounded-sm border border-ink px-4 text-sm">
              Choose a file
            </span>
          </>
        )}
      </label>
      {fileInput}
      {state.status === "error" && (
        <p role="alert" className="mt-3 text-sm text-safelight">
          {state.message}
        </p>
      )}
    </div>
  );
}
