"use client";

import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { Autoplay, Keyboard, Navigation, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import { PiArrowLeft, PiArrowRight, PiArrowUpRight, PiImages } from "react-icons/pi";

import "swiper/css";
import "swiper/css/pagination";

export type CategorySlide = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  coverImage: string | null;
  productCount: number;
};

/**
 * Homepage category carousel: same Swiper setup as the reviews carousel
 * (arrows + progress bar, gentle autoplay), with a peek of the next card.
 */
export default function CategorySwiper({
  categories,
}: {
  categories: CategorySlide[];
}) {
  return (
    <div
      style={{ "--swiper-pagination-color": "#1b1814" } as CSSProperties}
    >
      <Swiper
        modules={[Navigation, Pagination, Autoplay, Keyboard]}
        slidesPerView={1.08}
        spaceBetween={16}
        breakpoints={{
          640: { slidesPerView: 2.15, spaceBetween: 20 },
          1024: { slidesPerView: 3.15, spaceBetween: 24 },
        }}
        navigation={{
          prevEl: "#home-categories-prev",
          nextEl: "#home-categories-next",
        }}
        pagination={{
          el: "#home-categories-progress",
          type: "progressbar",
        }}
        keyboard={{ enabled: true }}
        autoplay={{
          delay: 5000,
          disableOnInteraction: false,
          pauseOnMouseEnter: true,
        }}
        loop={categories.length > 3}
        grabCursor
        observer
        observeParents
        className="[&_.swiper-slide]:h-auto"
      >
        {categories.map((category) => (
          <SwiperSlide key={category.id} className="h-auto">
            <Link
              href={`/products-services?category=${category.slug}`}
              className="group flex h-full flex-col overflow-hidden rounded-2xl border border-ink/10 bg-cream transition-all hover:-translate-y-0.5 hover:border-brass/50 hover:shadow-[0_16px_36px_rgba(27,24,20,0.08)]"
            >
              <span className="relative block aspect-[16/10] overflow-hidden bg-muted/40">
                {category.coverImage ? (
                  <Image
                    src={category.coverImage}
                    alt={category.name}
                    fill
                    sizes="(min-width: 1024px) 384px, (min-width: 640px) 50vw, 100vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <span className="flex h-full items-center justify-center text-sage-deep">
                    <PiImages className="size-10" aria-hidden="true" />
                  </span>
                )}
              </span>
              <span className="flex flex-1 flex-col p-5">
                <span className="flex items-start justify-between gap-3">
                  <span className="font-display text-xl tracking-[-0.01em] text-ink">
                    {category.name}
                  </span>
                  <PiArrowUpRight
                    aria-hidden="true"
                    className="mt-1 size-5 shrink-0 text-brass opacity-0 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
                  />
                </span>
                <span className="mt-2 line-clamp-2 text-sm leading-6 text-ink-soft">
                  {category.description ??
                    "More on this soon — tell us about your space instead."}
                </span>
                <span className="mt-auto pt-4 text-xs text-muted-foreground">
                  {category.productCount}{" "}
                  {category.productCount === 1 ? "product" : "products"}
                </span>
              </span>
            </Link>
          </SwiperSlide>
        ))}
      </Swiper>

      <div className="mt-6 flex items-center justify-center gap-4">
        <button
          type="button"
          id="home-categories-prev"
          aria-label="Previous categories"
          className="shrink-0 text-ink transition-colors hover:text-brass [&.swiper-button-disabled]:pointer-events-none [&.swiper-button-disabled]:opacity-30"
        >
          <PiArrowLeft className="size-6" aria-hidden="true" />
        </button>

        <div
          id="home-categories-progress"
          style={{ position: "relative", height: "2px" }}
          className="relative h-[2px] w-full max-w-40 overflow-hidden bg-ink/15 [&_.swiper-pagination-progressbar-fill]:absolute [&_.swiper-pagination-progressbar-fill]:inset-y-0 [&_.swiper-pagination-progressbar-fill]:left-0 [&_.swiper-pagination-progressbar-fill]:w-full [&_.swiper-pagination-progressbar-fill]:bg-ink [&_.swiper-pagination-progressbar-fill]:origin-left"
        />

        <button
          type="button"
          id="home-categories-next"
          aria-label="Next categories"
          className="shrink-0 text-ink transition-colors hover:text-brass [&.swiper-button-disabled]:pointer-events-none [&.swiper-button-disabled]:opacity-30"
        >
          <PiArrowRight className="size-6" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
