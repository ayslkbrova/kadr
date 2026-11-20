"use client";

import Link from "next/link";
import { useState } from "react";
import { Check } from "lucide-react";
import { Tabs, TabPanel } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { Field } from "@/components/ui/field";
import { Input, Select, Textarea } from "@/components/ui/input";
import { CATEGORIES, DISTRICTS, PHOTOGRAPHERS, categoryLabel } from "@/lib/data/photographers";
import { imagesFor } from "@/lib/data/portfolio";
import { INQUIRIES } from "@/lib/data/activity";
import type { CategorySlug, Inquiry, Photographer } from "@/lib/types";
import { cn } from "@/lib/utils";

type Tab = "overview" | "inquiries" | "profile";

const ME = PHOTOGRAPHERS[0];

const STATS = [
  { label: "Profile views", value: "1,240", note: "last 30 days" },
  { label: "Shown in searches", value: "3,410", note: "last 30 days" },
  { label: "Saved by clients", value: "58", note: "all time" },
];

const dateFmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Baku" });

export function DashboardView() {
  const [tab, setTab] = useState<Tab>("overview");
  const [inquiries, setInquiries] = useState<Inquiry[]>(INQUIRIES.filter((q) => q.photographerId === ME.id));
  const newCount = inquiries.filter((q) => q.status === "new").length;
  const images = imagesFor(ME.id);

  const completeness = [
    { label: "Profile details", done: true },
    { label: "At least 6 portfolio photos", done: images.length >= 6 },
    { label: "Descriptions reviewed on every photo", done: images.every((i) => i.metadataStatus !== "ai-suggested") },
    { label: "At least 12 portfolio photos", done: images.length >= 12 },
  ];
  const pct = Math.round((completeness.filter((c) => c.done).length / completeness.length) * 100);

  return (
    <div className="px-5 py-10 sm:px-10">
      <h1 className="display-md">Good evening, {ME.name.split(" ")[0]}</h1>
      <p className="mt-2 text-sm text-graphite">
        {newCount > 0 ? `You have ${newCount} new ${newCount === 1 ? "inquiry" : "inquiries"}.` : "No new inquiries."}
      </p>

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
            {STATS.map((s) => (
              <div key={s.label} className="bg-paper p-6">
                <dt className="text-sm text-graphite">{s.label}</dt>
                <dd className="mt-2 font-display text-4xl tabular-nums">{s.value}</dd>
                <dd className="meta mt-1">{s.note}</dd>
              </div>
            ))}
          </dl>
          <p className="meta mt-2">Sample figures. Real counts arrive with the database.</p>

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
                Add photos to your portfolio
              </Link>
            </section>

            <section aria-labelledby="latest">
              <h2 id="latest" className="font-display text-2xl">
                Latest inquiries
              </h2>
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
            </section>
          </div>
        </TabPanel>
      )}

      {tab === "inquiries" && (
        <TabPanel value="inquiries" className="pt-8">
          <InquiryList inquiries={inquiries} onChange={setInquiries} />
        </TabPanel>
      )}

      {tab === "profile" && (
        <TabPanel value="profile" className="pt-8">
          <ProfileForm initial={ME} />
        </TabPanel>
      )}
    </div>
  );
}

function InquiryList({ inquiries, onChange }: { inquiries: Inquiry[]; onChange: (q: Inquiry[]) => void }) {
  const [filter, setFilter] = useState<"all" | Inquiry["status"]>("all");
  const shown = inquiries.filter((q) => filter === "all" || q.status === filter);
  const update = (id: string, status: Inquiry["status"]) =>
    onChange(inquiries.map((q) => (q.id === id ? { ...q, status } : q)));

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {(["all", "new", "replied", "archived"] as const).map((f) => (
          <Chip key={f} selected={filter === f} onClick={() => setFilter(f)}>
            {f === "all" ? "All" : f[0].toUpperCase() + f.slice(1)}
          </Chip>
        ))}
      </div>
      {shown.length === 0 ? (
        <p className="mt-10 text-graphite">No inquiries here.</p>
      ) : (
        <ul className="mt-6 space-y-4">
          {shown.map((q) => (
            <li key={q.id} className="border border-rule bg-white/50 p-5 sm:p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <p className="font-medium">
                  {q.clientName} <span className="font-normal text-graphite">wants a {categoryLabel(q.shootType).toLowerCase()} shoot</span>
                </p>
                <p className="meta">Received {dateFmt.format(new Date(q.receivedAt))}</p>
              </div>
              <p className="mt-3 max-w-[70ch] text-sm leading-relaxed">{q.message}</p>
              <p className="meta mt-3">
                Preferred date {new Date(q.date).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}. Reply to {q.clientEmail}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {q.status !== "replied" && (
                  <Button size="sm" onClick={() => update(q.id, "replied")}>
                    Mark as replied
                  </Button>
                )}
                {q.status !== "archived" ? (
                  <Button size="sm" variant="outline" onClick={() => update(q.id, "archived")}>
                    Archive
                  </Button>
                ) : (
                  <Button size="sm" variant="outline" onClick={() => update(q.id, "new")}>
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

function ProfileForm({ initial }: { initial: Photographer }) {
  const [p, setP] = useState(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);

  const set = <K extends keyof Photographer>(k: K, v: Photographer[K]) => {
    setP((cur) => ({ ...cur, [k]: v }));
    setSaved(false);
  };
  const toggleCat = (c: CategorySlug) =>
    set("categories", p.categories.includes(c) ? p.categories.filter((x) => x !== c) : [...p.categories, c]);

  function save(e: React.FormEvent) {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (p.tagline.trim().length < 10) er.tagline = "Write at least a short sentence.";
    if (p.tagline.length > 90) er.tagline = "Keep it under 90 characters.";
    if (p.bio.trim().length < 60) er.bio = "Tell clients a little more, at least 60 characters.";
    if (!p.categories.length) er.categories = "Choose at least one type of shoot.";
    if (!(p.priceFrom > 0)) er.price = "Enter a starting price in manat.";
    if (!/^[a-z0-9._]{2,30}$/i.test(p.instagram)) er.instagram = "Enter the handle without @, letters, numbers, dots or underscores.";
    setErrors(er);
    setSaved(Object.keys(er).length === 0);
  }

  return (
    <form noValidate onSubmit={save} className="grid max-w-3xl gap-6 sm:grid-cols-2">
      <Field id="pf-tagline" label="One-line description" hint={`${p.tagline.length}/90`} error={errors.tagline} className="sm:col-span-2">
        <Input value={p.tagline} onChange={(e) => set("tagline", e.target.value)} />
      </Field>
      <Field id="pf-bio" label="About you" error={errors.bio} className="sm:col-span-2">
        <Textarea rows={6} value={p.bio} onChange={(e) => set("bio", e.target.value)} />
      </Field>
      <fieldset className="sm:col-span-2">
        <legend className="mb-2 text-sm font-medium">Types of shoot</legend>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <Chip key={c.slug} selected={p.categories.includes(c.slug)} onClick={() => toggleCat(c.slug)}>
              {c.label}
            </Chip>
          ))}
        </div>
        {errors.categories && <p className="mt-2 text-xs text-safelight">{errors.categories}</p>}
      </fieldset>
      <Field id="pf-district" label="Based in">
        <Select value={p.district} onChange={(e) => set("district", e.target.value as Photographer["district"])}>
          {DISTRICTS.map((d) => (
            <option key={d}>{d}</option>
          ))}
        </Select>
      </Field>
      <label className="flex items-center gap-3 self-end pb-3 text-sm">
        <input type="checkbox" checked={p.travels} onChange={(e) => set("travels", e.target.checked)} className="size-4 accent-ink" />
        I travel for shoots across Azerbaijan
      </label>
      <Field id="pf-price" label="Starting price (₼)" error={errors.price}>
        <Input type="number" min={0} inputMode="numeric" value={p.priceFrom || ""} onChange={(e) => set("priceFrom", Number(e.target.value))} />
      </Field>
      <Field id="pf-unit" label="Per">
        <Select value={p.priceUnit} onChange={(e) => set("priceUnit", e.target.value as Photographer["priceUnit"])}>
          <option value="session">Session</option>
          <option value="hour">Hour</option>
        </Select>
      </Field>
      <Field id="pf-instagram" label="AtSign" error={errors.instagram}>
        <Input value={p.instagram} onChange={(e) => set("instagram", e.target.value.replace(/^@/, ""))} />
      </Field>
      <Field id="pf-email" label="Email for inquiries" hint="Shown to clients after they send an inquiry.">
        <Input type="email" value={p.email} onChange={(e) => set("email", e.target.value)} />
      </Field>
      <div className="flex items-center gap-4 sm:col-span-2">
        <Button type="submit">Save profile</Button>
        {saved && (
          <p role="status" className="text-sm">
            Profile saved for this visit. Saving to your account comes with the database.
          </p>
        )}
      </div>
    </form>
  );
}
