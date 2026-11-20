"use client";

/**
 * Shrinks a photo in the browser before upload: longest side ≤ maxSide,
 * WebP when the browser can encode it (JPEG otherwise), EXIF orientation applied.
 * Keeps Supabase Storage (1 GB free) and egress (5 GB free) usage low.
 */
export async function resizeForUpload(file: File, maxSide = 1600, quality = 0.82) {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("This browser can't process images.");
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const encode = (type: string) =>
    new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));
  let blob = await encode("image/webp");
  if (!blob || blob.type !== "image/webp") blob = await encode("image/jpeg");
  if (!blob) throw new Error("The photo couldn't be converted for upload.");

  return { blob, width, height, extension: blob.type === "image/webp" ? "webp" : "jpg" };
}
