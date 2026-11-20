"use client";

import type { ReferenceAnalysis } from "@/lib/types";

/** Hands the analysed reference image from /search to /search/results. */
const KEY = "kadr:reference";

export function saveReference(ref: ReferenceAnalysis) {
  try {
    window.sessionStorage.setItem(KEY, JSON.stringify(ref));
    return true;
  } catch {
    return false;
  }
}

export function loadReference(): ReferenceAnalysis | null {
  try {
    const raw = window.sessionStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as ReferenceAnalysis) : null;
  } catch {
    return null;
  }
}
