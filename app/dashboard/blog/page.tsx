import type { Metadata } from "next";

import BlogManager from "./blog-manager";

export const metadata: Metadata = {
  title: "Blog",
  description: "Write and publish articles for the studio website.",
  robots: { index: false, follow: false },
};

export default function BlogDashboardPage() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-display text-3xl tracking-tight text-ink">Blog</h1>
        <p className="text-sm text-ink-soft">
          Write articles for the studio — drafts stay private, published
          posts appear on the public blog.
        </p>
      </div>
      <BlogManager />
    </div>
  );
}
