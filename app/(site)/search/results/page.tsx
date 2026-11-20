import type { Metadata } from "next";
import { Suspense } from "react";
import { ResultsView } from "@/components/search/results-view";
import { getCatalog } from "@/lib/data/catalog";

export const metadata: Metadata = { title: "Results" };
export const revalidate = 60;

export default async function ResultsPage() {
  const catalog = await getCatalog();
  return (
    <Suspense fallback={<div className="container-wide min-h-[60vh] py-16" />}>
      <ResultsView catalog={catalog} />
    </Suspense>
  );
}
