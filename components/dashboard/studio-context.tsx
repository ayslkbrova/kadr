"use client";

import { createContext, useContext, useMemo } from "react";
import { getBrowserSupabase } from "@/lib/supabase/client";
import { createDemoAdmin, createDemoStudio } from "@/lib/studio/demo";
import { createLiveAdmin, createLiveStudio } from "@/lib/studio/live";
import type { AdminApi, StudioApi } from "@/lib/studio/types";

const StudioContext = createContext<StudioApi | null>(null);
const AdminContext = createContext<AdminApi | null>(null);

/** Live API when Supabase is configured and someone is signed in; demo otherwise. */
export function StudioProvider({ userId, children }: { userId: string | null; children: React.ReactNode }) {
  const api = useMemo(() => {
    const supabase = getBrowserSupabase();
    return supabase && userId ? createLiveStudio(supabase, userId) : createDemoStudio();
  }, [userId]);
  return <StudioContext.Provider value={api}>{children}</StudioContext.Provider>;
}

export function AdminProvider({ live, children }: { live: boolean; children: React.ReactNode }) {
  const api = useMemo(() => {
    const supabase = getBrowserSupabase();
    return supabase && live ? createLiveAdmin(supabase) : createDemoAdmin();
  }, [live]);
  return <AdminContext.Provider value={api}>{children}</AdminContext.Provider>;
}

export function useStudio() {
  const api = useContext(StudioContext);
  if (!api) throw new Error("useStudio must be used inside StudioProvider");
  return api;
}

export function useAdmin() {
  const api = useContext(AdminContext);
  if (!api) throw new Error("useAdmin must be used inside AdminProvider");
  return api;
}
