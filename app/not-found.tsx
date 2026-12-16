import { Button } from "@/components/ui/button";
import type { Metadata } from "next";
import Link from "next/link";
import { PiArrowLeft, PiArrowUpRight } from "react-icons/pi";

export const metadata: Metadata = {
  title: "Page not found",
  description: "The page you are looking for does not exist.",
};

export default function NotFound() {
  return (
    <section className="w-full px-4 py-24 sm:py-32">
      <div className="container mx-auto flex max-w-2xl flex-col items-center text-center">
        <p className="flex items-center gap-3 text-[0.6875rem] uppercase tracking-[0.3em] text-muted-foreground">
          <span className="h-px w-8 bg-brass" aria-hidden="true" />
          404 — Page not found
          <span className="h-px w-8 bg-brass" aria-hidden="true" />
        </p>

        <h1 className="mt-7 font-display text-4xl leading-[1.04] tracking-[-0.02em] text-balance sm:text-5xl lg:text-6xl">
          You’ve wandered off
          <br />
          the <em className="italic text-brass">floor plan.</em>
        </h1>

        <p className="mt-6 max-w-md text-base leading-7 text-muted-foreground text-pretty">
          This address isn’t part of the studio’s drawings. It may have been
          renamed, moved, or never built at all — but the rest of the house is
          very much open.
        </p>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <Link href={"/"}>
            <Button size="lg" className="px-6">
              <PiArrowLeft className="size-4" aria-hidden="true" />
              Back to home
            </Button>
          </Link>

          <Link href={"/contact"}>
            <Button size="lg" variant="outline" className="px-6">
              Contact the studio
              <PiArrowUpRight className="size-4" aria-hidden="true" />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
