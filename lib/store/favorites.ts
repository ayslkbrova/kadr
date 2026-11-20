"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";
import { getBrowserSupabase } from "@/lib/supabase/client";
import { useViewer } from "@/lib/supabase/use-viewer";

/**
 * Saved photographers.
 * - Signed out: kept in this browser (localStorage).
 * - Signed in: stored in the `favorites` table; anything saved while signed out
 *   is merged into the account on first sign-in.
 */
const KEY = "kadr:favorites";
const listeners = new Set<() => void>();
let cache: string[] | null = null;
let accountId: string | null = null;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function readLocal(): string[] {
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

function read(): string[] {
  cache ??= readLocal();
  return cache;
}

function emit(next: string[]) {
  cache = next;
  if (!accountId) {
    try {
      window.localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* storage unavailable: keep in memory for this visit */
    }
  }
  listeners.forEach((l) => l());
}

async function attachAccount(userId: string | null) {
  if (userId === accountId) return;
  accountId = userId;
  const supabase = getBrowserSupabase();
  if (!supabase || !userId) {
    emit(readLocal());
    return;
  }
  const local = readLocal().filter((id) => UUID.test(id));
  if (local.length) {
    await supabase
      .from("favorites")
      .upsert(local.map((photographer_id) => ({ client_id: userId, photographer_id })), { ignoreDuplicates: true });
    try {
      window.localStorage.removeItem(KEY);
    } catch {}
  }
  const { data } = await supabase.from("favorites").select("photographer_id").eq("client_id", userId);
  if (accountId === userId) emit((data ?? []).map((r) => r.photographer_id as string));
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY && !accountId) {
      cache = null;
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

const EMPTY: string[] = [];

export function useFavorites() {
  const viewer = useViewer();
  const userId = viewer.status === "signed-in" ? viewer.id : null;
  const settled = viewer.status !== "loading";

  useEffect(() => {
    if (settled) void attachAccount(userId);
  }, [userId, settled]);

  const ids = useSyncExternalStore(subscribe, read, () => EMPTY);

  const toggle = useCallback((id: string) => {
    const current = read();
    const removing = current.includes(id);
    emit(removing ? current.filter((x) => x !== id) : [...current, id]);

    const supabase = getBrowserSupabase();
    if (supabase && accountId && UUID.test(id)) {
      const req = removing
        ? supabase.from("favorites").delete().eq("client_id", accountId).eq("photographer_id", id)
        : supabase.from("favorites").insert({ client_id: accountId, photographer_id: id });
      void req.then(({ error }) => {
        if (error) emit(removing ? [...read(), id] : read().filter((x) => x !== id)); // roll back
      });
    }
  }, []);

  const has = useCallback((id: string) => ids.includes(id), [ids]);
  return { ids, toggle, has };
}
