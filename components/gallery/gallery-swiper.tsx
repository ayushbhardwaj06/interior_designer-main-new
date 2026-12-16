"use client";

import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { Autoplay, Keyboard, Navigation, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import { PiArrowLeft, PiArrowRight, PiArrowUpRight } from "react-icons/pi";

import "swiper/css";
import "swiper/css/pagination";

export type GallerySlide = {
  key: string;
  name: string;
  url: string;
};

function captionFor(name: string) {
  const cleaned = name
    .replace(/\.[^.]+$/, "")
    .replace(/[-_]+/g, " ")
    .trim();

  if (!cleaned) return "Kalptaru Design Studio";
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

/**
 * Homepage gallery carousel: same Swiper setup as the category/product
 * carousels (arrows + progress bar, gentle autoplay, peek of next card).
 * Each card links to the full /gallery wall.
 */
export default function GallerySwiper({ images }: { images: GallerySlide[] }) {
  return (
    <div style={{ "--swiper-pagination-color": "#1b1814" } as CSSProperties}>
      <Swiper
        modules={[Navigation, Pagination, Autoplay, Keyboard]}
        slidesPerView={1.08}
        spaceBetween={16}
        breakpoints={{
          640: { slidesPerView: 2.15, spaceBetween: 20 },
          1024: { slidesPerView: 3.15, spaceBetween: 24 },
        }}
        navigation={{
          prevEl: "#home-gallery-prev",
          nextEl: "#home-gallery-next",
        }}
        pagination={{
          el: "#home-gallery-progress",
          type: "progressbar",
        }}
        keyboard={{ enabled: true }}
        autoplay={{
          delay: 5000,
          disableOnInteraction: false,
          pauseOnMouseEnter: true,
        }}
        loop={images.length > 3}
        grabCursor
        observer
        observeParents
        className="[&_.swiper-slide]:h-auto"
      >
        {images.map((image) => {
          const caption = captionFor(image.name);

          return (
            <SwiperSlide key={image.key} className="h-auto">
              <Link
                href="/gallery"
                aria-label={`View gallery: ${caption}`}
                className="group flex h-full flex-col overflow-hidden rounded-2xl border border-ink/10 bg-cream transition-all hover:-translate-y-0.5 hover:border-brass/50 hover:shadow-[0_16px_36px_rgba(27,24,20,0.08)]"
              >
                <span className="relative block aspect-[4/3] overflow-hidden bg-muted/40">
                  <Image
                    src={image.url}
                    alt={caption}
                    fill
                    sizes="(min-width: 1024px) 384px, (min-width: 640px) 50vw, 100vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </span>
                <span className="flex items-start justify-between gap-3 p-4">
                  <span className="line-clamp-1 font-display text-base tracking-[-0.01em] text-ink">
                    {caption}
                  </span>
                  <PiArrowUpRight
                    aria-hidden="true"
                    className="mt-0.5 size-5 shrink-0 text-brass opacity-0 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
                  />
                </span>
              </Link>
            </SwiperSlide>
          );
        })}
      </Swiper>

      <div className="mt-6 flex items-center justify-center gap-4">
        <button
          type="button"
          id="home-gallery-prev"
          aria-label="Previous gallery photos"
          className="shrink-0 text-ink transition-colors hover:text-brass [&.swiper-button-disabled]:pointer-events-none [&.swiper-button-disabled]:opacity-30"
        >
          <PiArrowLeft className="size-6" aria-hidden="true" />
        </button>

        <div
          id="home-gallery-progress"
          style={{ position: "relative", height: "2px" }}
          className="relative h-[2px] w-full max-w-40 overflow-hidden bg-ink/15 [&_.swiper-pagination-progressbar-fill]:absolute [&_.swiper-pagination-progressbar-fill]:inset-y-0 [&_.swiper-pagination-progressbar-fill]:left-0 [&_.swiper-pagination-progressbar-fill]:w-full [&_.swiper-pagination-progressbar-fill]:bg-ink [&_.swiper-pagination-progressbar-fill]:origin-left"
        />

        <button
          type="button"
          id="home-gallery-next"
          aria-label="Next gallery photos"
          className="shrink-0 text-ink transition-colors hover:text-brass [&.swiper-button-disabled]:pointer-events-none [&.swiper-button-disabled]:opacity-30"
        >
          <PiArrowRight className="size-6" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
