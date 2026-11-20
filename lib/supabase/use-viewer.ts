"use client";

import { useEffect, useSyncExternalStore } from "react";
import { getBrowserSupabase } from "./client";
import { isSupabaseConfigured } from "./config";
import type { Role } from "@/lib/types";

export type Viewer =
  | { status: "demo" }
  | { status: "loading" }
  | { status: "signed-out" }
  | { status: "signed-in"; id: string; email: string; role: Role; name: string | null };

/* One shared subscription for the whole tab. */
let state: Viewer = isSupabaseConfigured ? { status: "loading" } : { status: "demo" };
const listeners = new Set<() => void>();
let started = false;

function set(next: Viewer) {
  state = next;
  listeners.forEach((l) => l());
}

async function load(userId: string | undefined, email: string | undefined) {
  const supabase = getBrowserSupabase();
  if (!supabase) return;
  if (!userId) return set({ status: "signed-out" });
  const { data } = await supabase.from("profiles").select("role, full_name").eq("id", userId).maybeSingle();
  set({
    status: "signed-in",
    id: userId,
    email: email ?? "",
    role: (data?.role as Role) ?? "client",
    name: (data?.full_name as string | null) ?? null,
  });
}

function start() {
  if (started) return;
  started = true;
  const supabase = getBrowserSupabase();
  if (!supabase) return;
  supabase.auth.getUser().then(({ data }) => load(data.user?.id, data.user?.email));
  supabase.auth.onAuthStateChange((_event, session) => {
    // Defer: Supabase recommends not awaiting other calls inside this callback.
    setTimeout(() => load(session?.user.id, session?.user.email), 0);
  });
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

const SERVER_STATE: Viewer = isSupabaseConfigured ? { status: "loading" } : { status: "demo" };

export function useViewer(): Viewer {
  useEffect(start, []);
  return useSyncExternalStore(subscribe, () => state, () => SERVER_STATE);
}

export async function signOut() {
  await getBrowserSupabase()?.auth.signOut();
}
