import type { Metadata } from "next";

import GalleryListing from "@/components/gallery/gallery-listing";

export const metadata: Metadata = {
  alternates: { canonical: "/gallery" },
  title: "Gallery",
  description:
    "A gallery of spaces by Kalptaru Design Studio — homes, kitchens, workplaces and renovations across Ghaziabad and Delhi NCR.",
};

/** Gallery images come from `useGalleryImages` (TanStack) in the client component. */
export default function GalleryPage() {
  return <GalleryListing />;
}
