import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getViewer } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  if (!isSupabaseConfigured) return <DashboardShell user={null}>{children}</DashboardShell>;

  const viewer = await getViewer();
  if (!viewer) redirect("/auth?role=photographer&next=/dashboard");
  if (viewer.role === "client") redirect("/search");
  return <DashboardShell user={{ id: viewer.id, email: viewer.email }}>{children}</DashboardShell>;
}
