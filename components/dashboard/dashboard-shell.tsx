"use client";

import { Images, LayoutDashboard } from "lucide-react";
import { StudioShell } from "./studio-shell";
import { PHOTOGRAPHERS } from "@/lib/data/photographers";

const ME = PHOTOGRAPHERS[0];

export function DashboardShell({ children }: { children: React.ReactNode }) {
  return (
    <StudioShell
      title="Photographer studio"
      user={{ name: ME.name, role: "Photographer", avatar: ME.avatar }}
      nav={[
        { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
        { href: "/dashboard/portfolio", label: "Portfolio", icon: Images },
      ]}
    >
      {children}
    </StudioShell>
  );
}
