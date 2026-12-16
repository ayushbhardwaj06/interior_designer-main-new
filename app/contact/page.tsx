import type { Metadata } from "next";

import ContactDetails from "@/components/contact/ContactDetails";
import ContactForm from "@/components/contact/ContactForm";
import ContactMap from "@/components/contact/ContactMap";

export const metadata: Metadata = {
  alternates: { canonical: "/contact" },
  title: "Contact",
  description:
    "Tell Kalptaru Design Studio about your space — the rooms, how you use them, and what you would like them to become. Interior design and space planning for homes and workplaces.",
};

export default function ContactPage() {
  return (
    <section className="w-full bg-cream px-4 py-10">
      <div className="container mx-auto">
        <header className="max-w-3xl">
          <p className="flex items-center gap-3 text-[0.6875rem] uppercase tracking-[0.3em] text-muted-foreground">
            <span className="h-px w-8 bg-brass" aria-hidden="true" />
            Contact the studio
          </p>

          <h1 className="mt-6 font-display text-4xl leading-[1.02] tracking-[-0.03em] text-balance text-ink sm:text-5xl lg:text-6xl">
            Tell us about <em className="italic text-brass">your space.</em>
          </h1>

          <p className="mt-5 max-w-xl text-base leading-7 text-muted-foreground text-pretty">
            Share the rooms, how you use them, and what you would like them to
            become. We will arrange a first conversation and take it from there
            — whether it is one room or a whole home or workplace.
          </p>
        </header>

        <div className="mt-10 grid items-start gap-10 lg:mt-14 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14">
          {/* The form is first in the DOM so it leads on mobile; on desktop it
              sits to the right of the studio details. */}
          <div className="order-1 lg:order-2">
            <ContactForm />
          </div>

          <div className="order-2 lg:order-1">
            <ContactDetails />
          </div>
        </div>

        <ContactMap />
      </div>
    </section>
  );
}
