"use client";

import type { CSSProperties } from "react";
import Image from "next/image";
import { Autoplay, Keyboard, Navigation, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import { PiArrowLeft, PiArrowRight, PiMapPinLine } from "react-icons/pi";

import ProductEnquiry from "@/components/products/product-enquiry";
import { Badge } from "@/components/ui/badge";

import "swiper/css";
import "swiper/css/pagination";

export type ProductSlide = {
  id: string;
  title: string;
  description: string | null;
  imageUrl: string;
  location: string | null;
  categoryId: string;
  categoryName: string;
};

/**
 * Homepage product carousel: same Swiper setup as the reviews carousel
 * (arrows + progress bar, gentle autoplay), with a peek of the next card.
 */
export default function ProductSwiper({
  products,
}: {
  products: ProductSlide[];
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
          prevEl: "#home-products-prev",
          nextEl: "#home-products-next",
        }}
        pagination={{
          el: "#home-products-progress",
          type: "progressbar",
        }}
        keyboard={{ enabled: true }}
        autoplay={{
          delay: 5000,
          disableOnInteraction: false,
          pauseOnMouseEnter: true,
        }}
        loop={products.length > 3}
        grabCursor
        observer
        observeParents
      >
        {products.map((product) => (
          <SwiperSlide key={product.id} className="h-full">
            <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-ink/10 bg-parchment transition-all hover:-translate-y-0.5 hover:border-brass/50 hover:shadow-[0_16px_36px_rgba(27,24,20,0.08)]">
              <span className="relative block aspect-[16/10] overflow-hidden bg-muted/40">
                <Image
                  src={product.imageUrl}
                  alt={product.title}
                  fill
                  sizes="(min-width: 1024px) 384px, (min-width: 640px) 50vw, 100vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </span>
              <span className="flex flex-1 flex-col p-5">
                <span className="flex items-start justify-between gap-2">
                  <span className="line-clamp-2 min-h-14 font-display text-lg tracking-[-0.01em] text-ink">
                    {product.title}
                  </span>
                  <Badge variant="secondary" className="shrink-0">
                    {product.categoryName}
                  </Badge>
                </span>
                {product.location ? (
                  <span className="mt-2 inline-flex items-center gap-1 text-xs text-muted-foreground">
                    <PiMapPinLine className="size-3.5 text-brass" aria-hidden="true" />
                    {product.location}
                  </span>
                ) : (
                  <span className="mt-2 block h-5" aria-hidden="true" />
                )}
                {product.description ? (
                  <span className="mt-2.5 line-clamp-3 min-h-[4.5rem] text-sm leading-6 text-ink-soft">
                    {product.description}
                  </span>
                ) : (
                  <span className="mt-2.5 block min-h-[4.5rem]" aria-hidden="true" />
                )}
                <span className="mt-auto block border-t border-ink/10 pt-4">
                  <ProductEnquiry
                    kind="Product"
                    title={product.title}
                    categoryName={product.categoryName}
                    productId={product.id}
                    categoryId={product.categoryId}
                    className="w-full [&>*]:flex-1"
                  />
                </span>
              </span>
            </article>
          </SwiperSlide>
        ))}
      </Swiper>

      <div className="mt-6 flex items-center justify-center gap-4">
        <button
          type="button"
          id="home-products-prev"
          aria-label="Previous products"
          className="shrink-0 text-ink transition-colors hover:text-brass [&.swiper-button-disabled]:pointer-events-none [&.swiper-button-disabled]:opacity-30"
        >
          <PiArrowLeft className="size-6" aria-hidden="true" />
        </button>

        <div
          id="home-products-progress"
          style={{ position: "relative", height: "2px" }}
          className="relative h-[2px] w-full max-w-40 overflow-hidden bg-ink/15 [&_.swiper-pagination-progressbar-fill]:absolute [&_.swiper-pagination-progressbar-fill]:inset-y-0 [&_.swiper-pagination-progressbar-fill]:left-0 [&_.swiper-pagination-progressbar-fill]:w-full [&_.swiper-pagination-progressbar-fill]:bg-ink [&_.swiper-pagination-progressbar-fill]:origin-left"
        />

        <button
          type="button"
          id="home-products-next"
          aria-label="Next products"
          className="shrink-0 text-ink transition-colors hover:text-brass [&.swiper-button-disabled]:pointer-events-none [&.swiper-button-disabled]:opacity-30"
        >
          <PiArrowRight className="size-6" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
