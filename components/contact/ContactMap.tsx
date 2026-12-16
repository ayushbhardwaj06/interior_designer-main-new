import Link from "next/link";
import {
  PiArrowUpRight,
  PiMapPinLine,
  PiNavigationArrow,
} from "react-icons/pi";

import { buttonVariants } from "@/components/ui/button";

const MAP_EMBED =
  "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3500.9679906910756!2d77.43153247616499!3d28.66067708280081!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x390cf31103a231db%3A0xcd7d101ccc3f73db!2sKalptaru%20Design%20Studio!5e0!3m2!1sen!2sin!4v1796678544817!5m2!1sen!2sin";

const PLACE_URL = "https://maps.app.goo.gl/CFQ6UmafVDiCGAXQ6";

// Coordinates from the embed, so directions land on the studio itself.
const DIRECTIONS_URL =
  "https://www.google.com/maps/dir/?api=1&destination=28.660677,77.431532";

export default function ContactMap() {
  return (
    <section
      aria-labelledby="studio-map-heading"
      className="mt-16 w-full md:mt-20"
    >
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div>
          <p className="flex items-center gap-3 text-[0.6875rem] uppercase tracking-[0.3em] text-muted-foreground">
            <span className="h-px w-8 bg-brass" aria-hidden="true" />
            Visit the studio
          </p>

          <h2
            id="studio-map-heading"
            className="mt-5 font-display text-3xl tracking-[-0.02em] text-ink sm:text-4xl"
          >
            Come and see the space.
          </h2>

          <address className="mt-3 flex max-w-md items-start gap-2 text-sm leading-6 not-italic text-muted-foreground">
            <PiMapPinLine
              className="mt-1 size-4 shrink-0 text-brass"
              aria-hidden="true"
            />
            2nd Floor, Nehru Housing Society, Plot No. 71, Ambedkar Road, Kalka
            Garhi, Naya Ganj, Ghaziabad, Uttar Pradesh 201001
          </address>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href={DIRECTIONS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonVariants({ size: "lg" })}
          >
            <PiNavigationArrow aria-hidden="true" />
            Get directions
          </Link>

          <Link
            href={PLACE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonVariants({ variant: "outline", size: "lg" })}
          >
            Open in Google Maps
            <PiArrowUpRight aria-hidden="true" />
          </Link>
        </div>
      </div>

      <div className="mt-6 w-full overflow-hidden rounded-2xl border border-ink/10 bg-parchment shadow-sm">
        <iframe
          src={MAP_EMBED}
          title="Kalptaru Design Studio on Google Maps"
          className="block w-full border-0 h-70"
          loading="lazy"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>
    </section>
  );
}
