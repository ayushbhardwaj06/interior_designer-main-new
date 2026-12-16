import type { Metadata } from "next";

import BlogListing from "@/components/blog/blog-listing";

export const metadata: Metadata = {
  alternates: { canonical: "/blog" },
  title: "Blog",
  description:
    "Notes from the Kalptaru Design Studio — interior design ideas, materials and lessons for homes and workplaces in Ghaziabad and Delhi NCR.",
};

/** Article data comes from TanStack hooks in the client component. */
export default function BlogPage() {
  return <BlogListing />;
}
