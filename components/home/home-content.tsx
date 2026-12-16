"use client";

import Image from "next/image";
import Link from "next/link";
import { PiArrowUpRight, PiCheck, PiStarFill } from "react-icons/pi";

import { Reveal, Float } from "@/components/about/motion";
import CategorySwiper from "@/components/home/category-swiper";
import ProductSwiper from "@/components/home/product-swiper";
import GallerySwiper from "@/components/gallery/gallery-swiper";
import { usePublicCategories } from "@/hooks/use-category";
import { usePublicProducts } from "@/hooks/use-product";
import { useGalleryImages } from "@/hooks/use-media";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";

/**
 * Homepage sections that need live data (hero photos, category/product
 * carousels). All fetching goes through TanStack hooks — cached on the
 * client, refetched when stale, no direct queries in components.
 */

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="flex items-center gap-3 text-[0.6875rem] uppercase tracking-[0.3em] text-muted-foreground">
      <span className="h-px w-8 bg-brass" aria-hidden="true" />
      {children}
    </p>
  );
}

/** Arch artwork shown only if no product/category photo exists yet. */
function HeroFallbackArt() {
  return (
    <svg
      viewBox="0 0 420 480"
      className="h-full w-full"
      role="img"
      aria-label="Illustration of an arched living room"
    >
      <path d="M40 470V190A170 170 0 0 1 380 190v280Z" className="fill-parchment" />
      <path
        d="M40 470V190A170 170 0 0 1 380 190v280"
        fill="none"
        className="stroke-ink/15"
        strokeWidth="1.5"
      />
      <path
        d="M72 470V198a138 138 0 0 1 276 0v272"
        fill="none"
        className="stroke-brass"
        strokeWidth="1.5"
      />
      <circle cx="210" cy="190" r="36" className="fill-brass-soft opacity-70" />
      <path
        d="M72 350h276"
        fill="none"
        className="stroke-ink/20"
        strokeWidth="1.5"
        strokeDasharray="5 5"
      />
      <rect
        x="118"
        y="322"
        width="184"
        height="56"
        rx="14"
        className="fill-cream stroke-ink/30"
        strokeWidth="1.5"
      />
      <rect
        x="104"
        y="344"
        width="28"
        height="48"
        rx="12"
        className="fill-cream stroke-ink/30"
        strokeWidth="1.5"
      />
      <rect
        x="288"
        y="344"
        width="28"
        height="48"
        rx="12"
        className="fill-cream stroke-ink/30"
        strokeWidth="1.5"
      />
      <path d="M330 470h52l-7-34h-38l-7 34Z" className="fill-brass opacity-80" />
      <path
        d="M356 436c-4-22-14-36-30-44M356 436c1-24 10-40 24-50"
        fill="none"
        className="stroke-sage-deep"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="322" cy="388" r="9" className="fill-sage" />
      <circle cx="382" cy="382" r="9" className="fill-sage" />
    </svg>
  );
}

const heroPoints = [
  "Homes, workplaces, kitchens & renovations",
  "Concept to handover, under one roof",
  "Ghaziabad studio, working across Delhi NCR",
];

const steps = [
  {
    title: "Tell us about your space",
    description:
      "A short note, call or enquiry — where the space is and what you have in mind.",
  },
  {
    title: "First conversation & visit",
    description:
      "We talk through scope, timeline and budget, then see the room in person.",
  },
  {
    title: "Design & execution",
    description:
      "Layouts, materials and finishes drawn up — then built by one team.",
  },
  {
    title: "Final handover",
    description:
      "A finished space handed back, walked through with you, ready to live in.",
  },
];

function CardSkeletons({ tone = "cream" }: { tone?: "cream" | "parchment" }) {
  return (
    <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
      {[0, 1, 2].map((index) => (
        <li
          key={index}
          className={
            tone === "cream"
              ? "overflow-hidden rounded-2xl border border-ink/10 bg-cream"
              : "overflow-hidden rounded-2xl border border-ink/10 bg-parchment"
          }
        >
          <Skeleton className="aspect-[16/10] w-full rounded-none" />
          <div className="flex flex-col gap-3 p-5">
            <Skeleton className="h-5 w-2/3" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-1/3" />
          </div>
        </li>
      ))}
    </ul>
  );
}

function LoadError({
  title,
  onRetry,
}: {
  title: string;
  onRetry: () => void;
}) {
  return (
    <div className="mt-8 flex flex-col items-center gap-3 rounded-2xl border border-ink/10 bg-parchment px-6 py-10 text-center">
      <p className="font-medium text-ink">{title}</p>
      <Button type="button" variant="outline" onClick={onRetry}>
        Try again
      </Button>
    </div>
  );
}

export default function HomeContent() {
  const categoriesQuery = usePublicCategories();
  const productsQuery = usePublicProducts();
  const galleryQuery = useGalleryImages();

  const categories = categoriesQuery.data ?? [];
  const featuredProducts = (productsQuery.data ?? []).slice(0, 6);
  const galleryImages = (galleryQuery.data ?? []).slice(0, 8);

  // Prefer finished interiors for the hero over the newest product photo.
  const bySlug = (slug: string) =>
    categories.find((category) => category.slug === slug);
  const residentialCover = bySlug("residential-interiors")?.coverImage ?? null;
  const commercialCover = bySlug("commercial-interiors")?.coverImage ?? null;

  const heroMain =
    residentialCover ??
    commercialCover ??
    categories.find((category) => category.coverImage)?.coverImage ??
    featuredProducts[0]?.imageUrl ??
    null;
  const heroSmall =
    commercialCover ??
    categories.find(
      (category) => category.coverImage && category.coverImage !== heroMain,
    )?.coverImage ??
    featuredProducts[1]?.imageUrl ??
    null;

  return (
    <>
      {/* ------------------------------- Hero ------------------------------- */}
      <section className="w-full bg-cream px-4 pb-10 pt-6 md:pb-12 md:pt-8">
        <div className="container mx-auto grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
          <div className="max-w-2xl">
            <Reveal>
              <Eyebrow>Kalptaru Design Studio · Interior Design</Eyebrow>
            </Reveal>

            <Reveal delay={0.1}>
              <h1 className="mt-5 font-display text-4xl leading-[1.08] tracking-[-0.03em] text-balance text-ink sm:text-[2.75rem] lg:text-5xl">
                Spaces designed around{" "}
                <em className="italic text-brass">the way you live.</em>
              </h1>
            </Reveal>

            <Reveal delay={0.2}>
              <p className="mt-4 max-w-xl text-base leading-7 text-muted-foreground text-pretty">
                Interior design and space planning for homes and workplaces —
                from the first conversation to the final handover, by one studio
                in Ghaziabad.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  href="/products-services"
                  className={buttonVariants({ size: "lg" })}
                >
                  Browse products &amp; services
                  <PiArrowUpRight aria-hidden="true" />
                </Link>
                <Link
                  href="/contact"
                  className={buttonVariants({ variant: "outline", size: "lg" })}
                >
                  Start a conversation
                </Link>
              </div>

              <ul className="mt-6 flex flex-col gap-2">
                {heroPoints.map((point) => (
                  <li
                    key={point}
                    className="flex items-center gap-2.5 text-sm text-ink-soft"
                  >
                    <span
                      aria-hidden="true"
                      className="flex size-5 shrink-0 items-center justify-center rounded-full bg-sage-deep text-cream"
                    >
                      <PiCheck className="size-3" />
                    </span>
                    {point}
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>

          <Reveal delay={0.25} y={32}>
            <Float>
              <div className="relative mx-auto w-full max-w-md lg:max-w-[32rem]">
                <div
                  aria-hidden="true"
                  className="absolute -right-3 -top-4 size-20 rounded-full border border-brass/30 sm:-right-5"
                />
                <div className="relative aspect-[5/4] overflow-hidden rounded-b-3xl rounded-t-[8rem] border border-ink/10 bg-parchment shadow-[0_24px_50px_rgba(27,24,20,0.10)]">
                  {heroMain ? (
                    <Image
                      src={heroMain}
                      alt="Interior designed by Kalptaru Design Studio"
                      fill
                      priority
                      sizes="(min-width: 1024px) 520px, (min-width: 640px) 448px, 100vw"
                      className="object-cover"
                    />
                  ) : (
                    <div className="h-full w-full p-6">
                      <HeroFallbackArt />
                    </div>
                  )}
                </div>

                {heroSmall ? (
                  <div className="absolute -bottom-6 -left-4 hidden w-40 overflow-hidden rounded-2xl border-4 border-cream shadow-[0_16px_36px_rgba(27,24,20,0.16)] sm:block lg:-left-10 lg:w-48">
                    <div className="relative aspect-square">
                      <Image
                        src={heroSmall}
                        alt="Interior designed by Kalptaru Design Studio"
                        fill
                        sizes="192px"
                        className="object-cover"
                      />
                    </div>
                  </div>
                ) : null}

                <div className="absolute -top-3 left-4 flex items-center gap-2 rounded-full border border-ink/10 bg-white/90 py-1.5 pl-3 pr-4 shadow-[0_10px_24px_rgba(27,24,20,0.10)] backdrop-blur-sm lg:-left-6">
                  <PiStarFill className="size-4 text-brass" aria-hidden="true" />
                  <span className="text-xs font-medium text-ink">
                    Rated on Google
                  </span>
                </div>
              </div>
            </Float>
          </Reveal>
        </div>
      </section>

      {/* ---------------------------- Categories ---------------------------- */}
      <section
        aria-labelledby="home-categories-heading"
        className="w-full border-y border-ink/10 bg-parchment/60 px-4 py-14 md:py-20"
      >
        <div className="container mx-auto">
          <Reveal>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-xl">
                <Eyebrow>Explore</Eyebrow>
                <h2
                  id="home-categories-heading"
                  className="mt-4 font-display text-3xl tracking-[-0.02em] text-ink sm:text-4xl"
                >
                  Start with a <em className="italic text-brass">category.</em>
                </h2>
                <p className="mt-3 text-sm leading-6 text-muted-foreground text-pretty">
                  Homes, kitchens, workplaces and renovations — pick a category
                  to see its products.
                </p>
              </div>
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
            </div>
          </Reveal>

          {categoriesQuery.isLoading ? (
            <CardSkeletons tone="cream" />
          ) : categoriesQuery.isError ? (
            <LoadError
              title="Couldn't load categories"
              onRetry={() => void categoriesQuery.refetch()}
            />
          ) : categories.length > 0 ? (
            <Reveal delay={0.1} className="mt-8">
              <CategorySwiper
                categories={categories.slice(0, 6).map((category) => ({
                  id: category.id,
                  name: category.name,
                  slug: category.slug,
                  description: category.description,
                  coverImage: category.coverImage,
                  productCount: category.productCount,
                }))}
              />
            </Reveal>
          ) : (
            <Reveal>
              <div className="mt-8 flex flex-col items-center gap-3 rounded-2xl border border-ink/10 bg-cream px-6 py-10 text-center">
                <p className="font-medium text-ink">
                  Categories are coming soon
                </p>
                <p className="max-w-sm text-sm leading-6 text-muted-foreground">
                  We are organising our products by category. In the meantime,
                  tell us about your space and we will take it from there.
                </p>
                <Link
                  href="/contact"
                  className={buttonVariants({ size: "lg", className: "mt-2" })}
                >
                  Start a conversation
                  <PiArrowUpRight aria-hidden="true" />
                </Link>
              </div>
            </Reveal>
          )}
        </div>
      </section>

      {/* ------------------------- Featured products ------------------------ */}
      <section
        aria-labelledby="home-featured-heading"
        className="w-full bg-cream px-4 py-14 md:py-20"
      >
        <div className="container mx-auto">
          <Reveal>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-xl">
                <Eyebrow>Latest work</Eyebrow>
                <h2
                  id="home-featured-heading"
                  className="mt-4 font-display text-3xl tracking-[-0.02em] text-ink sm:text-4xl"
                >
                  Recent <em className="italic text-brass">products.</em>
                </h2>
                <p className="mt-3 text-sm leading-6 text-muted-foreground text-pretty">
                  A few of the latest pieces from the studio. Like something?
                  Enquire in under a minute.
                </p>
              </div>
              <Link
                href="/products-services"
                className="group inline-flex items-center gap-1 text-sm font-medium text-ink underline decoration-brass decoration-2 underline-offset-4 transition-colors hover:text-brass"
              >
                Browse all products
                <PiArrowUpRight
                  aria-hidden="true"
                  className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </Link>
            </div>
          </Reveal>

          {productsQuery.isLoading ? (
            <CardSkeletons tone="parchment" />
          ) : productsQuery.isError ? (
            <LoadError
              title="Couldn't load products"
              onRetry={() => void productsQuery.refetch()}
            />
          ) : featuredProducts.length > 0 ? (
            <Reveal delay={0.1} className="mt-8">
              <ProductSwiper
                products={featuredProducts.map((product) => ({
                  id: product.id,
                  title: product.title,
                  description: product.description,
                  imageUrl: product.imageUrl,
                  location: product.location,
                  categoryId: product.categoryId,
                  categoryName: product.categoryName,
                }))}
              />
            </Reveal>
          ) : (
            <Reveal>
              <div className="mt-8 flex flex-col items-center gap-3 rounded-2xl border border-ink/10 bg-parchment px-6 py-10 text-center">
                <p className="font-medium text-ink">Products are coming soon</p>
                <p className="max-w-sm text-sm leading-6 text-muted-foreground">
                  New work is on its way to this page. Tell us about your space
                  and we will take it from there.
                </p>
                <Link
                  href="/contact"
                  className={buttonVariants({ size: "lg", className: "mt-2" })}
                >
                  Start a conversation
                  <PiArrowUpRight aria-hidden="true" />
                </Link>
              </div>
            </Reveal>
          )}
        </div>
      </section>

      {/* ---------------------- Gallery preview carousel ---------------------- */}
      {galleryQuery.isLoading ||
      galleryQuery.isError ||
      galleryImages.length > 0 ? (
        <section
          aria-labelledby="home-gallery-heading"
          className="w-full border-y border-ink/10 bg-parchment/60 px-4 py-14 md:py-20"
        >
          <div className="container mx-auto">
            <Reveal>
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div className="max-w-xl">
                  <Eyebrow>Gallery</Eyebrow>
                  <h2
                    id="home-gallery-heading"
                    className="mt-4 font-display text-3xl tracking-[-0.02em] text-ink sm:text-4xl"
                  >
                    A look at our{" "}
                    <em className="italic text-brass">spaces.</em>
                  </h2>
                  <p className="mt-3 text-sm leading-6 text-muted-foreground text-pretty">
                    A few favourites from the studio gallery — swipe through,
                    then view them all.
                  </p>
                </div>
                <Link
                  href="/gallery"
                  className="group inline-flex items-center gap-1 text-sm font-medium text-ink underline decoration-brass decoration-2 underline-offset-4 transition-colors hover:text-brass"
                >
                  View full gallery
                  <PiArrowUpRight
                    aria-hidden="true"
                    className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </Link>
              </div>
            </Reveal>

            {galleryQuery.isLoading ? (
              <CardSkeletons tone="cream" />
            ) : galleryQuery.isError ? (
              <LoadError
                title="Couldn't load gallery photos"
                onRetry={() => void galleryQuery.refetch()}
              />
            ) : (
              <Reveal delay={0.1} className="mt-8">
                <GallerySwiper
                  images={galleryImages.map((image) => ({
                    key: image.key,
                    name: image.name,
                    url: image.url,
                  }))}
                />
              </Reveal>
            )}
          </div>
        </section>
      ) : null}

      {/* ---------------------------- How we work --------------------------- */}
      <section
        aria-labelledby="home-process-heading"
        className="w-full border-t border-ink/10 bg-cream px-4 pb-4 pt-2 md:pb-6"
      >
        <div className="container mx-auto">
          <Separator className="mb-12 bg-ink/10 md:mb-14" />
          <Reveal>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-xl">
                <Eyebrow>How we work</Eyebrow>
                <h2
                  id="home-process-heading"
                  className="mt-4 font-display text-3xl tracking-[-0.02em] text-ink sm:text-4xl"
                >
                  From first note to{" "}
                  <em className="italic text-brass">final handover.</em>
                </h2>
              </div>
              <Link
                href="/about"
                className="group inline-flex items-center gap-1 text-sm font-medium text-ink underline decoration-brass decoration-2 underline-offset-4 transition-colors hover:text-brass"
              >
                More about the studio
                <PiArrowUpRight
                  aria-hidden="true"
                  className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </Link>
            </div>
          </Reveal>

          <ol className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, index) => (
              <Reveal as="li" key={step.title} delay={index * 0.1}>
                <span
                  aria-hidden="true"
                  className="font-display text-sm tracking-[0.2em] text-brass"
                >
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-3 border-t border-brass/40 pt-4 font-display text-lg tracking-[-0.01em] text-ink">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-ink-soft">
                  {step.description}
                </p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
