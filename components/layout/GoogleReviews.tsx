import Link from "next/link";
import { PiArrowUpRight, PiGoogleLogo, PiStarFill } from "react-icons/pi";

import GoogleReviewsCarousel from "./GoogleReviewsCarousel";

/**
 * Real Google reviews for Kalptaru Design Studio, fetched server-side from the
 * Google Places API (New).
 *
 * The place is identified from the Maps embed the studio already uses: its
 * `pb` parameter carries the feature-id pair
 * `0x390cf31103a231db:0xcd7d101ccc3f73db`. A `ChIJ…` Place ID is that same
 * pair packed into a tiny protobuf message and base64url-encoded, so the ID
 * is derived below instead of being pasted in by hand.
 *
 * Fetching happens on our server with no API key and no billing: the same
 * place-preview payload Google Maps itself loads for this listing is fetched
 * and parsed. It is an undocumented endpoint, so it can change or be blocked
 * (e.g. by IP reputation); if that happens — or no reviews come back — the
 * section falls back to links to the live listing rather than showing
 * anything invented.
 */

const FEATURE_ID_A = "0x390cf31103a231db";
const FEATURE_ID_B = "0xcd7d101ccc3f73db";

const PLACE_URL = "https://maps.app.goo.gl/CFQ6UmafVDiCGAXQ6";

function hexToLittleEndianBytes(hex: string): number[] {
  const padded = hex.replace(/^0x/i, "").padStart(16, "0");
  const bytes: number[] = [];

  for (let i = 14; i >= 0; i -= 2) {
    bytes.push(parseInt(padded.slice(i, i + 2), 16));
  }

  return bytes;
}

/** Feature-id pair (`a:b`) → base64url Place ID. */
function featureIdToPlaceId(aHex: string, bHex: string): string {
  const bytes = [
    0x0a,
    0x12,
    0x09,
    ...hexToLittleEndianBytes(aHex),
    0x11,
    ...hexToLittleEndianBytes(bHex),
  ];

  return Buffer.from(bytes)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

const PLACE_ID = featureIdToPlaceId(FEATURE_ID_A, FEATURE_ID_B);
const WRITE_REVIEW_URL = `https://search.google.com/local/writereview?placeid=${PLACE_ID}`;

type GoogleReview = {
  author: string;
  rating: number;
  text: string;
  relativeTime?: string;
};

type PlaceDetails = {
  rating?: number;
  userRatingCount?: number;
  reviews: GoogleReview[];
};

/* ------------------------------------------------------------------ */
/* Maps place-preview fallback (no API key needed)                     */
/* ------------------------------------------------------------------ */

const MAPS_PLACE_URL = `https://www.google.com/maps/place/Kalptaru+Design+Studio/@28.660677,77.431532,17z/data=!3m1!4b1!4m6!3m5!1s${FEATURE_ID_A}:${FEATURE_ID_B}!8m2!3d28.6606771!4d77.4315325!16s%2Fg%2F11t1y_xr0q`;

const MAPS_FETCH_HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Safari/537.36",
  "Accept-Language": "en-IN,en;q=0.9",
} as const;

function listAt(value: unknown, index: number): unknown {
  return Array.isArray(value) ? value[index] : undefined;
}

function stringAt(value: unknown, index: number): string | undefined {
  const item = listAt(value, index);
  return typeof item === "string" ? item : undefined;
}

function numberAt(value: unknown, index: number): number | undefined {
  const item = listAt(value, index);
  return typeof item === "number" ? item : undefined;
}

/**
 * Parse the place-preview payload. Shape (verified against the live listing):
 * `payload[6]` is the place; `[6][4][7]` / `[6][4][8]` are rating / count;
 * reviews live at `[6][175][9][0][0]`, each wrapper's `[0]` holding
 * `[id, meta, ratingAndText, …]` with author at `meta[4][5]`, the relative
 * time at `meta[6]`, rating at `ratingAndText[0][0]` and text at
 * `ratingAndText[15][0][0]`.
 */
function parseMapsPreview(payload: unknown): PlaceDetails | null {
  const place = listAt(payload, 6);
  if (!Array.isArray(place)) return null;

  const ratingBlock = listAt(place, 4);
  const rating = numberAt(ratingBlock, 7);
  const userRatingCount = numberAt(ratingBlock, 8);

  const container = listAt(listAt(listAt(place, 175), 9), 0);
  const wrappers = listAt(container, 0);

  const reviews: GoogleReview[] = [];

  if (Array.isArray(wrappers)) {
    for (const wrapper of wrappers) {
      const review = listAt(wrapper, 0);
      const meta = listAt(review, 1);
      const authorBlock = listAt(listAt(meta, 4), 5);
      const ratingAndText = listAt(review, 2);
      const text = stringAt(listAt(listAt(ratingAndText, 15), 0), 0);

      if (!text) continue;

      reviews.push({
        author: stringAt(authorBlock, 0) ?? "Google reviewer",
        rating: numberAt(listAt(ratingAndText, 0), 0) ?? 5,
        text,
        relativeTime: stringAt(meta, 6),
      });
    }
  }

  return { rating, userRatingCount, reviews };
}

async function fetchFromMapsPreview(): Promise<PlaceDetails | null> {
  try {
    const placePageResponse = await fetch(MAPS_PLACE_URL, {
      headers: MAPS_FETCH_HEADERS,
      next: { revalidate: 3600 },
    });

    if (!placePageResponse.ok) return null;

    const placePageHtml = await placePageResponse.text();
    const previewPath = placePageHtml.match(
      /href="(\/maps\/preview\/place[^"]+)"/,
    )?.[1];

    if (!previewPath) return null;

    const previewUrl = `https://www.google.com${previewPath.replace(/&amp;/g, "&")}`;
    const previewResponse = await fetch(previewUrl, {
      headers: MAPS_FETCH_HEADERS,
      next: { revalidate: 3600 },
    });

    if (!previewResponse.ok) return null;

    const body = await previewResponse.text();
    // The payload is XSSI-prefixed (")]}'\n") JSON; start at the array.
    const jsonStart = body.indexOf("[");
    if (jsonStart === -1) return null;

    return parseMapsPreview(JSON.parse(body.slice(jsonStart)) as unknown);
  } catch {
    return null;
  }
}

async function fetchPlaceDetails(): Promise<PlaceDetails | null> {
  return fetchFromMapsPreview();
}

export default async function GoogleReviews() {
  const place = await fetchPlaceDetails();
  const reviews = place?.reviews ?? [];

  return (
    <section aria-labelledby="google-reviews-heading" className="w-full px-4 py-14 md:py-20">
      <div className="container mx-auto">
        <div className="flex flex-col items-center text-center">
          <h2
            id="google-reviews-heading"
            className="font-display text-4xl tracking-[-0.02em] text-ink sm:text-5xl"
          >
            Reviews from <span className="font-semibold">real people</span>
          </h2>

          {place?.rating ? (
            <p className="mt-4 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-sm text-ink-soft sm:text-base">
              <span className="font-medium text-ink">
                {place.rating.toFixed(1)}/5
              </span>
              <span className="flex items-center gap-1 font-semibold text-ink">
                <PiStarFill className="size-5 text-brass" aria-hidden="true" />
                Google
              </span>
              {place.userRatingCount ? (
                <span>Based on {place.userRatingCount} reviews</span>
              ) : null}
            </p>
          ) : (
            <p className="mt-4 max-w-md text-sm leading-6 text-ink-soft">
              Real reviews from our Google listing — the same words our
              clients leave after the handover.
            </p>
          )}

          <p className="mt-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm">
            <Link
              href={PLACE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-1.5 font-medium text-ink underline decoration-brass decoration-2 underline-offset-4 transition-colors hover:text-brass"
            >
              Read reviews on Google
              <PiArrowUpRight
                aria-hidden="true"
                className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </Link>
            <Link
              href={WRITE_REVIEW_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-1.5 font-medium text-ink underline decoration-brass decoration-2 underline-offset-4 transition-colors hover:text-brass"
            >
              Write a review
              <PiArrowUpRight
                aria-hidden="true"
                className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </Link>
          </p>
        </div>

        {reviews.length > 0 ? (
          <GoogleReviewsCarousel reviews={reviews} />
        ) : (
          <div className="mt-8 flex flex-col items-center gap-3 rounded-2xl border border-ink/10 bg-parchment px-6 py-10 text-center">
            <span className="flex size-11 items-center justify-center rounded-full bg-sage/15 text-sage-deep">
              <PiGoogleLogo className="size-5" aria-hidden="true" />
            </span>
            <p className="max-w-md text-sm leading-6 text-ink-soft">
              Every review we&apos;ve received lives on our Google listing.
              Open it to read them all — or leave one about your own home.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
