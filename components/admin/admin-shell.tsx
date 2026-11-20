"use client";

import { ShieldCheck } from "lucide-react";
import { StudioShell } from "@/components/dashboard/studio-shell";

export function AdminShell({ children }: { children: React.ReactNode }) {
  return (
    <StudioShell
      title="Administration"
      user={{ name: "Platform admin", role: "Admin" }}
      nav={[{ href: "/admin", label: "Admin", icon: ShieldCheck }]}
    >
      {children}
    </StudioShell>
  );
}
