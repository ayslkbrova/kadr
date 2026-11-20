import type { Metadata } from "next";
import { FavoritesView } from "@/components/photographer/favorites-view";
import { getCatalog } from "@/lib/data/catalog";

export const metadata: Metadata = { title: "Saved" };
export const revalidate = 60;

export default async function FavoritesPage() {
  const catalog = await getCatalog();
  return <FavoritesView photographers={catalog.photographers} images={catalog.images} />;
}
