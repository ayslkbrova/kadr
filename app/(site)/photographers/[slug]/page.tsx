import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProfileView } from "@/components/photographer/profile-view";
import { PHOTOGRAPHERS, getPhotographer } from "@/lib/data/photographers";
import { imagesFor } from "@/lib/data/portfolio";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return PHOTOGRAPHERS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = getPhotographer(slug);
  return p ? { title: `${p.name}, photographer in Baku`, description: p.tagline } : {};
}

export default async function PhotographerPage({ params }: Props) {
  const { slug } = await params;
  const photographer = getPhotographer(slug);
  if (!photographer || photographer.status !== "active") notFound();
  return <ProfileView photographer={photographer} images={imagesFor(photographer.id)} />;
}
