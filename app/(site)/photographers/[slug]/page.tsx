import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProfileView } from "@/components/photographer/profile-view";
import { getCatalogPhotographer } from "@/lib/data/catalog";

type Props = { params: Promise<{ slug: string }> };

export const revalidate = 60;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const found = await getCatalogPhotographer(slug);
  return found
    ? { title: `${found.photographer.name}, photographer in Baku`, description: found.photographer.tagline }
    : {};
}

export default async function PhotographerPage({ params }: Props) {
  const { slug } = await params;
  const found = await getCatalogPhotographer(slug);
  if (!found) notFound();
  return <ProfileView photographer={found.photographer} images={found.images} source={found.source} />;
}
