"use client";

import Image from "next/image";
import Link from "next/link";
import { PiArrowRight, PiArrowUpRight, PiArticle } from "react-icons/pi";

import { usePublicBlogPosts } from "@/hooks/use-blog";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

/**
 * Public blog listing. Published posts come from `usePublicBlogPosts`
 * (TanStack) — cached on the client, refetched when stale.
 */

const dateFormatter = new Intl.DateTimeFormat("en-IN", {
  day: "2-digit",
  month: "short",
  year: "numeric",
});

export default function BlogListing() {
  const { data, isLoading, isError, refetch } = usePublicBlogPosts();
  const posts = data ?? [];

  return (
    <section className="w-full bg-cream px-4 py-10">
      <div className="container mx-auto">
        <header className="max-w-3xl">
          <p className="flex items-center gap-3 text-[0.6875rem] uppercase tracking-[0.3em] text-muted-foreground">
            <span className="h-px w-8 bg-brass" aria-hidden="true" />
            Blog
          </p>

          <h1 className="mt-4 font-display text-3xl leading-[1.05] tracking-[-0.02em] text-balance text-ink sm:text-4xl">
            Notes from <em className="italic text-brass">the studio.</em>
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground text-pretty">
            Ideas, materials and lessons from our design work — written for
            your home, not for awards.
          </p>
        </header>

        {isLoading ? (
          <ul
            className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
            aria-hidden="true"
          >
            {[0, 1, 2].map((index) => (
              <li
                key={index}
                className="overflow-hidden rounded-2xl border border-ink/10 bg-parchment"
              >
                <Skeleton className="aspect-[16/10] w-full rounded-none" />
                <div className="flex flex-col gap-3 p-5">
                  <Skeleton className="h-3 w-24" />
                  <Skeleton className="h-6 w-4/5" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-2/3" />
                </div>
              </li>
            ))}
          </ul>
        ) : isError ? (
          <div className="mt-8 flex flex-col items-center gap-3 rounded-2xl border border-ink/10 bg-parchment px-6 py-10 text-center">
            <p className="font-medium text-ink">Couldn't load articles</p>
            <Button
              type="button"
              variant="outline"
              onClick={() => void refetch()}
            >
              Try again
            </Button>
          </div>
        ) : posts.length > 0 ? (
          <>
            <p className="mt-6 text-xs uppercase tracking-[0.2em] text-muted-foreground">
              {posts.length} {posts.length === 1 ? "article" : "articles"}
            </p>

            <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {posts.map((post) => (
                <li key={post.id} className="h-full">
                  <Link
                    href={`/blog/${post.slug}`}
                    className="group flex h-full flex-col overflow-hidden rounded-2xl border border-ink/10 bg-parchment transition-all hover:-translate-y-0.5 hover:border-brass/50 hover:shadow-[0_16px_36px_rgba(27,24,20,0.08)]"
                  >
                    <span className="relative block aspect-[16/10] overflow-hidden bg-muted/40">
                      {post.coverImage ? (
                        <Image
                          src={post.coverImage}
                          alt={post.title}
                          fill
                          sizes="(min-width: 1024px) 384px, (min-width: 640px) 50vw, 100vw"
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <span className="flex h-full items-center justify-center text-sage-deep">
                          <PiArticle className="size-10" aria-hidden="true" />
                        </span>
                      )}
                    </span>

                    <span className="flex flex-1 flex-col p-5">
                      {post.publishedAt ? (
                        <time
                          dateTime={post.publishedAt}
                          className="text-xs tracking-[0.14em] text-brass uppercase"
                        >
                          {dateFormatter.format(new Date(post.publishedAt))}
                        </time>
                      ) : null}
                      <span className="mt-2 line-clamp-2 font-display text-xl leading-snug tracking-[-0.01em] text-ink">
                        {post.title}
                      </span>
                      {post.excerpt ? (
                        <span className="mt-2 line-clamp-3 text-sm leading-6 text-ink-soft">
                          {post.excerpt}
                        </span>
                      ) : null}
                      <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-medium text-ink">
                        Read article
                        <PiArrowRight
                          aria-hidden="true"
                          className="text-brass transition-transform group-hover:translate-x-0.5"
                        />
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <div className="mt-8 flex flex-col items-center gap-3 rounded-2xl border border-ink/10 bg-parchment px-6 py-10 text-center">
            <span className="flex size-11 items-center justify-center rounded-full bg-sage/15 text-sage-deep">
              <PiArticle className="size-5" aria-hidden="true" />
            </span>
            <div>
              <p className="font-medium text-ink">Articles coming soon</p>
              <p className="mx-auto mt-1 max-w-sm text-sm leading-6 text-muted-foreground">
                We are writing our first notes from the studio. In the
                meantime, tell us about your space and we will take it from
                there.
              </p>
            </div>
            <Link
              href="/contact"
              className={buttonVariants({ size: "lg", className: "mt-2" })}
            >
              Start a conversation
              <PiArrowUpRight aria-hidden="true" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
