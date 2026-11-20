import { Suspense } from "react";
import type { Metadata } from "next";
import { ExploreClient } from "./explore-client";
import { ItemGridSkeleton } from "@/components/items/item-grid";

export const metadata: Metadata = { title: "Explore pre-loved clothes" };

export default function ExplorePage() {
  return (
    <Suspense fallback={<div className="container pt-40"><ItemGridSkeleton /></div>}>
      <ExploreClient />
    </Suspense>
  );
}
