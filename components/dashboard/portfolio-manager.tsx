"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Check, ImagePlus, LoaderCircle, Plus, Star, Trash2, X } from "lucide-react";
import { Photo } from "@/components/site/photo";
import { Button } from "@/components/ui/button";
import { Chip, Tag } from "@/components/ui/chip";
import { Field } from "@/components/ui/field";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { CATEGORIES } from "@/lib/data/photographers";
import { analyzeReference, ACCEPTED_IMAGE_TYPES, validateImageFile } from "@/lib/search/analyze-image";
import { DIMENSION_LABEL, VOCABULARY, labelFor } from "@/lib/search/vocabulary";
import { STYLE_DIMENSIONS, type CategorySlug, type StyleAttributes, type StyleDimension } from "@/lib/types";
import type { StudioImage, StudioProfile } from "@/lib/studio/types";
import { useStudio } from "./studio-context";
import { cn } from "@/lib/utils";

type Item = StudioImage & { uploading?: boolean; localPreview?: string };

const emptyAttrs = (): StyleAttributes => ({ lighting: [], palette: [], mood: [], composition: [], setting: [], subject: [] });

function suggestedDescription(a: Partial<StyleAttributes>) {
  const parts = STYLE_DIMENSIONS.flatMap((d) => (a[d] ?? []).map((t) => labelFor(d, t).toLowerCase()));
  return parts.length ? `A frame with ${parts.join(", ")}.` : "";
}

export function PortfolioManager() {
  const api = useStudio();
  const [items, setItems] = useState<Item[] | null>(null);
  const [profile, setProfile] = useState<StudioProfile | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "review" | "live">("all");
  const [uploadErrors, setUploadErrors] = useState<string[]>([]);
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    setLoadError(null);
    try {
      const [imgs, prof] = await Promise.all([api.listImages(), api.loadProfile()]);
      setItems(imgs);
      setProfile(prof);
    } catch (e) {
      setLoadError(e instanceof Error ? e.message : "Couldn't load your photos.");
    }
  }, [api]);

  useEffect(() => {
    void load();
  }, [load]);

  async function addFiles(files: FileList | null) {
    if (!files?.length) return;
    const errs: string[] = [];
    const list = Array.from(files);
    if (list.length > 12) errs.push("Up to 12 photos at a time. The rest were skipped.");
    const accepted = list.slice(0, 12).filter((f) => {
      const problem = validateImageFile(f);
      if (problem) errs.push(`${f.name}: ${problem}`);
      return !problem;
    });
    setUploadErrors(errs);

    for (const file of accepted) {
      const tempId = `uploading-${crypto.randomUUID()}`;
      const preview = URL.createObjectURL(file);
      const placeholder: Item = {
        id: tempId,
        src: preview,
        localPreview: preview,
        alt: file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").slice(0, 200),
        category: profile?.categories[0] ?? "portrait",
        description: "",
        attributes: emptyAttrs(),
        moderation: "pending",
        reviewed: false,
        uploading: true,
      };
      setItems((cur) => [placeholder, ...(cur ?? [])]);
      try {
        const reading = await analyzeReference(file);
        const attributes = { ...emptyAttrs(), ...reading.attributes } as StyleAttributes;
        const saved = await api.uploadImage(file, {
          alt: placeholder.alt,
          category: placeholder.category,
          description: suggestedDescription(reading.attributes),
          attributes,
        });
        setItems((cur) => (cur ?? []).map((i) => (i.id === tempId ? saved : i)));
        setSelected((s) => s ?? saved.id);
      } catch (e) {
        setItems((cur) => (cur ?? []).filter((i) => i.id !== tempId));
        setUploadErrors((cur) => [...cur, `${file.name}: ${e instanceof Error ? e.message : "upload failed."}`]);
      } finally {
        if (api.mode === "live") URL.revokeObjectURL(preview);
      }
    }
  }

  if (loadError) {
    return (
      <div className="px-5 py-10 sm:px-10">
        <h1 className="display-md">Portfolio</h1>
        <p role="alert" className="mt-4 max-w-md text-sm text-safelight">
          {loadError}
        </p>
        <Button className="mt-4" onClick={() => void load()}>
          Try again
        </Button>
      </div>
    );
  }

  if (!items) {
    return (
      <div className="px-5 py-10 sm:px-10">
        <Skeleton className="h-10 w-48" />
        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="aspect-square" />
          ))}
        </div>
      </div>
    );
  }

  if (api.mode === "live" && !profile) {
    return (
      <div className="px-5 py-10 sm:px-10">
        <h1 className="display-md">Portfolio</h1>
        <p className="mt-3 max-w-md text-graphite">Create your profile first: it's where your photos will appear.</p>
        <Link href="/dashboard?tab=profile" className="mt-6 inline-flex h-11 items-center rounded-sm bg-ink px-5 text-sm text-paper">
          Create your profile
        </Link>
      </div>
    );
  }

  const needsReview = items.filter((i) => !i.reviewed && !i.uploading).length;
  const live = items.filter((i) => i.moderation === "approved").length;
  const shown = items.filter((i) =>
    filter === "all" ? true : filter === "review" ? !i.reviewed : i.moderation === "approved",
  );
  const current = items.find((i) => i.id === selected) ?? null;

  return (
    <div className="px-5 py-10 sm:px-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="display-md">Portfolio</h1>
          <p className="mt-2 text-sm text-graphite">
            {items.length} photos, {needsReview} waiting for your review, {live} visible to clients.
            {api.mode === "live" && " New photos appear publicly after a Kadr admin approves them."}
          </p>
        </div>
        <Button onClick={() => fileRef.current?.click()}>
          <Plus /> Add photos
        </Button>
      </div>

      <input
        ref={fileRef}
        type="file"
        multiple
        accept={ACCEPTED_IMAGE_TYPES.join(",")}
        className="sr-only"
        aria-label="Add photos"
        onChange={(e) => {
          void addFiles(e.target.files);
          e.target.value = "";
        }}
      />

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          void addFiles(e.dataTransfer.files);
        }}
        className={cn(
          "mt-8 flex flex-col items-center gap-2 border border-dashed px-6 py-8 text-center transition-colors sm:flex-row sm:text-left",
          dragging ? "border-ink bg-white" : "border-graphite/50",
        )}
      >
        <ImagePlus className="size-6 shrink-0" aria-hidden />
        <p className="text-sm sm:flex-1">
          Drop photos here or{" "}
          <button type="button" className="underline underline-offset-4" onClick={() => fileRef.current?.click()}>
            choose files
          </button>
          . JPG, PNG or WebP, up to 10 MB each, 12 at a time. We resize them to 1600 px before uploading.
        </p>
        <p className="meta max-w-xs">
          Suggested tags come from colour and tone only. AI descriptions arrive in a later phase.
        </p>
      </div>
      {uploadErrors.length > 0 && (
        <ul role="alert" className="mt-3 space-y-1 text-sm text-safelight">
          {uploadErrors.map((e) => (
            <li key={e}>{e}</li>
          ))}
        </ul>
      )}

      <div className="mt-8 flex flex-wrap gap-2">
        {(
          [
            ["all", `All (${items.length})`],
            ["review", `Needs review (${needsReview})`],
            ["live", `Visible to clients (${live})`],
          ] as const
        ).map(([v, l]) => (
          <Chip key={v} selected={filter === v} onClick={() => setFilter(v)}>
            {l}
          </Chip>
        ))}
      </div>

      <div className="mt-6 grid gap-8 xl:grid-cols-[minmax(0,1fr)_26rem]">
        {shown.length === 0 ? (
          <p className="py-10 text-graphite">
            {filter === "review" ? "Everything is reviewed." : "No photos yet. Add your first ones above."}
          </p>
        ) : (
          <ul className="grid grid-cols-2 content-start gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {shown.map((i) => (
              <li key={i.id}>
                <button
                  type="button"
                  disabled={i.uploading}
                  onClick={() => setSelected(i.id)}
                  aria-pressed={selected === i.id}
                  className={cn(
                    "group relative block w-full outline-offset-2",
                    selected === i.id && "outline outline-2 outline-ink",
                  )}
                >
                  <Photo src={i.src} alt={i.alt} sizes="(max-width:640px) 50vw, 20vw" className="aspect-square" />
                  <span className="absolute left-2 top-2 flex flex-wrap gap-1">
                    {i.uploading && (
                      <Tag className="bg-paper/90">
                        <LoaderCircle className="size-3 animate-spin" /> Uploading
                      </Tag>
                    )}
                    {!i.uploading && !i.reviewed && <Tag detected>Review</Tag>}
                    {!i.uploading && i.moderation === "pending" && <Tag className="bg-paper/90">Awaiting approval</Tag>}
                    {i.id === profile?.coverImageId && (
                      <Tag className="bg-paper/90">
                        <Star className="size-3 fill-ink" /> Cover
                      </Tag>
                    )}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}

        <aside aria-label="Photo details" className="xl:sticky xl:top-6 xl:self-start">
          {current && !current.uploading ? (
            <MetadataEditor
              key={current.id}
              item={current}
              isCover={current.id === profile?.coverImageId}
              onSaved={(patch) => setItems((cur) => (cur ?? []).map((i) => (i.id === current.id ? { ...i, ...patch } : i)))}
              onCover={async () => {
                await api.setCover(current.id);
                setProfile((p) => (p ? { ...p, coverImageId: current.id } : p));
              }}
              onRemove={async () => {
                await api.deleteImage(current.id);
                setItems((cur) => (cur ?? []).filter((i) => i.id !== current.id));
                setSelected(null);
              }}
              onClose={() => setSelected(null)}
            />
          ) : (
            <div className="border border-rule p-6 text-sm text-graphite">
              Select a photo to edit its description and style tags.
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

function MetadataEditor({
  item,
  isCover,
  onSaved,
  onCover,
  onRemove,
  onClose,
}: {
  item: Item;
  isCover: boolean;
  onSaved: (patch: Partial<Item>) => void;
  onCover: () => Promise<void>;
  onRemove: () => Promise<void>;
  onClose: () => void;
}) {
  const api = useStudio();
  const [draft, setDraft] = useState(item);
  const [dim, setDim] = useState<StyleDimension>("mood");
  const [tag, setTag] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const addTag = () => {
    if (!tag || draft.attributes[dim].includes(tag)) return;
    setDraft((d) => ({ ...d, attributes: { ...d.attributes, [dim]: [...d.attributes[dim], tag] } }));
    setTag("");
  };
  const removeTag = (d: StyleDimension, t: string) =>
    setDraft((cur) => ({ ...cur, attributes: { ...cur.attributes, [d]: cur.attributes[d].filter((x) => x !== t) } }));

  const run = async (fn: () => Promise<void>, success: string) => {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await fn();
      setNotice(success);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong. Try again.");
    } finally {
      setBusy(false);
    }
  };

  const save = () => {
    if (draft.description.trim().length < 15) {
      setError("Write a description of at least 15 characters. Clients and search both use it.");
      return;
    }
    if (STYLE_DIMENSIONS.reduce((n, d) => n + draft.attributes[d].length, 0) < 2) {
      setError("Add at least two style tags so the photo can be found.");
      return;
    }
    const patch = { alt: draft.alt, category: draft.category, description: draft.description, attributes: draft.attributes };
    void run(async () => {
      await api.saveMetadata(item.id, patch);
      onSaved({ ...patch, reviewed: true });
    }, item.moderation === "approved" ? "Saved." : "Saved. The photo goes live once an admin approves it.");
  };

  return (
    <div className="border border-rule bg-white/50">
      <div className="relative">
        <Photo src={item.src} alt={item.alt} sizes="26rem" className="aspect-[4/3]" />
        <button
          type="button"
          onClick={onClose}
          aria-label="Close details"
          className="absolute right-2 top-2 grid size-9 place-items-center rounded-full bg-paper/90"
        >
          <X className="size-4" />
        </button>
      </div>
      <div className="space-y-5 p-5">
        {!item.reviewed && (
          <p className="rounded-sm bg-safelight-soft px-3 py-2 text-xs text-safelight">
            Suggested from colour and tone, not AI. Check the tags and write a description, then save.
          </p>
        )}
        <Field id="md-alt" label="Alt text" hint="Describes the photo for screen readers.">
          <Input value={draft.alt} maxLength={200} onChange={(e) => setDraft({ ...draft, alt: e.target.value })} />
        </Field>
        <Field id="md-desc" label="Description">
          <Textarea rows={3} maxLength={1000} value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} />
        </Field>
        <Field id="md-cat" label="Type of shoot">
          <Select value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value as CategorySlug })}>
            {CATEGORIES.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.label}
              </option>
            ))}
          </Select>
        </Field>

        <div>
          <p className="text-sm font-medium">Style tags</p>
          <dl className="mt-2 space-y-2">
            {STYLE_DIMENSIONS.map((d) => (
              <div key={d} className="grid grid-cols-[6.5rem_1fr] gap-2">
                <dt className="meta pt-1">{DIMENSION_LABEL[d]}</dt>
                <dd className="flex flex-wrap gap-1">
                  {draft.attributes[d].length === 0 && <span className="meta pt-1">None</span>}
                  {draft.attributes[d].map((t) => (
                    <Tag key={t}>
                      {labelFor(d, t)}
                      <button type="button" aria-label={`Remove ${labelFor(d, t)}`} onClick={() => removeTag(d, t)}>
                        <X className="size-3" />
                      </button>
                    </Tag>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
          <div className="mt-3 flex gap-2">
            <Select
              aria-label="Tag group"
              value={dim}
              onChange={(e) => {
                setDim(e.target.value as StyleDimension);
                setTag("");
              }}
              className="h-9 text-sm"
            >
              {STYLE_DIMENSIONS.map((d) => (
                <option key={d} value={d}>
                  {DIMENSION_LABEL[d]}
                </option>
              ))}
            </Select>
            <Select aria-label="Tag" value={tag} onChange={(e) => setTag(e.target.value)} className="h-9 text-sm">
              <option value="">Choose a tag</option>
              {Object.entries(VOCABULARY[dim])
                .filter(([k]) => !draft.attributes[dim].includes(k))
                .map(([k, l]) => (
                  <option key={k} value={k}>
                    {l}
                  </option>
                ))}
            </Select>
            <Button size="sm" variant="outline" onClick={addTag} disabled={!tag}>
              Add
            </Button>
          </div>
        </div>

        {error && (
          <p role="alert" className="text-sm text-safelight">
            {error}
          </p>
        )}
        {notice && !error && (
          <p role="status" className="flex items-center gap-2 text-sm">
            <Check className="size-4" /> {notice}
          </p>
        )}

        <div className="flex flex-wrap gap-2 border-t border-rule pt-5">
          <Button onClick={save} disabled={busy}>
            {item.reviewed ? "Save changes" : "Save and mark reviewed"}
          </Button>
          {!isCover && item.moderation === "approved" && (
            <Button variant="outline" disabled={busy} onClick={() => void run(onCover, "Set as your cover photo.")}>
              Set as cover
            </Button>
          )}
          {confirmDelete ? (
            <span className="flex items-center gap-2">
              <Button variant="danger" disabled={busy} onClick={() => void run(onRemove, "Deleted.")}>
                Delete photo
              </Button>
              <Button variant="ghost" onClick={() => setConfirmDelete(false)}>
                Keep
              </Button>
            </span>
          ) : (
            <Button variant="ghost" onClick={() => setConfirmDelete(true)} aria-label="Delete photo">
              <Trash2 />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
