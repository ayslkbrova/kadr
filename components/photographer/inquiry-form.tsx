"use client";

import { useEffect, useState } from "react";
import { CircleCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input, Select, Textarea } from "@/components/ui/input";
import { CATEGORIES } from "@/lib/data/photographers";
import type { Photographer } from "@/lib/types";
import Link from "next/link";
import { getBrowserSupabase } from "@/lib/supabase/client";
import { useViewer } from "@/lib/supabase/use-viewer";

type Values = { name: string; email: string; type: string; date: string; message: string };
type Errors = Partial<Record<keyof Values, string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validate(v: Values): Errors {
  const e: Errors = {};
  if (v.name.trim().length < 2) e.name = "Enter your name.";
  if (!EMAIL.test(v.email.trim())) e.email = "Enter an email address like name@example.com.";
  if (!v.type) e.type = "Choose the type of shoot.";
  if (v.date && v.date < new Date().toISOString().slice(0, 10)) e.date = "Choose a date from today onwards.";
  if (v.message.trim().length < 20) e.message = "Add a few details: the place, the number of people, the look you want.";
  if (v.message.length > 1500) e.message = "Keep the message under 1,500 characters.";
  return e;
}

export function InquiryForm({ photographer, live }: { photographer: Photographer; live: boolean }) {
  const viewer = useViewer();
  const [values, setValues] = useState<Values>({
    name: "",
    email: "",
    type: photographer.categories[0],
    date: "",
    message: "",
  });
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Prefill from the signed-in account.
  useEffect(() => {
    if (viewer.status === "signed-in") {
      setValues((v) => ({ ...v, email: v.email || viewer.email, name: v.name || viewer.name || "" }));
    }
  }, [viewer]);

  async function deliver() {
    const supabase = getBrowserSupabase();
    if (!live || !supabase || viewer.status !== "signed-in") {
      setSent(true);
      return;
    }
    setBusy(true);
    setFormError(null);
    const { error } = await supabase.from("inquiries").insert({
      photographer_id: photographer.id,
      client_id: viewer.id,
      client_name: values.name.trim(),
      client_email: values.email.trim(),
      shoot_type: values.type || null,
      preferred_date: values.date || null,
      message: values.message.trim(),
    });
    setBusy(false);
    if (error) setFormError("The inquiry wasn't sent. Check your connection and try again.");
    else setSent(true);
  }

  const set = (k: keyof Values) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setValues((v) => ({ ...v, [k]: e.target.value }));
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }));
  };

  if (live && viewer.status === "signed-out") {
    return (
      <div className="border border-rule bg-white/50 p-8">
        <p className="font-display text-2xl">Sign in to send an inquiry</p>
        <p className="mt-3 max-w-md text-sm text-graphite">
          A free client account lets {photographer.name.split(" ")[0]} reply to you, and keeps your inquiries in one place.
        </p>
        <Link
          href={`/auth?next=${encodeURIComponent(`/photographers/${photographer.slug}#inquire`)}`}
          className="mt-5 inline-flex h-11 items-center rounded-sm bg-ink px-5 text-sm text-paper"
        >
          Sign in or create an account
        </Link>
      </div>
    );
  }

  if (sent && live) {
    return (
      <div role="status" className="border border-ink p-8">
        <CircleCheck className="size-6" aria-hidden />
        <p className="mt-4 font-display text-2xl">Inquiry sent to {photographer.name.split(" ")[0]}.</p>
        <p className="mt-3 max-w-md text-sm text-graphite">
          They usually reply within {photographer.responseHours} hours, by email to{" "}
          <span className="text-ink">{values.email.trim()}</span>.
        </p>
        <Button variant="quiet" className="mt-4 px-0" onClick={() => setSent(false)}>
          Write another inquiry
        </Button>
      </div>
    );
  }

  if (sent) {
    return (
      <div role="status" className="border border-ink p-8">
        <CircleCheck className="size-6" aria-hidden />
        <p className="mt-4 font-display text-2xl">Inquiry ready for {photographer.name.split(" ")[0]}.</p>
        <p className="mt-3 max-w-md text-sm text-graphite">
          This is a demo, so nothing was sent. When accounts are connected, your message goes to the
          photographer&apos;s dashboard and they reply by email.
        </p>
        <Button variant="quiet" className="mt-4 px-0" onClick={() => setSent(false)}>
          Write another inquiry
        </Button>
      </div>
    );
  }

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        const found = validate(values);
        setErrors(found);
        if (Object.keys(found).length === 0) void deliver();
        else document.getElementById(`inq-${Object.keys(found)[0]}`)?.focus();
      }}
      className="grid gap-5 sm:grid-cols-2"
    >
      <Field id="inq-name" label="Your name" error={errors.name}>
        <Input value={values.name} onChange={set("name")} autoComplete="name" />
      </Field>
      <Field id="inq-email" label="Email" error={errors.email}>
        <Input type="email" value={values.email} onChange={set("email")} autoComplete="email" />
      </Field>
      <Field id="inq-type" label="Type of shoot" error={errors.type}>
        <Select value={values.type} onChange={set("type")}>
          {CATEGORIES.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.label}
            </option>
          ))}
        </Select>
      </Field>
      <Field id="inq-date" label="Preferred date" hint="Optional" error={errors.date}>
        <Input type="date" value={values.date} onChange={set("date")} />
      </Field>
      <Field id="inq-message" label="What do you have in mind?" error={errors.message} className="sm:col-span-2">
        <Textarea
          value={values.message}
          onChange={set("message")}
          rows={5}
          placeholder="Where, when, how many people, and the look you want."
        />
      </Field>
      <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
        <Button type="submit" size="lg" disabled={busy}>
          {busy ? "Sending" : "Send inquiry"}
        </Button>
        {!live && <p className="meta">Sample profile: inquiries aren&apos;t delivered.</p>}
        {formError && (
          <p role="alert" className="text-sm text-safelight">
            {formError}
          </p>
        )}
      </div>
    </form>
  );
}
