"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { Check, ExternalLink } from "lucide-react";
import { Tabs, TabPanel } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { Field } from "@/components/ui/field";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { CATEGORIES, DISTRICTS, categoryLabel } from "@/lib/data/photographers";
import { slugify } from "@/lib/data/mappers";
import type { CategorySlug, District, Inquiry } from "@/lib/types";
import type { StudioImage, StudioProfile } from "@/lib/studio/types";
import { useStudio } from "./studio-context";
import { cn } from "@/lib/utils";

type Tab = "overview" | "inquiries" | "profile";

const dateFmt = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Baku",
});

const EMPTY_PROFILE: StudioProfile = {
  displayName: "",
  slug: "",
  tagline: "",
  bio: "",
  district: "Sabail",
  travels: false,
  priceFrom: 0,
  priceUnit: "session",
  languages: ["Azerbaijani"],
  yearsActive: 0,
  responseHours: 24,
  instagram: "",
  categories: [],
  status: "pending",
  coverImageId: null,
};

export function DashboardView() {
  const api = useStudio();
  const params = useSearchParams();
  const [tab, setTab] = useState<Tab>((params.get("tab") as Tab) || "overview");
  const [profile, setProfile] = useState<StudioProfile | null | undefined>(undefined);
  const [images, setImages] = useState<StudioImage[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const [p, imgs, inq] = await Promise.all([api.loadProfile(), api.listImages(), api.listInquiries()]);
      setProfile(p);
      setImages(imgs);
      setInquiries(inq);
      if (!p) setTab("profile");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't load your studio.");
    }
  }, [api]);

  useEffect(() => {
    void load();
  }, [load]);

  if (error) {
    return (
      <div className="px-5 py-10 sm:px-10">
        <p role="alert" className="max-w-md text-sm text-safelight">
          {error}
        </p>
        <Button className="mt-4" onClick={() => void load()}>
          Try again
        </Button>
      </div>
    );
  }

  if (profile === undefined) {
    return (
      <div className="space-y-6 px-5 py-10 sm:px-10">
        <Skeleton className="h-10 w-72" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  const newCount = inquiries.filter((q) => q.status === "new").length;
  const approved = images.filter((i) => i.moderation === "approved").length;
  const awaiting = images.filter((i) => i.moderation === "pending").length;
  const firstName = profile?.displayName.split(" ")[0];

  const completeness = [
    { label: "Profile details", done: Boolean(profile?.tagline && profile.bio && profile.categories.length) },
    { label: "At least 6 photos", done: images.length >= 6 },
    { label: "Descriptions reviewed on every photo", done: images.length > 0 && images.every((i) => i.reviewed) },
    { label: "Approved by Kadr", done: profile?.status === "active" },
  ];
  const pct = Math.round((completeness.filter((c) => c.done).length / completeness.length) * 100);

  const stats =
    api.mode === "demo"
      ? [
          { label: "Profile views", value: "1,240", note: "last 30 days (sample)" },
          { label: "Shown in searches", value: "3,410", note: "last 30 days (sample)" },
          { label: "Saved by clients", value: "58", note: "all time (sample)" },
        ]
      : [
          { label: "Photos visible to clients", value: String(approved), note: `${awaiting} awaiting approval` },
          { label: "Inquiries", value: String(inquiries.length), note: `${newCount} new` },
          {
            label: "Profile status",
            value: profile?.status === "active" ? "Live" : profile?.status === "suspended" ? "Suspended" : "In review",
            note: profile?.status === "active" ? "Clients can find you" : "An admin reviews new profiles",
          },
        ];

  return (
    <div className="px-5 py-10 sm:px-10">
      <h1 className="display-md">{profile ? `Welcome, ${firstName}` : "Set up your profile"}</h1>
      <p className="mt-2 text-sm text-graphite">
        {!profile
          ? "Tell clients who you are and what you shoot. You can change everything later."
          : newCount > 0
            ? `You have ${newCount} new ${newCount === 1 ? "inquiry" : "inquiries"}.`
            : "No new inquiries."}
      </p>
      {profile?.status === "active" && (
        <Link href={`/photographers/${profile.slug}`} className="mt-2 inline-flex items-center gap-1.5 text-sm underline underline-offset-4">
          View your public profile <ExternalLink className="size-3.5" />
        </Link>
      )}

      <Tabs
        className="mt-8"
        label="Dashboard sections"
        value={tab}
        onChange={setTab}
        tabs={[
          { value: "overview", label: "Overview" },
          { value: "inquiries", label: "Inquiries", count: newCount || undefined },
          { value: "profile", label: "Profile" },
        ]}
      />

      {tab === "overview" && (
        <TabPanel value="overview" className="pt-8">
          <dl className="grid gap-px overflow-hidden rounded-sm border border-rule bg-rule sm:grid-cols-3">
            {stats.map((s) => (
              <div key={s.label} className="bg-paper p-6">
                <dt className="text-sm text-graphite">{s.label}</dt>
                <dd className="mt-2 font-display text-4xl tabular-nums">{s.value}</dd>
                <dd className="meta mt-1">{s.note}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-10 grid gap-10 lg:grid-cols-2">
            <section aria-labelledby="complete">
              <div className="flex items-baseline justify-between">
                <h2 id="complete" className="font-display text-2xl">
                  Profile strength
                </h2>
                <span className="tabular-nums">{pct}%</span>
              </div>
              <div className="mt-3 h-1 bg-rule">
                <div className="h-1 bg-ink" style={{ width: `${pct}%` }} />
              </div>
              <ul className="mt-5 space-y-2.5">
                {completeness.map((c) => (
                  <li key={c.label} className={cn("flex items-center gap-3 text-sm", !c.done && "text-graphite")}>
                    <span
                      className={cn(
                        "grid size-5 place-items-center rounded-full border",
                        c.done ? "border-ink bg-ink text-paper" : "border-graphite/50",
                      )}
                    >
                      {c.done && <Check className="size-3" />}
                    </span>
                    {c.label}
                  </li>
                ))}
              </ul>
              <Link href="/dashboard/portfolio" className="mt-6 inline-flex text-sm underline underline-offset-4">
                Manage your portfolio
              </Link>
            </section>

            <section aria-labelledby="latest">
              <h2 id="latest" className="font-display text-2xl">
                Latest inquiries
              </h2>
              {inquiries.length === 0 ? (
                <p className="mt-4 text-sm text-graphite">
                  No inquiries yet. They appear here as soon as a client writes to you.
                </p>
              ) : (
                <ul className="mt-4 divide-y divide-rule border-y border-rule">
                  {inquiries.slice(0, 3).map((q) => (
                    <li key={q.id}>
                      <button type="button" onClick={() => setTab("inquiries")} className="flex w-full items-start gap-3 py-4 text-left">
                        <span className={cn("mt-2 size-2 shrink-0 rounded-full", q.status === "new" ? "bg-safelight" : "bg-transparent")} />
                        <span className="min-w-0 flex-1">
                          <span className="flex justify-between gap-3 text-sm">
                            <span className="font-medium">{q.clientName}</span>
                            <span className="meta">{dateFmt.format(new Date(q.receivedAt))}</span>
                          </span>
                          <span className="mt-1 line-clamp-1 block text-sm text-graphite">{q.message}</span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </TabPanel>
      )}

      {tab === "inquiries" && (
        <TabPanel value="inquiries" className="pt-8">
          <InquiryList
            inquiries={inquiries}
            onStatus={async (id, status) => {
              await api.setInquiryStatus(id, status);
              setInquiries((list) => list.map((q) => (q.id === id ? { ...q, status } : q)));
            }}
          />
        </TabPanel>
      )}

      {tab === "profile" && (
        <TabPanel value="profile" className="pt-8">
          <ProfileForm
            initial={profile ?? EMPTY_PROFILE}
            isNew={!profile}
            onSave={async (p) => {
              const saved = await api.saveProfile(p);
              setProfile(saved);
              return saved;
            }}
          />
        </TabPanel>
      )}
    </div>
  );
}

function InquiryList({
  inquiries,
  onStatus,
}: {
  inquiries: Inquiry[];
  onStatus: (id: string, status: Inquiry["status"]) => Promise<void>;
}) {
  const [filter, setFilter] = useState<"all" | Inquiry["status"]>("all");
  const [error, setError] = useState<string | null>(null);
  const shown = inquiries.filter((q) => filter === "all" || q.status === filter);
  const update = async (id: string, status: Inquiry["status"]) => {
    setError(null);
    try {
      await onStatus(id, status);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't update the inquiry.");
    }
  };

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {(["all", "new", "replied", "archived"] as const).map((f) => (
          <Chip key={f} selected={filter === f} onClick={() => setFilter(f)}>
            {f === "all" ? "All" : f[0].toUpperCase() + f.slice(1)}
          </Chip>
        ))}
      </div>
      {error && (
        <p role="alert" className="mt-4 text-sm text-safelight">
          {error}
        </p>
      )}
      {shown.length === 0 ? (
        <p className="mt-10 text-graphite">No inquiries here.</p>
      ) : (
        <ul className="mt-6 space-y-4">
          {shown.map((q) => (
            <li key={q.id} className="border border-rule bg-white/50 p-5 sm:p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <p className="font-medium">
                  {q.clientName}{" "}
                  <span className="font-normal text-graphite">wants a {categoryLabel(q.shootType).toLowerCase()} shoot</span>
                </p>
                <p className="meta">Received {dateFmt.format(new Date(q.receivedAt))}</p>
              </div>
              <p className="mt-3 max-w-[70ch] whitespace-pre-line text-sm leading-relaxed">{q.message}</p>
              <p className="meta mt-3">
                {q.date
                  ? `Preferred date ${new Date(q.date).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}. `
                  : "No date given. "}
                Reply to <span className="text-ink">{q.clientEmail}</span>
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {q.status !== "replied" && (
                  <Button size="sm" onClick={() => void update(q.id, "replied")}>
                    Mark as replied
                  </Button>
                )}
                {q.status !== "archived" ? (
                  <Button size="sm" variant="outline" onClick={() => void update(q.id, "archived")}>
                    Archive
                  </Button>
                ) : (
                  <Button size="sm" variant="outline" onClick={() => void update(q.id, "new")}>
                    Move back to new
                  </Button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

const LANGUAGES = ["Azerbaijani", "English", "Russian", "Turkish"];

function ProfileForm({
  initial,
  isNew,
  onSave,
}: {
  initial: StudioProfile;
  isNew: boolean;
  onSave: (p: StudioProfile) => Promise<StudioProfile>;
}) {
  const [p, setP] = useState(initial);
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [state, setState] = useState<"idle" | "saving" | "saved">("idle");
  const [formError, setFormError] = useState<string | null>(null);

  const set = <K extends keyof StudioProfile>(k: K, v: StudioProfile[K]) => {
    setP((cur) => ({ ...cur, [k]: v }));
    setState("idle");
  };
  const toggle = <T,>(list: T[], item: T) => (list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (p.displayName.trim().length < 2) er.displayName = "Enter your name or studio name.";
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.slug)) er.slug = "Use lowercase letters, numbers and single hyphens.";
    if (p.tagline.trim().length < 10) er.tagline = "Write at least a short sentence.";
    if (p.tagline.length > 90) er.tagline = "Keep it under 90 characters.";
    if (p.bio.trim().length < 60) er.bio = "Tell clients a little more, at least 60 characters.";
    if (!p.categories.length) er.categories = "Choose at least one type of shoot.";
    if (!(p.priceFrom > 0)) er.priceFrom = "Enter a starting price in manat.";
    if (p.instagram && !/^[A-Za-z0-9._]{1,30}$/.test(p.instagram)) er.instagram = "Use the handle without @: letters, numbers, dots or underscores.";
    setErrors(er);
    setFormError(null);
    if (Object.keys(er).length) return;
    setState("saving");
    try {
      const saved = await onSave(p);
      setP(saved);
      setState("saved");
    } catch (err) {
      setState("idle");
      setFormError(err instanceof Error ? err.message : "Couldn't save your profile.");
    }
  }

  return (
    <form noValidate onSubmit={save} className="grid max-w-3xl gap-6 sm:grid-cols-2">
      <Field id="pf-name" label="Name or studio name" error={errors.displayName}>
        <Input
          value={p.displayName}
          maxLength={80}
          onChange={(e) => {
            set("displayName", e.target.value);
            if (!slugTouched) set("slug", slugify(e.target.value));
          }}
        />
      </Field>
      <Field id="pf-slug" label="Profile link" hint={`Your page: /photographers/${p.slug || "your-name"}`} error={errors.slug}>
        <Input
          value={p.slug}
          maxLength={60}
          onChange={(e) => {
            setSlugTouched(true);
            set("slug", e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""));
          }}
        />
      </Field>
      <Field id="pf-tagline" label="One-line description" hint={`${p.tagline.length}/90`} error={errors.tagline} className="sm:col-span-2">
        <Input value={p.tagline} onChange={(e) => set("tagline", e.target.value)} placeholder="Weddings and love stories in warm, late light." />
      </Field>
      <Field id="pf-bio" label="About you" error={errors.bio} className="sm:col-span-2">
        <Textarea rows={6} maxLength={2000} value={p.bio} onChange={(e) => set("bio", e.target.value)} />
      </Field>
      <fieldset className="sm:col-span-2">
        <legend className="mb-2 text-sm font-medium">Types of shoot</legend>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <Chip key={c.slug} selected={p.categories.includes(c.slug)} onClick={() => set("categories", toggle(p.categories, c.slug as CategorySlug))}>
              {c.label}
            </Chip>
          ))}
        </div>
        {errors.categories && <p className="mt-2 text-xs text-safelight">{errors.categories}</p>}
      </fieldset>
      <Field id="pf-district" label="Based in">
        <Select value={p.district} onChange={(e) => set("district", e.target.value as District)}>
          {DISTRICTS.map((d) => (
            <option key={d}>{d}</option>
          ))}
        </Select>
      </Field>
      <label className="flex items-center gap-3 self-end pb-3 text-sm">
        <input type="checkbox" checked={p.travels} onChange={(e) => set("travels", e.target.checked)} className="size-4 accent-ink" />
        I travel for shoots across Azerbaijan
      </label>
      <Field id="pf-price" label="Starting price (₼)" error={errors.priceFrom}>
        <Input type="number" min={0} inputMode="numeric" value={p.priceFrom || ""} onChange={(e) => set("priceFrom", Number(e.target.value))} />
      </Field>
      <Field id="pf-unit" label="Per">
        <Select value={p.priceUnit} onChange={(e) => set("priceUnit", e.target.value as StudioProfile["priceUnit"])}>
          <option value="session">Session</option>
          <option value="hour">Hour</option>
        </Select>
      </Field>
      <fieldset className="sm:col-span-2">
        <legend className="mb-2 text-sm font-medium">Languages</legend>
        <div className="flex flex-wrap gap-2">
          {LANGUAGES.map((l) => (
            <Chip key={l} selected={p.languages.includes(l)} onClick={() => set("languages", toggle(p.languages, l))}>
              {l}
            </Chip>
          ))}
        </div>
      </fieldset>
      <Field id="pf-years" label="Years of experience">
        <Input type="number" min={0} max={70} value={p.yearsActive || ""} onChange={(e) => set("yearsActive", Number(e.target.value))} />
      </Field>
      <Field id="pf-response" label="Usually reply within (hours)">
        <Input type="number" min={1} max={720} value={p.responseHours || ""} onChange={(e) => set("responseHours", Number(e.target.value))} />
      </Field>
      <Field id="pf-instagram" label="Instagram" hint="Optional" error={errors.instagram}>
        <Input value={p.instagram} onChange={(e) => set("instagram", e.target.value.replace(/^@/, ""))} />
      </Field>
      <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
        <Button type="submit" disabled={state === "saving"}>
          {state === "saving" ? "Saving" : isNew ? "Create profile" : "Save profile"}
        </Button>
        {state === "saved" && (
          <p role="status" className="text-sm">
            {isNew || p.status === "pending"
              ? "Saved. Add photos next; an admin reviews new profiles before they go public."
              : "Profile saved."}
          </p>
        )}
        {formError && (
          <p role="alert" className="text-sm text-safelight">
            {formError}
          </p>
        )}
      </div>
    </form>
  );
}
