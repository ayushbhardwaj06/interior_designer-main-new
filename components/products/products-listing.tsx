"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { PiArrowUpRight, PiMapPinLine, PiTag } from "react-icons/pi";

import { usePublicCategories } from "@/hooks/use-category";
import { usePublicProducts } from "@/hooks/use-product";
import ProductEnquiry from "@/components/products/product-enquiry";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

/**
 * Public products listing with category pill filter. Data comes from
 * TanStack hooks (`usePublicCategories` / `usePublicProducts`) — cached
 * per selected category, refetched when stale, no direct queries here.
 */

export default function ProductsListing() {
  const searchParams = useSearchParams();
  const selectedSlug = searchParams.get("category") ?? undefined;

  const categoriesQuery = usePublicCategories();
  const categories = categoriesQuery.data ?? [];
  const selectedCategory =
    categories.find((category) => category.slug === selectedSlug) ?? null;

  const productsQuery = usePublicProducts(selectedCategory?.id);
  const products = productsQuery.data ?? [];
  const isLoading = categoriesQuery.isLoading || productsQuery.isLoading;
  const isError = categoriesQuery.isError || productsQuery.isError;

  const pillClass = (active: boolean) =>
    cn(
      "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors sm:text-sm",
      active
        ? "border-sage-deep bg-sage-deep text-cream"
        : "border-ink/15 bg-parchment text-ink hover:border-brass/60 hover:text-brass",
    );

  return (
    <section className="w-full bg-cream px-4 py-10">
      <div className="container mx-auto">
        <header className="max-w-3xl">
          <p className="flex items-center gap-3 text-[0.6875rem] uppercase tracking-[0.3em] text-muted-foreground">
            <span className="h-px w-8 bg-brass" aria-hidden="true" />
            Products &amp; services
          </p>

          <h1 className="mt-4 font-display text-3xl leading-[1.05] tracking-[-0.02em] text-balance text-ink sm:text-4xl">
            Pick a category,{" "}
            <em className="italic text-brass">see the products.</em>
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground text-pretty">
            Tap a small category below — its products open right here, under
            the list.
          </p>
        </header>

        {/* Small category pills */}
        <nav aria-label="Filter products by category" className="mt-5">
          {categoriesQuery.isLoading ? (
            <ul className="flex flex-wrap items-center gap-2" aria-hidden="true">
              {[0, 1, 2, 3].map((index) => (
                <li key={index}>
                  <Skeleton className="h-8 w-24 rounded-full" />
                </li>
              ))}
            </ul>
          ) : (
            <ul className="flex flex-wrap items-center gap-2">
              <li>
                <Link
                  href="/products-services"
                  aria-current={selectedCategory ? undefined : "page"}
                  className={pillClass(!selectedCategory)}
                >
                  <PiTag className="size-3.5" aria-hidden="true" />
                  All products
                </Link>
              </li>
              {categories.map((category) => {
                const active = category.slug === selectedCategory?.slug;

                return (
                  <li key={category.id}>
                    <Link
                      href={`/products-services?category=${category.slug}`}
                      aria-current={active ? "page" : undefined}
                      className={pillClass(active)}
                    >
                      {category.name}
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </nav>

        {/* Listing under the categories */}
        <section aria-live="polite" className="mt-6">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h2 className="font-display text-xl tracking-[-0.01em] text-ink sm:text-2xl">
              {selectedCategory ? (
                <>
                  {selectedCategory.name}{" "}
                  <span className="text-base font-normal text-muted-foreground">
                    · {products.length}{" "}
                    {products.length === 1 ? "product" : "products"}
                  </span>
                </>
              ) : (
                <>
                  All products{" "}
                  <span className="text-base font-normal text-muted-foreground">
                    · {products.length}{" "}
                    {products.length === 1 ? "product" : "products"}
                  </span>
                </>
              )}
            </h2>

            <Link
              href="/categories"
              className="group inline-flex items-center gap-1 text-sm font-medium text-ink underline decoration-brass decoration-2 underline-offset-4 transition-colors hover:text-brass"
            >
              View all categories
              <PiArrowUpRight
                aria-hidden="true"
                className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </Link>

            {selectedCategory ? (
              <ProductEnquiry
                kind="Category"
                title={selectedCategory.name}
                categoryId={selectedCategory.id}
                size="default"
              />
            ) : null}
          </div>

          {selectedCategory?.description ? (
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
              {selectedCategory.description}
            </p>
          ) : null}

          {productsQuery.isLoading ? (
            <ul
              className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
              aria-hidden="true"
            >
              {[0, 1, 2].map((index) => (
                <li
                  key={index}
                  className="overflow-hidden rounded-2xl border border-ink/10 bg-parchment"
                >
                  <Skeleton className="aspect-[16/7] w-full rounded-none" />
                  <div className="flex flex-col gap-3 p-4">
                    <Skeleton className="h-5 w-2/3" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-8 w-1/2" />
                  </div>
                </li>
              ))}
            </ul>
          ) : isError ? (
            <div className="mt-6 flex flex-col items-center gap-3 rounded-2xl border border-ink/10 bg-parchment px-6 py-10 text-center">
              <p className="font-medium text-ink">Couldn't load products</p>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  void categoriesQuery.refetch();
                  void productsQuery.refetch();
                }}
              >
                Try again
              </Button>
            </div>
          ) : products.length > 0 ? (
            <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((product) => (
                <li
                  key={product.id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-ink/10 bg-parchment transition-all hover:-translate-y-0.5 hover:border-brass/50 hover:shadow-[0_16px_36px_rgba(27,24,20,0.08)]"
                >
                  <span className="block aspect-[16/7] overflow-hidden bg-muted/40">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={product.imageUrl}
                      alt={product.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </span>

                  <span className="flex flex-1 flex-col p-4">
                    <span className="flex items-center justify-between gap-2">
                      <span className="font-display text-lg tracking-[-0.01em] text-ink">
                        {product.title}
                      </span>
                    </span>

                    <span className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                      <span className="inline-flex items-center rounded-full bg-muted px-2 py-0.5 font-medium text-ink-soft">
                        {product.categoryName}
                      </span>
                      {product.location ? (
                        <span className="inline-flex items-center gap-1">
                          <PiMapPinLine
                            className="size-3.5 text-brass"
                            aria-hidden="true"
                          />
                          {product.location}
                        </span>
                      ) : null}
                    </span>

                    {product.description ? (
                      <span className="mt-2.5 line-clamp-3 text-sm leading-6 text-ink-soft">
                        {product.description}
                      </span>
                    ) : null}

                    <span className="mt-auto block pt-4">
                      <ProductEnquiry
                        kind="Product"
                        title={product.title}
                        categoryName={product.categoryName}
                        productId={product.id}
                        categoryId={product.categoryId}
                      />
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-6 flex flex-col items-center gap-2 rounded-2xl border border-ink/10 bg-parchment px-6 py-10 text-center">
              <p className="font-medium text-ink">No products here yet</p>
              <p className="max-w-sm text-sm leading-6 text-muted-foreground">
                {selectedCategory
                  ? `Products for ${selectedCategory.name} are coming soon.`
                  : "Products are coming soon."}{" "}
                Tell us about your space and we will take it from there.
              </p>
              <Link
                href="/contact"
                className={buttonVariants({ size: "lg", className: "mt-3" })}
              >
                Start a conversation
                <PiArrowUpRight aria-hidden="true" />
              </Link>
            </div>
          )}

          {products.length > 0 && !isLoading ? (
            <div className="mt-6 flex justify-center">
              <Link href="/contact" className={buttonVariants({ size: "lg" })}>
                Enquire now
                <PiArrowUpRight aria-hidden="true" />
              </Link>
            </div>
          ) : null}
        </section>
      </div>
    </section>
  );
}
