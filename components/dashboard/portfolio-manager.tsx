"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ImagePlus, LoaderCircle, Plus, Star, Trash2, X } from "lucide-react";
import { Photo } from "@/components/site/photo";
import { Button } from "@/components/ui/button";
import { Chip, Tag } from "@/components/ui/chip";
import { Field } from "@/components/ui/field";
import { Input, Select, Textarea } from "@/components/ui/input";
import { PHOTOGRAPHERS, CATEGORIES } from "@/lib/data/photographers";
import { imagesFor } from "@/lib/data/portfolio";
import { analyzeReference, ACCEPTED_IMAGE_TYPES, validateImageFile } from "@/lib/search/analyze-image";
import { DIMENSION_LABEL, VOCABULARY, labelFor } from "@/lib/search/vocabulary";
import { STYLE_DIMENSIONS, type CategorySlug, type StyleAttributes, type StyleDimension } from "@/lib/types";
import { cn } from "@/lib/utils";

type Status = "reading" | "suggested" | "approved";

interface Item {
  id: string;
  src: string;
  alt: string;
  category: CategorySlug;
  description: string;
  attributes: StyleAttributes;
  status: Status;
  objectUrl?: string;
}

const ME = PHOTOGRAPHERS[0];
const emptyAttrs = (): StyleAttributes => ({ lighting: [], palette: [], mood: [], composition: [], setting: [], subject: [] });

function demoDescription(a: Partial<StyleAttributes>) {
  const parts = STYLE_DIMENSIONS.flatMap((d) => (a[d] ?? []).map((t) => labelFor(d, t).toLowerCase()));
  return parts.length ? `A frame with ${parts.join(", ")}.` : "";
}

export function PortfolioManager() {
  const [items, setItems] = useState<Item[]>(() =>
    imagesFor(ME.id).map((i) => ({
      id: i.id,
      src: i.src,
      alt: i.alt,
      category: i.category,
      description: i.description,
      attributes: i.attributes,
      status: "approved",
    })),
  );
  const [selected, setSelected] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "suggested" | "approved">("all");
  const [cover, setCover] = useState(ME.coverImageId);
  const [uploadErrors, setUploadErrors] = useState<string[]>([]);
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const urls = useRef<string[]>([]);

  useEffect(() => () => urls.current.forEach((u) => URL.revokeObjectURL(u)), []);

  async function addFiles(files: FileList | null) {
    if (!files?.length) return;
    const errs: string[] = [];
    const accepted: { file: File; item: Item }[] = [];
    for (const file of Array.from(files).slice(0, 12)) {
      const problem = validateImageFile(file);
      if (problem) {
        errs.push(`${file.name}: ${problem}`);
        continue;
      }
      const url = URL.createObjectURL(file);
      urls.current.push(url);
      accepted.push({
        file,
        item: {
          id: `new-${crypto.randomUUID()}`,
          src: url,
          objectUrl: url,
          alt: file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "),
          category: ME.categories[0],
          description: "",
          attributes: emptyAttrs(),
          status: "reading",
        },
      });
    }
    if (files.length > 12) errs.push("Up to 12 photos at a time. The rest were skipped.");
    setUploadErrors(errs);
    if (!accepted.length) return;
    setItems((cur) => [...accepted.map((a) => a.item), ...cur]);
    setSelected(accepted[0].item.id);

    for (const { file, item } of accepted) {
      try {
        const ref = await analyzeReference(file);
        const attributes = { ...emptyAttrs(), ...ref.attributes } as StyleAttributes;
        setItems((cur) =>
          cur.map((i) =>
            i.id === item.id ? { ...i, attributes, description: demoDescription(ref.attributes), status: "suggested" } : i,
          ),
        );
      } catch {
        setItems((cur) => cur.map((i) => (i.id === item.id ? { ...i, status: "suggested" } : i)));
      }
    }
  }

  const update = (id: string, patch: Partial<Item>) =>
    setItems((cur) => cur.map((i) => (i.id === id ? { ...i, ...patch } : i)));

  const remove = (id: string) => {
    const it = items.find((i) => i.id === id);
    if (it?.objectUrl) URL.revokeObjectURL(it.objectUrl);
    setItems((cur) => cur.filter((i) => i.id !== id));
    setSelected(null);
  };

  const shown = items.filter((i) => filter === "all" || (filter === "suggested" ? i.status !== "approved" : i.status === "approved"));
  const pending = items.filter((i) => i.status !== "approved").length;
  const current = items.find((i) => i.id === selected) ?? null;

  return (
    <div className="px-5 py-10 sm:px-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="display-md">Portfolio</h1>
          <p className="mt-2 text-sm text-graphite">
            {items.length} photos, {pending} waiting for your review. Only approved photos appear in search.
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
          addFiles(e.target.files);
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
          addFiles(e.dataTransfer.files);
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
          . JPG, PNG or WebP, up to 10 MB each, 12 at a time.
        </p>
        <p className="meta max-w-xs">
          Demo: suggestions come from colour and tone only. Gemini descriptions arrive in a later phase.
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
            ["suggested", `Needs review (${pending})`],
            ["approved", `Approved (${items.length - pending})`],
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
            {filter === "suggested" ? "Everything is reviewed." : "No photos yet. Add your first ones above."}
          </p>
        ) : (
          <ul className="grid grid-cols-2 content-start gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {shown.map((i) => (
              <li key={i.id}>
                <button
                  type="button"
                  onClick={() => setSelected(i.id)}
                  aria-pressed={selected === i.id}
                  className={cn(
                    "group relative block w-full outline-offset-2",
                    selected === i.id && "outline outline-2 outline-ink",
                  )}
                >
                  <Photo src={i.src} alt={i.alt} sizes="(max-width:640px) 50vw, 20vw" className="aspect-square" />
                  <span className="absolute left-2 top-2 flex gap-1">
                    {i.status === "reading" && (
                      <Tag className="bg-paper/90">
                        <LoaderCircle className="size-3 animate-spin" /> Reading
                      </Tag>
                    )}
                    {i.status === "suggested" && <Tag detected>Review</Tag>}
                    {i.id === cover && (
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
          {current ? (
            <MetadataEditor
              key={current.id}
              item={current}
              isCover={current.id === cover}
              onSave={(patch) => update(current.id, patch)}
              onCover={() => setCover(current.id)}
              onRemove={() => remove(current.id)}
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
  onSave,
  onCover,
  onRemove,
  onClose,
}: {
  item: Item;
  isCover: boolean;
  onSave: (patch: Partial<Item>) => void;
  onCover: () => void;
  onRemove: () => void;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState(item);
  const [dim, setDim] = useState<StyleDimension>("mood");
  const [tag, setTag] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Keep in sync when analysis finishes while the editor is open.
  useEffect(() => {
    if (item.status !== "reading" && draft.status === "reading") setDraft(item);
  }, [item, draft.status]);

  const addTag = () => {
    if (!tag || draft.attributes[dim].includes(tag)) return;
    setDraft((d) => ({ ...d, attributes: { ...d.attributes, [dim]: [...d.attributes[dim], tag] } }));
    setTag("");
  };
  const removeTag = (d: StyleDimension, t: string) =>
    setDraft((cur) => ({ ...cur, attributes: { ...cur.attributes, [d]: cur.attributes[d].filter((x) => x !== t) } }));

  const approve = () => {
    if (draft.description.trim().length < 15) {
      setError("Write a description of at least 15 characters. Clients and search both use it.");
      return;
    }
    const tagCount = STYLE_DIMENSIONS.reduce((n, d) => n + draft.attributes[d].length, 0);
    if (tagCount < 2) {
      setError("Add at least two style tags so the photo can be found.");
      return;
    }
    setError(null);
    onSave({ ...draft, status: "approved" });
    setNotice("Approved. This photo now appears in search.");
  };

  if (item.status === "reading") {
    return (
      <div className="flex items-center gap-3 border border-rule p-6 text-sm" role="status">
        <LoaderCircle className="size-4 animate-spin" /> Reading colour and tone
      </div>
    );
  }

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
        {item.status === "suggested" && (
          <p className="rounded-sm bg-safelight-soft px-3 py-2 text-xs text-safelight">
            Suggested from colour and tone (demo, not AI). Check the tags and write a description before approving.
          </p>
        )}
        <Field id="md-alt" label="Alt text" hint="Describes the photo for screen readers.">
          <Input value={draft.alt} onChange={(e) => setDraft({ ...draft, alt: e.target.value })} />
        </Field>
        <Field id="md-desc" label="Description">
          <Textarea rows={3} value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} />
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
            <Select aria-label="Tag group" value={dim} onChange={(e) => { setDim(e.target.value as StyleDimension); setTag(""); }} className="h-9 text-sm">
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

        {error && <p role="alert" className="text-sm text-safelight">{error}</p>}
        {notice && !error && (
          <p role="status" className="flex items-center gap-2 text-sm">
            <Check className="size-4" /> {notice}
          </p>
        )}

        <div className="flex flex-wrap gap-2 border-t border-rule pt-5">
          <Button onClick={approve}>{item.status === "approved" ? "Save changes" : "Approve"}</Button>
          {!isCover && item.status === "approved" && (
            <Button variant="outline" onClick={onCover}>
              Set as cover
            </Button>
          )}
          {confirmDelete ? (
            <span className="flex items-center gap-2">
              <Button variant="danger" onClick={onRemove}>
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
