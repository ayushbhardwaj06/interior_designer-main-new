import type { Metadata } from "next";
import { Suspense } from "react";

import ProductsListing from "@/components/products/products-listing";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  alternates: { canonical: "/products-services" },
  title: "Products & Services",
  description:
    "Browse Kalptaru Design Studio products by category — residential interiors, commercial interiors, modular kitchens, space planning and renovations.",
};

/** Listing data comes from TanStack hooks in the client component. */
export default function ProductsAndServicesPage() {
  return (
    <Suspense
      fallback={
        <section className="w-full bg-cream px-4 py-10" aria-hidden="true">
          <div className="container mx-auto flex flex-col gap-4">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-10 w-72" />
            <Skeleton className="h-8 w-56 rounded-full" />
            <Skeleton className="aspect-[16/7] w-full" />
          </div>
        </section>
      }
    >
      <ProductsListing />
    </Suspense>
  );
}
