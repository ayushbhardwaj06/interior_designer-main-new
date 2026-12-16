"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { PiArrowLeft, PiArrowRight, PiArrowUpRight, PiImages } from "react-icons/pi";

import { useGalleryImages } from "@/hooks/use-media";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";

/**
 * Public gallery wall in a Pinterest layout: a JS masonry that always
 * drops the next photo under the currently shortest column, cards with
 * the title below the image. Images are the UploadThing files marked
 * "gallery" in the dashboard Media library, fetched through
 * `useGalleryImages` (TanStack) — no direct queries here.
 */

function captionFor(name: string) {
  const cleaned = name
    .replace(/\.[^.]+$/, "")
    .replace(/[-_]+/g, " ")
    .trim();

  if (!cleaned) return "Kalptaru Design Studio";
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

const SKELETON_COLUMNS: number[][] = [
  [280, 200, 320],
  [340, 240],
  [220, 300, 260],
  [260, 210, 330],
];

export default function GalleryListing() {
  const { data, isLoading, isError, refetch } = useGalleryImages();
  const images = data ?? [];
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [columnCount, setColumnCount] = useState(2);
  const [aspects, setAspects] = useState<Record<string, number>>({});
  const wallRef = useRef<HTMLDivElement>(null);

  // Pinterest column count follows the wall width.
  useEffect(() => {
    const el = wallRef.current;
    if (!el) return;

    const update = () => {
      const width = el.clientWidth;
      setColumnCount(width >= 1536 ? 5 : width >= 1024 ? 4 : width >= 768 ? 3 : 2);
    };
    update();

    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Shortest-column masonry: distribute photos by estimated rendered
  // height (real aspect ratio once each image loads, 4:3 until then).
  const columns = useMemo(() => {
    const cols: number[][] = Array.from({ length: columnCount }, () => []);
    const heights = Array.from({ length: columnCount }, () => 0);

    images.forEach((image, index) => {
      const estimate = (aspects[image.key] ?? 0.75) * 100 + 84;
      let shortest = 0;
      for (let c = 1; c < columnCount; c++) {
        if (heights[c] < heights[shortest]) shortest = c;
      }
      cols[shortest].push(index);
      heights[shortest] += estimate;
    });

    return cols;
  }, [images, aspects, columnCount]);

  const selected =
    selectedIndex !== null ? (images[selectedIndex] ?? null) : null;

  function step(delta: number) {
    setSelectedIndex((current) =>
      current === null
        ? current
        : (current + delta + images.length) % images.length,
    );
  }

  function rememberAspect(key: string, img: HTMLImageElement) {
    if (!img.naturalWidth || !img.naturalHeight) return;
    const ratio = img.naturalHeight / img.naturalWidth;
    setAspects((prev) => (prev[key] ? prev : { ...prev, [key]: ratio }));
  }

  return (
    <section className="w-full bg-cream px-4 py-10">
      <div ref={wallRef} className="container mx-auto">
        <header className="max-w-3xl">
          <p className="flex items-center gap-3 text-[0.6875rem] uppercase tracking-[0.3em] text-muted-foreground">
            <span className="h-px w-8 bg-brass" aria-hidden="true" />
            Gallery
          </p>

          <h1 className="mt-4 font-display text-3xl leading-[1.05] tracking-[-0.02em] text-balance text-ink sm:text-4xl">
            Our work, <em className="italic text-brass">in pictures.</em>
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground text-pretty">
            Selected photos from the studio — tap any photo to view it larger.
          </p>
        </header>

        {isLoading ? (
          <div
            className="mt-8 flex items-start gap-4"
            aria-hidden="true"
          >
            {SKELETON_COLUMNS.map((column, columnIndex) => (
              <div
                key={columnIndex}
                className="flex min-w-0 flex-1 flex-col gap-4"
              >
                {column.map((height, index) => (
                  <Skeleton
                    key={index}
                    className="w-full rounded-2xl"
                    style={{ height: `${height}px` }}
                  />
                ))}
              </div>
            ))}
          </div>
        ) : isError ? (
          <div className="mt-8 flex flex-col items-center gap-3 rounded-2xl border border-ink/10 bg-parchment px-6 py-10 text-center">
            <p className="font-medium text-ink">Couldn't load the gallery</p>
            <Button
              type="button"
              variant="outline"
              onClick={() => void refetch()}
            >
              Try again
            </Button>
          </div>
        ) : images.length > 0 ? (
          <>
            <p className="mt-6 text-xs uppercase tracking-[0.2em] text-muted-foreground">
              {images.length} {images.length === 1 ? "photo" : "photos"}
            </p>

            <div className="mt-4 flex items-start gap-4">
              {columns.map((column, columnIndex) => (
                <div
                  key={columnIndex}
                  className="flex min-w-0 flex-1 flex-col gap-4"
                >
                  {column.map((index) => {
                    const image = images[index];
                    const caption = captionFor(image.name);

                    return (
                      <button
                        key={image.key}
                        type="button"
                        onClick={() => setSelectedIndex(index)}
                        aria-label={`View larger: ${caption}`}
                        className="group block w-full overflow-hidden rounded-2xl border border-ink/10 bg-parchment text-left transition-all hover:-translate-y-0.5 hover:border-brass/50 hover:shadow-[0_16px_36px_rgba(27,24,20,0.08)] focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                      >
                        <span className="block overflow-hidden">
                          {/* UploadThing remote images at natural aspect
                              ratios give the Pinterest staggered wall. */}
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={image.url}
                            alt={caption}
                            loading="lazy"
                            onLoad={(event) =>
                              rememberAspect(image.key, event.currentTarget)
                            }
                            className="block h-auto w-full transition-transform duration-500 group-hover:scale-[1.03]"
                          />
                        </span>
                        <span className="block p-3.5">
                          <span className="block line-clamp-2 font-display text-[0.95rem] leading-snug text-ink">
                            {caption}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="mt-8 flex flex-col items-center gap-3 rounded-2xl border border-ink/10 bg-parchment px-6 py-10 text-center">
            <span className="flex size-11 items-center justify-center rounded-full bg-sage/15 text-sage-deep">
              <PiImages className="size-5" aria-hidden="true" />
            </span>
            <div>
              <p className="font-medium text-ink">Gallery coming soon</p>
              <p className="mx-auto mt-1 max-w-sm text-sm leading-6 text-muted-foreground">
                Photos from the studio library will appear here. In the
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

        <Dialog
          open={selected !== null}
          onOpenChange={(open) => {
            if (!open) setSelectedIndex(null);
          }}
        >
          <DialogContent className="w-[calc(100vw-0.75rem)] max-w-[calc(100vw-0.75rem)] p-2 sm:w-full sm:max-w-4xl sm:p-4">
            {selected ? (
              <>
                <DialogHeader className="sr-only">
                  <DialogTitle>Gallery image</DialogTitle>
                  <DialogDescription>
                    {captionFor(selected.name)}
                  </DialogDescription>
                </DialogHeader>

                <span className="block overflow-hidden rounded-xl bg-muted/40">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={selected.url}
                    alt={captionFor(selected.name)}
                    className="block max-h-[80svh] w-full object-contain"
                  />
                </span>

                <DialogFooter className="items-center sm:justify-between">
                  <p className="min-w-0 flex-1 truncate text-left text-sm font-medium text-ink">
                    {captionFor(selected.name)}
                  </p>
                  <span className="text-xs text-muted-foreground">
                    {(selectedIndex ?? 0) + 1} / {images.length}
                  </span>
                  <span className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="icon-sm"
                      aria-label="Previous photo"
                      disabled={images.length < 2}
                      onClick={() => step(-1)}
                    >
                      <PiArrowLeft aria-hidden="true" />
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon-sm"
                      aria-label="Next photo"
                      disabled={images.length < 2}
                      onClick={() => step(1)}
                    >
                      <PiArrowRight aria-hidden="true" />
                    </Button>
                  </span>
                </DialogFooter>
              </>
            ) : null}
          </DialogContent>
        </Dialog>
      </div>
    </section>
  );
}
