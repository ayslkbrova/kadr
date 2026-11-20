"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { Heart } from "lucide-react";
import { Photo } from "@/components/site/photo";
import { FavoriteButton } from "@/components/search/favorite-button";
import { useFavorites } from "@/lib/store/favorites";
import { categoryLabel } from "@/lib/data/photographers";
import type { Photographer, PortfolioImage } from "@/lib/types";
import { formatAZN } from "@/lib/utils";

const noop = () => () => {};

export function FavoritesView({ photographers, images }: { photographers: Photographer[]; images: PortfolioImage[] }) {
  const { ids } = useFavorites();
  const hydrated = useSyncExternalStore(noop, () => true, () => false);
  const saved = photographers.filter((p) => ids.includes(p.id));
  const imageById = new Map(images.map((i) => [i.id, i]));

  return (
    <div className="container-wide py-14 sm:py-20">
      <h1 className="display-lg">Saved photographers</h1>
      <p className="mt-3 max-w-lg text-graphite">
        Signed in, your list is saved to your account. Signed out, it stays on this device.
      </p>

      {hydrated && saved.length === 0 && (
        <div className="mt-14 border-t border-rule pt-14">
          <Heart className="size-6 text-graphite" aria-hidden />
          <h2 className="display-md mt-4">Nothing saved yet</h2>
          <p className="mt-3 max-w-md text-graphite">
            Tap the heart on any photographer to keep them here while you compare.
          </p>
          <Link href="/search" className="mt-6 inline-flex h-11 items-center rounded-sm bg-ink px-5 text-sm text-paper">
            Search by look
          </Link>
        </div>
      )}

      {saved.length > 0 && (
        <ul className="mt-12 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {saved.map((p) => {
            const cover = imageById.get(p.coverImageId);
            return (
              <li key={p.id}>
                <Link href={`/photographers/${p.slug}`} className="group block">
                  <Photo src={cover?.src ?? ""} alt={cover?.alt ?? p.name} sizes="(max-width:640px) 100vw, 33vw" className="aspect-[4/5]" />
                </Link>
                <div className="mt-4 flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-display text-2xl italic">
                      <Link href={`/photographers/${p.slug}`} className="hover:underline hover:underline-offset-4">
                        {p.name}
                      </Link>
                    </h2>
                    <p className="meta mt-1">
                      {p.categories.map(categoryLabel).join(", ")}, {p.district}, from {formatAZN(p.priceFrom)}
                    </p>
                  </div>
                  <FavoriteButton photographerId={p.id} name={p.name} />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
