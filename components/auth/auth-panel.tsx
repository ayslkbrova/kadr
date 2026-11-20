"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { MailCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Tabs, TabPanel } from "@/components/ui/tabs";
import { Chip } from "@/components/ui/chip";
import { getBrowserSupabase } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";

type Mode = "signin" | "signup";
type Role = "client" | "photographer";
type Errors = Partial<Record<"name" | "email" | "password" | "form", string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Turns Supabase Auth errors into instructions. */
function explain(message: string): string {
  const m = message.toLowerCase();
  if (m.includes("invalid login")) return "The email or password is wrong. Check both and try again.";
  if (m.includes("email not confirmed")) return "Confirm your email first: open the link we sent you, then sign in.";
  if (m.includes("already registered")) return "An account with this email already exists. Sign in instead.";
  if (m.includes("rate limit")) return "Too many attempts. Wait a few minutes and try again.";
  if (m.includes("password")) return "Choose a stronger password: at least 8 characters.";
  return message;
}

export function AuthPanel() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next");
  const [mode, setMode] = useState<Mode>(params.get("role") === "photographer" ? "signup" : "signin");
  const [role, setRole] = useState<Role>(params.get("role") === "photographer" ? "photographer" : "client");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Errors>(
    params.get("error") === "link" ? { form: "That link has expired or was already used. Sign in, or request a new one by signing up again." } : {},
  );
  const confirmed = params.get("confirmed") === "1";
  const [busy, setBusy] = useState(false);
  const [confirmSent, setConfirmSent] = useState(false);
  const destination = (r: string) => {
    if (next && next.startsWith("/") && !next.startsWith("//")) return next;
    if (r === "admin") return "/admin";
    if (r === "photographer") return "/dashboard";
    return "/search";
  };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const found: Errors = {};
    if (mode === "signup" && name.trim().length < 2) found.name = "Enter your name.";
    if (!EMAIL.test(email.trim())) found.email = "Enter an email address like name@example.com.";
    if (password.length < 8) found.password = "Use at least 8 characters.";
    setErrors(found);
    if (Object.keys(found).length) return;

    // Demo mode: no backend configured.
    const supabase = getBrowserSupabase();
    if (!supabase) {
      router.push(role === "photographer" ? "/dashboard" : "/search");
      return;
    }

    setBusy(true);
    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { role, full_name: name.trim() },
            emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(destination(role))}`,
          },
        });
        if (error) throw error;
        if (!data.session) {
          setConfirmSent(true);
          return;
        }
        router.push(destination(role));
        router.refresh();
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) throw error;
        const { data: profile } = await supabase.from("profiles").select("role").eq("id", data.user.id).maybeSingle();
        router.push(destination((profile?.role as string) ?? "client"));
        router.refresh();
      }
    } catch (err) {
      setErrors({ form: explain(err instanceof Error ? err.message : "Something went wrong. Try again.") });
    } finally {
      setBusy(false);
    }
  }

  if (confirmSent) {
    return (
      <div className="w-full max-w-md" role="status">
        <MailCheck className="size-7" aria-hidden />
        <h1 className="display-md mt-4">Check your email</h1>
        <p className="mt-3 text-graphite">
          We sent a confirmation link to <span className="text-ink">{email.trim()}</span>. Open it on this device to
          finish creating your account. It can take a minute to arrive; check spam too.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md">
      <h1 className="display-md">
        {mode === "signin" ? "Welcome back" : role === "photographer" ? "Join as a photographer" : "Create an account"}
      </h1>
      <p className="mt-2 text-sm text-graphite">
        {role === "photographer"
          ? "Build a profile that clients find by the look of your work."
          : "Save photographers and keep track of your inquiries."}
      </p>

      <Tabs
        className="mt-8"
        label="Account"
        value={mode}
        onChange={(m) => {
          setMode(m);
          setErrors({});
        }}
        tabs={[
          { value: "signin", label: "Sign in" },
          { value: "signup", label: "Create account" },
        ]}
      />

      <TabPanel value={mode} className="pt-7">
        <form noValidate onSubmit={submit} className="space-y-5">
          {mode === "signup" && (
            <fieldset>
              <legend className="mb-2 text-sm font-medium">I am</legend>
              <div className="flex flex-wrap gap-2">
                <Chip selected={role === "client"} onClick={() => setRole("client")}>
                  Looking for a photographer
                </Chip>
                <Chip selected={role === "photographer"} onClick={() => setRole("photographer")}>
                  A photographer
                </Chip>
              </div>
            </fieldset>
          )}
          {mode === "signup" && (
            <Field id="auth-name" label={role === "photographer" ? "Name or studio name" : "Your name"} error={errors.name}>
              <Input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
            </Field>
          )}
          <Field id="auth-email" label="Email" error={errors.email}>
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
          </Field>
          <Field
            id="auth-password"
            label="Password"
            hint={mode === "signup" ? "At least 8 characters." : undefined}
            error={errors.password}
          >
            <Input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={mode === "signin" ? "current-password" : "new-password"}
            />
          </Field>
          {confirmed && !errors.form && (
            <p role="status" className="text-sm text-ink">
              Your email is confirmed. Sign in to continue.
            </p>
          )}
          {errors.form && (
            <p role="alert" className="text-sm text-safelight">
              {errors.form}
            </p>
          )}
          <Button type="submit" size="lg" className="w-full" disabled={busy}>
            {busy ? "Please wait" : mode === "signin" ? "Sign in" : "Create account"}
          </Button>
          {!isSupabaseConfigured && (
            <p className="meta">
              Demo: no account is created and nothing is stored. Continuing opens the{" "}
              {role === "photographer" ? "sample photographer dashboard" : "search page"}.
            </p>
          )}
        </form>
      </TabPanel>
    </div>
  );
}