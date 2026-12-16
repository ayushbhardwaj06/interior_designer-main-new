"use client";

import * as React from "react";
import { Autoplay, Keyboard, Navigation, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import { PiArrowLeft, PiArrowRight, PiQuotesFill, PiStarFill } from "react-icons/pi";

import "swiper/css";
import "swiper/css/pagination";

export type GoogleReviewSlide = {
  author: string;
  rating: number;
  text: string;
  relativeTime?: string;
};

function Stars({ rating }: { rating: number }) {
  return (
    <span
      className="flex items-center gap-0.5 text-brass"
      role="img"
      aria-label={`Rated ${rating} out of 5`}
    >
      {Array.from({ length: 5 }).map((_, index) => (
        <PiStarFill
          key={index}
          aria-hidden="true"
          className={index < Math.round(rating) ? "size-4" : "size-4 opacity-30"}
        />
      ))}
    </span>
  );
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

/**
 * Swiper carousel for the fetched Google reviews, laid out like the studio
 * reference design: a quote intro with ← progress → controls on the left,
 * and speech-bubble review cards (text + stars inside the bubble, author
 * below its tail) sliding on the right with a peek of the next card.
 */
export default function GoogleReviewsCarousel({
  reviews,
}: {
  reviews: GoogleReviewSlide[];
}) {
  return (
    <div
      className="mt-12 grid gap-10 lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-14"
      style={
        {
          "--swiper-pagination-color": "#1b1814",
        } as React.CSSProperties
      }
    >
      <div>
        <PiQuotesFill
          aria-hidden="true"
          className="size-14 text-ink/25 lg:size-16"
        />

        <h3 className="mt-5 lg:max-w-[13rem] font-display text-2xl leading-snug text-ink lg:text-3xl">
          What our customers are saying
        </h3>

        <div className="mt-7 flex max-w-[260px] items-center gap-4">
          <button
            type="button"
            id="google-reviews-prev"
            aria-label="Previous reviews"
            className="shrink-0 text-ink transition-colors hover:text-brass [&.swiper-button-disabled]:pointer-events-none [&.swiper-button-disabled]:opacity-30"
          >
            <PiArrowLeft className="size-6" aria-hidden="true" />
          </button>

          <div
            id="google-reviews-progress"
            style={{ position: "relative", height: "2px" }}
            className="relative h-[2px] flex-1 overflow-hidden bg-ink/15 [&_.swiper-pagination-progressbar-fill]:absolute [&_.swiper-pagination-progressbar-fill]:inset-y-0 [&_.swiper-pagination-progressbar-fill]:left-0 [&_.swiper-pagination-progressbar-fill]:w-full [&_.swiper-pagination-progressbar-fill]:bg-ink [&_.swiper-pagination-progressbar-fill]:origin-left"
          />

          <button
            type="button"
            id="google-reviews-next"
            aria-label="Next reviews"
            className="shrink-0 text-ink transition-colors hover:text-brass [&.swiper-button-disabled]:pointer-events-none [&.swiper-button-disabled]:opacity-30"
          >
            <PiArrowRight className="size-6" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="min-w-0">
        <Swiper
          modules={[Navigation, Pagination, Autoplay, Keyboard]}
          slidesPerView={1.08}
          spaceBetween={16}
          breakpoints={{
            640: { slidesPerView: 1.55, spaceBetween: 20 },
            1024: { slidesPerView: 2.08, spaceBetween: 24 },
          }}
          navigation={{
            prevEl: "#google-reviews-prev",
            nextEl: "#google-reviews-next",
          }}
          pagination={{
            el: "#google-reviews-progress",
            type: "progressbar",
          }}
          keyboard={{ enabled: true }}
          autoplay={{
            delay: 4500,
            disableOnInteraction: false,
            pauseOnMouseEnter: true,
          }}
          loop={reviews.length > 2}
          grabCursor
          observer
          observeParents
          className="[&_.swiper-slide]:h-auto"
        >
          {reviews.map((review, index) => (
            <SwiperSlide key={`${review.author}-${index}`} className="h-auto">
              <article className="flex h-full flex-col">
                <div className="relative flex flex-1 flex-col rounded-2xl bg-white p-6 shadow-[0_12px_32px_rgba(27,24,20,0.07)] ring-1 ring-ink/5">
                  <p
                    className="line-clamp-6 text-sm leading-6 text-ink-soft"
                    title={review.text}
                  >
                    {review.text}
                  </p>

                  <div className="mt-auto pt-6">
                    <Stars rating={review.rating} />
                  </div>

                  <span
                    aria-hidden="true"
                    className="absolute -bottom-2 left-5 size-5 rotate-45 border-r border-b border-ink/5 bg-white"
                  />
                </div>

                <div className="mt-5 flex items-center gap-3 pl-2">
                  <span
                    aria-hidden="true"
                    className="flex size-10 shrink-0 items-center justify-center rounded-full bg-sage/20 text-[0.65rem] font-semibold text-sage-deep"
                  >
                    {initials(review.author)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-ink">
                      {review.author}
                    </p>
                    {review.relativeTime ? (
                      <p className="text-xs text-muted-foreground">
                        {review.relativeTime}
                      </p>
                    ) : null}
                  </div>
                </div>
              </article>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </div>
  );
}
