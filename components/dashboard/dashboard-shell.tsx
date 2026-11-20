"use client";

import { Images, LayoutDashboard } from "lucide-react";
import { StudioShell } from "./studio-shell";
import { StudioProvider } from "./studio-context";
import { PHOTOGRAPHERS } from "@/lib/data/photographers";

const SAMPLE = PHOTOGRAPHERS[0];

export function DashboardShell({
  user,
  children,
}: {
  user: { id: string; email: string } | null;
  children: React.ReactNode;
}) {
  return (
    <StudioProvider userId={user?.id ?? null}>
      <StudioShell
        title="Photographer studio"
        live={Boolean(user)}
        user={user ? { name: user.email, role: "Photographer" } : { name: SAMPLE.name, role: "Sample photographer", avatar: SAMPLE.avatar }}
        nav={[
          { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
          { href: "/dashboard/portfolio", label: "Portfolio", icon: Images },
        ]}
      >
        {children}
      </StudioShell>
    </StudioProvider>
  );
}
