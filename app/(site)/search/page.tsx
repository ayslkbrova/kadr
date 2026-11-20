import type { Metadata } from "next";
import { Suspense } from "react";
import { SearchStudio } from "@/components/search/search-studio";

export const metadata: Metadata = { title: "Search by look" };

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="container-wide min-h-[60vh] py-20" />}>
      <SearchStudio />
    </Suspense>
  );
}
