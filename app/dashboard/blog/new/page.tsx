import type { Metadata } from "next";
import Link from "next/link";
import { PiArrowLeft } from "react-icons/pi";

import BlogForm from "@/components/blog/blog-form";

export const metadata: Metadata = {
  title: "Add post",
  description: "Write and publish a new article for the studio website.",
  robots: { index: false, follow: false },
};

export default function NewBlogPostPage() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <Link
          href="/dashboard/blog"
          className="group inline-flex w-fit items-center gap-1.5 text-sm font-medium text-ink underline decoration-brass decoration-2 underline-offset-4 transition-colors hover:text-brass"
        >
          <PiArrowLeft
            aria-hidden="true"
            className="transition-transform group-hover:-translate-x-0.5"
          />
          All posts
        </Link>
        <h1 className="mt-2 font-display text-3xl tracking-tight text-ink">
          Write a new post
        </h1>
        <p className="text-sm text-ink-soft">
          Drafts stay private. Publish when it&apos;s ready — it appears on
          /blog straight away.
        </p>
      </div>

      <BlogForm />
    </div>
  );
}
