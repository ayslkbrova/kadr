"use client";

import type { ReferenceAnalysis, StyleAttributes } from "@/lib/types";

export const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

export function validateImageFile(file: File): string | null {
  if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
    return "Use a JPG, PNG or WebP image.";
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return `This image is ${(file.size / 1024 / 1024).toFixed(1)} MB. The limit is 10 MB.`;
  }
  return null;
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("This file couldn't be read as an image."));
    };
    img.src = url;
  });
}

const hex = (r: number, g: number, b: number) =>
  `#${[r, g, b].map((v) => Math.round(v).toString(16).padStart(2, "0")).join("")}`;

/**
 * Demo-mode reading of a reference photo, done entirely in the browser.
 * It measures tone and colour only — it does not understand content.
 * Phase 3 replaces this with a CLIP image embedding computed server-side.
 */
export async function analyzeReference(file: File): Promise<ReferenceAnalysis> {
  const img = await loadImage(file);

  // Small preview that fits comfortably in sessionStorage.
  const previewScale = Math.min(1, 640 / Math.max(img.width, img.height));
  const pc = document.createElement("canvas");
  pc.width = Math.round(img.width * previewScale);
  pc.height = Math.round(img.height * previewScale);
  pc.getContext("2d")!.drawImage(img, 0, 0, pc.width, pc.height);
  const previewUrl = pc.toDataURL("image/jpeg", 0.8);

  // Tiny sample for statistics.
  const S = 64;
  const c = document.createElement("canvas");
  c.width = S;
  c.height = S;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0, S, S);
  const { data } = ctx.getImageData(0, 0, S, S);

  let lumSum = 0;
  let lumSq = 0;
  let satSum = 0;
  let warmSum = 0;
  const buckets = new Map<number, { r: number; g: number; b: number; n: number }>();
  const n = S * S;

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i] / 255;
    const g = data[i + 1] / 255;
    const b = data[i + 2] / 255;
    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const sat = max === 0 ? 0 : (max - min) / max;
    lumSum += lum;
    lumSq += lum * lum;
    satSum += sat;
    warmSum += (r - b) * sat;

    const key = ((data[i] >> 5) << 6) | ((data[i + 1] >> 5) << 3) | (data[i + 2] >> 5);
    const bucket = buckets.get(key) ?? { r: 0, g: 0, b: 0, n: 0 };
    bucket.r += data[i];
    bucket.g += data[i + 1];
    bucket.b += data[i + 2];
    bucket.n += 1;
    buckets.set(key, bucket);
  }

  const luminance = lumSum / n;
  const contrast = Math.min(1, Math.sqrt(Math.max(0, lumSq / n - luminance ** 2)) * 3);
  const saturation = satSum / n;
  const warmth = Math.max(-1, Math.min(1, (warmSum / n) * 6));

  const swatches = [...buckets.values()]
    .sort((a, b) => b.n - a.n)
    .slice(0, 5)
    .map((bk) => hex(bk.r / bk.n, bk.g / bk.n, bk.b / bk.n));

  return {
    previewUrl,
    swatches,
    luminance,
    contrast,
    saturation,
    warmth,
    attributes: attributesFromTone({ luminance, contrast, saturation, warmth }),
  };
}

export function attributesFromTone(t: {
  luminance: number;
  contrast: number;
  saturation: number;
  warmth: number;
}): Partial<StyleAttributes> {
  const palette: string[] = [];
  const lighting: string[] = [];
  const mood: string[] = [];

  if (t.saturation < 0.08) palette.push("monochrome");
  else {
    if (t.warmth > 0.12) palette.push("warm");
    else if (t.warmth < -0.08) palette.push("cool");
    else palette.push("neutral");
    if (t.saturation > 0.45) palette.push("vibrant");
    else if (t.saturation < 0.25) palette.push("muted");
  }

  if (t.luminance > 0.62) {
    lighting.push("high-key");
    mood.push("airy");
  } else if (t.luminance < 0.32) {
    lighting.push("low-key");
    mood.push("moody");
  } else {
    lighting.push("natural");
  }
  if (t.contrast > 0.75) mood.push("dramatic");
  else if (t.contrast < 0.4) mood.push("calm");
  if (t.warmth > 0.25 && t.luminance > 0.35) lighting.push("golden-hour");

  return { palette, lighting, mood };
}
