"use client";

import { ShieldCheck } from "lucide-react";
import { StudioShell } from "@/components/dashboard/studio-shell";
import { AdminProvider } from "@/components/dashboard/studio-context";

export function AdminShell({ live, children }: { live: boolean; children: React.ReactNode }) {
  return (
    <AdminProvider live={live}>
      <StudioShell
        title="Administration"
        live={live}
        user={{ name: live ? "Signed in as admin" : "Platform admin (demo)", role: "Admin" }}
        nav={[{ href: "/admin", label: "Admin", icon: ShieldCheck }]}
      >
        {children}
      </StudioShell>
    </AdminProvider>
  );
}
