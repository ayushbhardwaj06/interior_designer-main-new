"use client";

import Link from "next/link";
import { PiArrowUpRight, PiImages, PiTag } from "react-icons/pi";

import { usePublicCategories } from "@/hooks/use-category";
import ProductEnquiry from "@/components/products/product-enquiry";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

/**
 * Public categories grid. Data comes from `usePublicCategories` (TanStack):
 * cached on the client and refetched when stale — no direct queries here.
 */

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export default function CategoriesListing() {
  const { data, isLoading, isError, refetch } = usePublicCategories();
  const categories = data ?? [];

  return (
    <section className="w-full bg-cream px-4 py-10">
      <div className="container mx-auto">
        <header className="max-w-3xl">
          <p className="flex items-center gap-3 text-[0.6875rem] uppercase tracking-[0.3em] text-muted-foreground">
            <span className="h-px w-8 bg-brass" aria-hidden="true" />
            Browse by category
          </p>

          <h1 className="mt-4 font-display text-3xl leading-[1.05] tracking-[-0.02em] text-balance text-ink sm:text-4xl">
            Explore by <em className="italic text-brass">category.</em>
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground text-pretty">
            The topics and product types we showcase — from homes and kitchens
            to workplaces and renovations.
          </p>
        </header>

        {isLoading ? (
          <ul
            className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
            aria-hidden="true"
          >
            {[0, 1, 2].map((index) => (
              <li
                key={index}
                className="overflow-hidden rounded-2xl border border-ink/10 bg-parchment"
              >
                <Skeleton className="aspect-[16/7] w-full rounded-none" />
                <div className="flex flex-col gap-3 p-4">
                  <Skeleton className="h-5 w-1/2" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-1/3" />
                </div>
              </li>
            ))}
          </ul>
        ) : isError ? (
          <div className="mt-6 flex flex-col items-center gap-3 rounded-2xl border border-ink/10 bg-parchment px-6 py-10 text-center">
            <p className="font-medium text-ink">Couldn't load categories</p>
            <Button
              type="button"
              variant="outline"
              onClick={() => void refetch()}
            >
              Try again
            </Button>
          </div>
        ) : categories.length > 0 ? (
          <>
            <p className="mt-6 text-xs uppercase tracking-[0.2em] text-muted-foreground">
              {categories.length}{" "}
              {categories.length === 1 ? "category" : "categories"}
            </p>

            <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {categories.map((category) => (
                <li
                  key={category.id}
                  className="flex h-full flex-col overflow-hidden rounded-2xl border border-ink/10 bg-parchment transition-all hover:-translate-y-0.5 hover:border-brass/50 hover:shadow-[0_16px_36px_rgba(27,24,20,0.08)]"
                >
                  <Link
                    href={`/products-services?category=${category.slug}`}
                    className="group flex flex-1 flex-col"
                  >
                    {category.coverImage ? (
                      <span className="block aspect-[16/7] overflow-hidden bg-muted/40">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={category.coverImage}
                          alt=""
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </span>
                    ) : (
                      <span className="flex aspect-[16/7] items-center justify-center bg-muted/40 text-sage-deep">
                        <PiImages className="size-10" aria-hidden="true" />
                      </span>
                    )}

                    <span className="flex flex-1 flex-col p-4">
                      <span className="flex items-center justify-between gap-3">
                        <span
                          aria-hidden="true"
                          className="flex size-9 items-center justify-center rounded-full bg-brass/15 text-[0.65rem] font-semibold text-brass"
                        >
                          {initials(category.name)}
                        </span>
                        <PiArrowUpRight
                          aria-hidden="true"
                          className="size-5 shrink-0 text-brass opacity-0 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
                        />
                      </span>

                      <span className="mt-3 block font-display text-xl tracking-[-0.01em] text-ink">
                        {category.name}
                      </span>

                      <span className="mt-2 block text-sm leading-6 text-ink-soft">
                        {category.description ??
                          "No description yet — more on this soon."}
                      </span>

                      <span className="mt-auto flex items-center justify-between pt-5 text-xs text-muted-foreground">
                        <span>
                          {category.productCount}{" "}
                          {category.productCount === 1
                            ? "product"
                            : "products"}
                        </span>
                        <code className="rounded-md bg-muted px-1.5 py-0.5 font-mono">
                          {category.slug}
                        </code>
                      </span>
                    </span>
                  </Link>

                  <div className="border-t border-ink/10 px-4 py-3">
                    <ProductEnquiry
                      kind="Category"
                      title={category.name}
                      categoryId={category.id}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <div className="mt-6 flex flex-col items-center gap-3 rounded-2xl border border-ink/10 bg-parchment px-6 py-10 text-center">
            <span className="flex size-11 items-center justify-center rounded-full bg-sage/15 text-sage-deep">
              <PiTag className="size-5" aria-hidden="true" />
            </span>
            <div>
              <p className="font-medium text-ink">Categories are coming soon</p>
              <p className="mx-auto mt-1 max-w-sm text-sm leading-6 text-muted-foreground">
                We are organising our products by category. In the meantime,
                tell us about your space and we will take it from there.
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
