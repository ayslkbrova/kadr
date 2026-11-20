"use client";

import Image from "next/image";
import { useState } from "react";
import { unsplashLoader } from "@/lib/image-loader";
import { cn } from "@/lib/utils";

/**
 * Every photograph on the site goes through here: Unsplash images resize on
 * Unsplash's CDN, and a failed load degrades to a toned frame with its caption
 * instead of a broken-image icon.
 */
export function Photo({
  src,
  alt,
  sizes = "(max-width: 768px) 100vw, 50vw",
  priority,
  className,
  imgClassName,
}: {
  src: string;
  alt: string;
  sizes?: string;
  priority?: boolean;
  className?: string;
  imgClassName?: string;
}) {
  const [failed, setFailed] = useState(false);
  const isUnsplash = src.startsWith("https://images.unsplash.com/");
  const isLocal = src.startsWith("data:") || src.startsWith("blob:");

  return (
    <div className={cn("relative overflow-hidden bg-paper-deep", className)}>
      {failed ? (
        <div className="absolute inset-0 flex items-end bg-[linear-gradient(160deg,#cfccc6,#a9a49c)] p-4">
          <span className="text-xs text-ink/70">{alt}</span>
        </div>
      ) : (
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          loader={isUnsplash ? unsplashLoader : undefined}
          unoptimized={isLocal}
          onError={() => setFailed(true)}
          className={cn("object-cover", imgClassName)}
        />
      )}
    </div>
  );
}
