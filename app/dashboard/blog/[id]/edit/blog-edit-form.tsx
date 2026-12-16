"use client";

import Link from "next/link";
import { PiArrowLeft } from "react-icons/pi";

import BlogForm from "@/components/blog/blog-form";
import { useBlogPost } from "@/hooks/use-blog";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

/**
 * Edit-page body: fetches the single post by id (TanStack) and only
 * mounts the shared form once it has loaded, so the rich-text editor
 * starts from the stored content. Unknown ids get a not-found state.
 */
export default function BlogEditForm({ id }: { id: string }) {
  const { data: post, isPending, isError, refetch } = useBlogPost(id);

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
          {post ? `Edit “${post.title}”` : "Edit post"}
        </h1>
        <p className="text-sm text-ink-soft">
          Update this article, or move it between draft and published.
        </p>
      </div>

      {isPending ? (
        <div className="flex flex-col gap-4" aria-hidden="true">
          <div className="grid gap-4 sm:grid-cols-2">
            <Skeleton className="h-9 w-full" />
            <Skeleton className="h-9 w-full" />
          </div>
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-72 w-full" />
        </div>
      ) : isError ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-ink/10 bg-parchment px-6 py-10 text-center">
          <p className="font-medium text-ink">Couldn&apos;t load this post</p>
          <Button
            type="button"
            variant="outline"
            onClick={() => void refetch()}
          >
            Try again
          </Button>
        </div>
      ) : !post ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-ink/10 bg-parchment px-6 py-10 text-center">
          <p className="font-medium text-ink">Post not found</p>
          <p className="max-w-sm text-sm leading-6 text-muted-foreground">
            This post may have been deleted. Browse the blog dashboard
            instead.
          </p>
          <Link
            href="/dashboard/blog"
            className={buttonVariants({ variant: "outline", size: "lg", className: "mt-2" })}
          >
            Back to all posts
          </Link>
        </div>
      ) : (
        <BlogForm initialPost={post} />
      )}
    </div>
  );
}
