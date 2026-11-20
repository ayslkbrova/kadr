import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/admin-shell";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getViewer } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  if (!isSupabaseConfigured) return <AdminShell live={false}>{children}</AdminShell>;

  const viewer = await getViewer();
  if (!viewer) redirect("/auth?next=/admin");
  if (viewer.role !== "admin") redirect("/");
  return <AdminShell live>{children}</AdminShell>;
}
