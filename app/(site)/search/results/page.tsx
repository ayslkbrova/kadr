import type { Metadata } from "next";
import { Suspense } from "react";
import { ResultsView } from "@/components/search/results-view";

export const metadata: Metadata = { title: "Results" };

export default function ResultsPage() {
  return (
    <Suspense fallback={<div className="container-wide min-h-[60vh] py-16" />}>
      <ResultsView />
    </Suspense>
  );
}
