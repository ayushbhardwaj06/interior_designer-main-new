"use client";

import Image from "next/image";
import Link from "next/link";
import { PiArrowLeft, PiArrowUpRight } from "react-icons/pi";

import { usePublicBlogPost } from "@/hooks/use-blog";
import { hasHtmlTags } from "@/lib/blog-content";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

/**
 * One published article, fetched by slug through `usePublicBlogPost`
 * (TanStack). Drafts and unknown slugs resolve to the not-found state.
 */

const dateFormatter = new Intl.DateTimeFormat("en-IN", {
  day: "2-digit",
  month: "short",
  year: "numeric",
});

function ArticleBlocks({ content }: { content: string }) {
  // Rich-text posts store HTML (admin-authored in the dashboard editor,
  // so rendering it directly is safe); legacy plain-text posts fall
  // back to paragraph splitting as before.
  if (hasHtmlTags(content)) {
    return (
      <div
        className="blog-article-content"
        // Admin-authored HTML from the Tiptap editor only.
        dangerouslySetInnerHTML={{ __html: content }}
      />
    );
  }

  const blocks = content
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean);

  return (
    <div className="flex flex-col gap-5">
      {blocks.map((block, index) => {
        if (block.startsWith("## ")) {
          return (
            <h2
              key={index}
              className="mt-6 font-display text-2xl tracking-[-0.01em] text-ink"
            >
              {block.slice(3).trim()}
            </h2>
          );
        }

        return (
          <p
            key={index}
            className="text-base leading-8 whitespace-pre-line text-ink-soft"
          >
            {block}
          </p>
        );
      })}
    </div>
  );
}

export default function BlogArticle({ slug }: { slug: string }) {
  const { data: post, isLoading, isError, refetch } = usePublicBlogPost(slug);

  return (
    <section className="w-full bg-cream px-4 py-10">
      <div className="container mx-auto">
        <Link
          href="/blog"
          className="group inline-flex items-center gap-1.5 text-sm font-medium text-ink underline decoration-brass decoration-2 underline-offset-4 transition-colors hover:text-brass"
        >
          <PiArrowLeft
            aria-hidden="true"
            className="transition-transform group-hover:-translate-x-0.5"
          />
          All articles
        </Link>

        {isLoading ? (
          <div className="mt-8 flex flex-col gap-4" aria-hidden="true">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-12 w-4/5" />
            <Skeleton className="h-6 w-2/3" />
            <Skeleton className="mt-4 aspect-[16/9] w-full rounded-2xl" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/5" />
          </div>
        ) : isError ? (
          <div className="mt-8 flex flex-col items-center gap-3 rounded-2xl border border-ink/10 bg-parchment px-6 py-10 text-center">
            <p className="font-medium text-ink">Couldn't load this article</p>
            <Button
              type="button"
              variant="outline"
              onClick={() => void refetch()}
            >
              Try again
            </Button>
          </div>
        ) : !post ? (
          <div className="mt-8 flex flex-col items-center gap-3 rounded-2xl border border-ink/10 bg-parchment px-6 py-10 text-center">
            <p className="font-medium text-ink">Article not found</p>
            <p className="max-w-sm text-sm leading-6 text-muted-foreground">
              This article may have moved, or is still a draft. Browse the blog
              instead.
            </p>
            <Link
              href="/blog"
              className={buttonVariants({
                variant: "outline",
                size: "lg",
                className: "mt-2",
              })}
            >
              Back to all articles
            </Link>
          </div>
        ) : (
          <article>
            <header className="mt-8">
              <p className="flex items-center gap-3 text-[0.6875rem] uppercase tracking-[0.3em] text-muted-foreground">
                <span className="h-px w-8 bg-brass" aria-hidden="true" />
                Blog
                {post.publishedAt ? (
                  <time dateTime={post.publishedAt}>
                    · {dateFormatter.format(new Date(post.publishedAt))}
                  </time>
                ) : null}
              </p>

              <h1 className="mt-4 font-display text-3xl leading-[1.08] tracking-[-0.02em] text-balance text-ink sm:text-4xl">
                {post.title}
              </h1>

              {post.excerpt ? (
                <p className="mt-4 font-display text-lg leading-7 text-ink-soft italic">
                  {post.excerpt}
                </p>
              ) : null}
            </header>

            {post.coverImage ? (
              <div className="relative mt-8 aspect-[16/9] overflow-hidden rounded-2xl border border-ink/10 bg-muted/40">
                <Image
                  src={post.coverImage}
                  alt={post.title}
                  fill
                  priority
                  sizes="(min-width: 768px) 768px, 100vw"
                  className="object-cover"
                />
              </div>
            ) : null}

            <div className="mt-8">
              <ArticleBlocks content={post.content} />
            </div>

            <footer className="mt-12 border-t border-brass/40 pt-8">
              <h2 className="font-display text-2xl tracking-[-0.01em] text-ink">
                Have a space in mind?
              </h2>
              <p className="mt-2 max-w-lg text-sm leading-6 text-muted-foreground">
                Tell us about your rooms and what you would like them to become
                — we will take it from there.
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <Link
                  href="/contact"
                  className={buttonVariants({ size: "lg" })}
                >
                  Start a conversation
                  <PiArrowUpRight aria-hidden="true" />
                </Link>
                <Link
                  href="/products-services"
                  className={buttonVariants({
                    variant: "outline",
                    size: "lg",
                  })}
                >
                  Browse products &amp; services
                </Link>
              </div>
            </footer>
          </article>
        )}
      </div>
    </section>
  );
}
