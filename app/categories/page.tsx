import type { Metadata } from "next";

import CategoriesListing from "@/components/categories/categories-listing";

export const metadata: Metadata = {
  alternates: { canonical: "/categories" },
  title: "Categories",
  description:
    "Browse Kalptaru Design Studio's categories — residential interiors, commercial interiors, modular kitchens, space planning and renovations.",
};

/** Listing data comes from `usePublicCategories` (TanStack) in the client component. */
export default function CategoriesPage() {
  return <CategoriesListing />;
}
