import type { Metadata } from "next";

import BlogEditForm from "./blog-edit-form";

export const metadata: Metadata = {
  title: "Edit post",
  description: "Update an article for the studio website.",
  robots: { index: false, follow: false },
};

type EditBlogPostPageProps = {
  params: Promise<{ id: string }>;
};

/** Post is fetched client-side by id via `useBlogPost` (TanStack). */
export default async function EditBlogPostPage({
  params,
}: EditBlogPostPageProps) {
  const { id } = await params;

  return <BlogEditForm id={id} />;
}
