import type { Metadata } from "next";
import { FavoritesView } from "@/components/photographer/favorites-view";

export const metadata: Metadata = { title: "Saved" };

export default function FavoritesPage() {
  return <FavoritesView />;
}
