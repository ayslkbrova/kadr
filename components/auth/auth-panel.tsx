"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Tabs, TabPanel } from "@/components/ui/tabs";
import { Chip } from "@/components/ui/chip";

type Mode = "signin" | "signup";
type Role = "client" | "photographer";
type Errors = Partial<Record<"name" | "email" | "password", string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function AuthPanel() {
  const router = useRouter();
  const params = useSearchParams();
  const [mode, setMode] = useState<Mode>(params.get("role") === "photographer" ? "signup" : "signin");
  const [role, setRole] = useState<Role>(params.get("role") === "photographer" ? "photographer" : "client");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Errors>({});

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const found: Errors = {};
    if (mode === "signup" && name.trim().length < 2) found.name = "Enter your name.";
    if (!EMAIL.test(email.trim())) found.email = "Enter an email address like name@example.com.";
    if (password.length < 8) found.password = "Use at least 8 characters.";
    setErrors(found);
    if (Object.keys(found).length) return;
    // Demo: no account is created. Phase 2 calls Supabase Auth here.
    router.push(role === "photographer" ? "/dashboard" : "/search");
  }

  return (
    <div className="w-full max-w-md">
      <h1 className="display-md">{mode === "signin" ? "Welcome back" : role === "photographer" ? "Join as a photographer" : "Create an account"}</h1>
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
          <fieldset>
            <legend className="mb-2 text-sm font-medium">I am</legend>
            <div className="flex gap-2">
              <Chip selected={role === "client"} onClick={() => setRole("client")}>
                Looking for a photographer
              </Chip>
              <Chip selected={role === "photographer"} onClick={() => setRole("photographer")}>
                A photographer
              </Chip>
            </div>
          </fieldset>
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
          <Button type="submit" size="lg" className="w-full">
            {mode === "signin" ? "Sign in" : "Create account"}
          </Button>
          <p className="meta">
            Demo: no account is created and nothing is stored. Continuing opens the{" "}
            {role === "photographer" ? "sample photographer dashboard" : "search page"}.
          </p>
        </form>
      </TabPanel>
    </div>
  );
}
