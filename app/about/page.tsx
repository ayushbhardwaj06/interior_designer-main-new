import type { Metadata } from "next";
import Link from "next/link";
import { PiArrowUpRight } from "react-icons/pi";

import GoogleReviews from "@/components/layout/GoogleReviews";
import { Float, Reveal } from "@/components/about/motion";
import ContactMap from "@/components/contact/ContactMap";
import { buttonVariants } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

export const metadata: Metadata = {
  alternates: { canonical: "/about" },
  title: "About",
  description:
    "Kalptaru Design Studio is a Ghaziabad-based interior design studio specialising in residential and commercial interiors, renovation and new-space design — from the first conversation to the final handover.",
};


/* ---------------------------------- SVGs ---------------------------------- */

type IconProps = { className?: string };

function HomeIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M4 11.5 12 4l8 7.5" />
      <path d="M6.5 9.5V20h11V9.5" />
      <path d="M10 20v-5.5h4V20" />
    </svg>
  );
}

function BuildingIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M5 21V4a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v17" />
      <path d="M15 9h3a1 1 0 0 1 1 1v11" />
      <path d="M3 21h18" />
      <path d="M8.5 7h3M8.5 11h3M8.5 15h3" />
    </svg>
  );
}

function KitchenIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M12 3v3" />
      <path d="M8.5 6h7l-1.2 3h-4.6L8.5 6Z" />
      <path d="M4 12h16" />
      <path d="M6 12v8h12v-8" />
      <path d="M6 16h12" />
      <path d="M10 20v-2.5h4V20" />
    </svg>
  );
}

function PlanIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <rect x="4" y="4" width="16" height="16" rx="1" />
      <path d="M4 12.5h8" />
      <path d="M12 12.5V20" />
      <path d="M12 16.5h8" />
      <path d="M15.5 12.5a3.5 3.5 0 0 0 3.5-3.5" strokeDasharray="2.5 2" />
    </svg>
  );
}

function RollerIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <rect x="3" y="3.5" width="11" height="5" rx="1" />
      <path d="M14 6h4.5A1.5 1.5 0 0 1 20 7.5V13h-9" />
      <path d="M11 13v2.5" />
      <rect x="9" y="15.5" width="4" height="5" rx="2" />
    </svg>
  );
}

function HeartHomeIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M4 11.5 12 4l8 7.5" />
      <path d="M6.5 9.5V20h11V9.5" />
      <path d="M12 17.8s-3.4-2.1-3.4-4.4a1.9 1.9 0 0 1 3.4-1.3 1.9 1.9 0 0 1 3.4 1.3c0 2.3-3.4 4.4-3.4 4.4Z" fill="currentColor" stroke="none" />
    </svg>
  );
}

function ChatCheckIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M4 4.5h16v11H9.5L4 19.5v-15Z" />
      <path d="m8.8 10.2 2.2 2.2 4.2-4.4" />
    </svg>
  );
}

function EyePlanIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}


/** Small nested-arch + sun motif for the story column's empty space. */
function StoryArchMotif() {
  return (
    <svg viewBox="0 0 200 124" className="w-44" fill="none" aria-hidden="true">
      <path d="M28 118V66a72 72 0 0 1 144 0v52" className="stroke-ink/25" strokeWidth="1.5" />
      <path d="M52 118V74a48 48 0 0 1 96 0v44" className="stroke-brass" strokeWidth="1.5" />
      <circle cx="100" cy="86" r="15" className="fill-brass-soft opacity-80" />
      <path d="M8 118h184" className="stroke-ink/15" strokeWidth="1.5" strokeDasharray="2 6" strokeLinecap="round" />
      <path d="M158 118c0-9 3-15 9-19" className="stroke-sage-deep" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="169" cy="97" r="4" className="fill-sage" />
      <path d="M148 22l2 6 6 2-6 2-2 6-2-6-6-2 6-2Z" className="fill-brass" />
      <path d="M44 36l1.4 4.2L49.5 42l-4.1 1.4L44 47.5l-1.4-4.1L38.5 42l4.1-1.8Z" className="fill-sage" opacity="0.7" />
    </svg>
  );
}

/** Dotted journey path motif for the process column's empty space. */
function ProcessPathMotif() {
  return (
    <svg viewBox="0 0 220 84" className="w-52" fill="none" aria-hidden="true">
      <path d="M12 68C70 8 150 78 204 24" className="stroke-ink/35" strokeWidth="2.5" strokeDasharray="0.1 7" strokeLinecap="round" />
      <circle cx="12" cy="68" r="4" className="fill-brass" />
      <circle cx="110" cy="43" r="3" className="fill-ink/30" />
      <path d="M206 22v-14l11 4.5L206 17" className="fill-brass" />
      <circle cx="206" cy="22" r="8" className="stroke-brass" strokeWidth="1.5" />
    </svg>
  );
}

/** Tiny arch corner decoration for the principle cards. */
function MiniArchCorner() {
  return (
    <svg
      viewBox="0 0 64 64"
      aria-hidden="true"
      className="pointer-events-none absolute -right-2 -top-2 size-16 text-brass/25"
    >
      <path d="M8 64V32a24 24 0 0 1 48 0v32" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M20 64V38a12 12 0 0 1 24 0v26" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

/** Little 4-point sparkle used around the hero illustration. */
function Sparkle({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2Z" fill="currentColor" />
    </svg>
  );
}

/** Layered-arch interior illustration used in the hero. */
function StudioArchIllustration() {
  return (
    <div className="relative mx-auto w-full max-w-sm lg:max-w-none">
      <div
        aria-hidden="true"
        className="absolute -right-5 -top-5 size-24 rounded-full border border-brass/30"
      />
      <Sparkle className="absolute left-1 top-14 size-5 rotate-12 text-brass/70" />
      <Sparkle className="absolute right-6 top-32 size-3.5 -rotate-12 text-sage/70" />
      <svg
        viewBox="0 0 420 360"
        className="h-auto w-full"
        role="img"
        aria-label="Illustration of an arched living room with a sofa, pendant lamp and plant"
      >
        {/* outer arch */}
        <path d="M52 340V170A158 158 0 0 1 368 170v170Z" className="fill-parchment" />
        <path d="M52 340V170A158 158 0 0 1 368 170v170" fill="none" className="stroke-ink/15" strokeWidth="1.5" />
        {/* inner arch */}
        <path d="M78 340V178a132 132 0 0 1 264 0v162" fill="none" className="stroke-brass" strokeWidth="1.5" />
        {/* sun */}
        <circle cx="210" cy="170" r="34" className="fill-brass-soft opacity-70" />
        {/* horizon + floor boards */}
        <path d="M78 270h264" fill="none" className="stroke-ink/20" strokeWidth="1.5" strokeDasharray="5 5" />
        <path d="M112 340l58-70M172 340l38-70M248 340l-10-70M308 340l-30-70" fill="none" className="stroke-ink/10" strokeWidth="1.5" />
        {/* pendant lamp */}
        <path d="M210 54v52" fill="none" className="stroke-ink" strokeWidth="2" strokeLinecap="round" />
        <path d="M186 134l24-28 24 28Z" className="fill-brass" />
        <circle cx="210" cy="140" r="4" className="fill-brass-soft" />
        {/* wall frames */}
        <rect x="100" y="166" width="36" height="46" rx="3" fill="none" className="stroke-ink/25" strokeWidth="1.5" />
        <circle cx="118" cy="183" r="7" fill="none" className="stroke-sage" strokeWidth="1.5" />
        <path d="M108 204l8-9 6 6 5-5 4 8" fill="none" className="stroke-sage" strokeWidth="1.5" strokeLinejoin="round" />
        <rect x="284" y="156" width="32" height="40" rx="3" fill="none" className="stroke-ink/25" strokeWidth="1.5" />
        <path d="M292 186c4-10 8-14 13-18" fill="none" className="stroke-sage" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="306" cy="166" r="5" className="fill-brass-soft" />
        {/* sofa */}
        <rect x="128" y="248" width="164" height="54" rx="14" className="fill-cream stroke-ink/30" strokeWidth="1.5" />
        <path d="M176 248v54M244 248v54" className="stroke-ink/15" strokeWidth="1.5" />
        <rect x="116" y="270" width="26" height="46" rx="11" className="fill-cream stroke-ink/30" strokeWidth="1.5" />
        <rect x="278" y="270" width="26" height="46" rx="11" className="fill-cream stroke-ink/30" strokeWidth="1.5" />
        <rect x="124" y="292" width="172" height="30" rx="10" className="fill-sage/25 stroke-ink/30" strokeWidth="1.5" />
        <rect x="150" y="256" width="26" height="26" rx="6" transform="rotate(-8 163 269)" className="fill-brass-soft" />
        <path d="M136 322v12M284 322v12" className="stroke-ink/40" strokeWidth="2" strokeLinecap="round" />
        {/* rug */}
        <ellipse cx="210" cy="334" rx="98" ry="9" fill="none" className="stroke-ink/15" strokeWidth="1.5" />
        {/* plant */}
        <path d="M318 340h44l-5-27h-34l-5 27Z" className="fill-brass opacity-80" />
        <path d="M340 313c-3-18-12-30-26-36M340 313c1-20 8-34 20-42M340 313c-5-14-1-26 2-36" fill="none" className="stroke-sage-deep" strokeWidth="2" strokeLinecap="round" />
        <circle cx="311" cy="274" r="8" className="fill-sage" />
        <circle cx="362" cy="268" r="8" className="fill-sage" />
        <circle cx="343" cy="272" r="7" className="fill-sage opacity-80" />
      </svg>
    </div>
  );
}

/** Concentric arch outlines used as decoration in the closing CTA. */
function ArchOutlineDecoration({
  className = "-bottom-14 -right-8",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 220 220"
      aria-hidden="true"
      className={`pointer-events-none absolute size-64 text-cream/15 ${className}`}
    >
      <path d="M20 220V110a90 90 0 0 1 180 0v110" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M45 220V118a65 65 0 0 1 130 0v102" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M70 220V126a40 40 0 0 1 80 0v94" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

const services = [
  {
    icon: <HomeIcon className="size-6" />,
    title: "Residential Interiors",
    description:
      "Homes planned room by room, around the way your family actually lives.",
  },
  {
    icon: <BuildingIcon className="size-6" />,
    title: "Commercial Interiors",
    description:
      "Workplaces and commercial spaces that work as hard as they look.",
  },
  {
    icon: <KitchenIcon className="size-6" />,
    title: "Modular Kitchens",
    description:
      "Kitchens fitted to the room, the cooking, and the daily routine.",
  },
  {
    icon: <PlanIcon className="size-6" />,
    title: "Space Planning",
    description:
      "Layouts that make small rooms feel generous and big rooms feel right.",
  },
  {
    icon: <RollerIcon className="size-6" />,
    title: "Renovation & Remodeling",
    description:
      "Existing spaces reworked, refreshed and brought back to life.",
  },
];

const process = [
  {
    title: "We read your brief",
    description:
      "Tell us where the space is and what you have in mind. Your note comes straight to the studio.",
  },
  {
    title: "We arrange a first conversation",
    description:
      "A short call or meeting to talk through scope, timeline and budget — honestly, before anything is drawn.",
  },
  {
    title: "We visit the space",
    description:
      "We see the room in person before the work is drawn up, so the design fits the space as it really is.",
  },
  {
    title: "Concept to handover",
    description:
      "Design, execution and finishing under one roof — one team from the first sketch to the final walkthrough.",
  },
];

const principles = [
  {
    icon: <HeartHomeIcon className="size-6" />,
    title: "Designed around you",
    description:
      "Every plan starts with how you live and work in the room — not a catalogue look copied from somewhere else.",
  },
  {
    icon: <ChatCheckIcon className="size-6" />,
    title: "Upfront about scope & budget",
    description:
      "Scope, timeline and budget are discussed in the first conversation, so there are no surprises later.",
  },
  {
    icon: <EyePlanIcon className="size-6" />,
    title: "Seen in person, then drawn",
    description:
      "We visit the actual space before designing it. Measurements and light on site shape the final plan.",
  },
];

export default function AboutPage() {
  return (
    <section className="w-full bg-cream px-4 py-10">
      <div className="container mx-auto">
        {/* Hero */}
        <header className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="max-w-3xl">
          <Reveal>
          <p className="flex items-center gap-3 text-[0.6875rem] uppercase tracking-[0.3em] text-muted-foreground">
            <span className="h-px w-8 bg-brass" aria-hidden="true" />
            About the studio
          </p>
          </Reveal>

          <Reveal delay={0.1}>
          <h1 className="mt-6 font-display text-4xl leading-[1.02] tracking-[-0.03em] text-balance text-ink sm:text-5xl lg:text-6xl">
            Spaces designed around{" "}
            <em className="italic text-brass">the way you live.</em>
          </h1>
          </Reveal>

          <Reveal delay={0.2}>
          <p className="mt-5 max-w-xl text-base leading-7 text-muted-foreground text-pretty">
            Kalptaru Design Studio is an interior design and space-planning
            studio based in Ghaziabad, working across Delhi NCR. For over a
            decade we have designed homes and workplaces — from a single room
            to a whole new space — and carried them through to handover.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link href="/contact" className={buttonVariants({ size: "lg" })}>
              Start a conversation
              <PiArrowUpRight aria-hidden="true" />
            </Link>
            <Link
              href="#what-we-do"
              className={buttonVariants({ variant: "outline", size: "lg" })}
            >
              What we do
            </Link>
          </div>
          </Reveal>
          </div>

          <Reveal delay={0.25} y={32}>
            <Float>
              <StudioArchIllustration />
            </Float>
          </Reveal>
        </header>

        {/* Story */}
        <div className="mt-16 grid gap-8 lg:grid-cols-[1fr_1.4fr] lg:gap-14">
          <Reveal className="lg:sticky lg:top-24 lg:self-start">
            <h2 className="font-display text-3xl tracking-[-0.02em] text-ink">
              A studio built on{" "}
              <em className="italic text-brass">conversation.</em>
            </h2>
            <div aria-hidden="true" className="mt-10 hidden lg:block">
              <StoryArchMotif />
            </div>
          </Reveal>

          <Reveal delay={0.12} className="flex flex-col gap-5 text-base leading-7 text-ink-soft">
            <p>
              Every project we take on starts the same way: a conversation
              about the rooms, how they are used today, and what they could
              become. Good design, in our experience, is mostly that — really
              listening first, then designing.
            </p>
            <p>
              We specialise in residential and commercial interiors,
              renovation and new-space design. That means one team can look
              after your space from the first concept sketch through execution
              to the final handover — no handing off between strangers.
            </p>
            <p>
              Whether it is a family home, a workplace, a kitchen that finally
              works properly, or an older space that needs a new life, we
              design for the way you actually live and work.
            </p>

            <Separator className="my-2 bg-ink/10" />

            <dl className="grid gap-6 sm:grid-cols-3">
              <div>
                <dt className="text-[0.6875rem] uppercase tracking-[0.2em] text-brass">
                  Where
                </dt>
                <dd className="mt-2 text-sm leading-6 text-ink">
                  Ghaziabad studio, working across Delhi NCR
                </dd>
              </div>
              <div>
                <dt className="text-[0.6875rem] uppercase tracking-[0.2em] text-brass">
                  What
                </dt>
                <dd className="mt-2 text-sm leading-6 text-ink">
                  Homes, workplaces, kitchens & renovations
                </dd>
              </div>
              <div>
                <dt className="text-[0.6875rem] uppercase tracking-[0.2em] text-brass">
                  How
                </dt>
                <dd className="mt-2 text-sm leading-6 text-ink">
                  Concept to handover, under one roof
                </dd>
              </div>
            </dl>
          </Reveal>
        </div>

        {/* Services */}
        <section
          id="what-we-do"
          aria-labelledby="about-services-heading"
          className="mt-20 scroll-mt-24"
        >
          <Reveal>
            <p className="flex items-center gap-3 text-[0.6875rem] uppercase tracking-[0.3em] text-muted-foreground">
              <span className="h-px w-8 bg-brass" aria-hidden="true" />
              What we do
            </p>

            <h2
              id="about-services-heading"
              className="mt-5 font-display text-3xl tracking-[-0.02em] text-ink sm:text-4xl"
            >
              Five ways we can help with{" "}
              <em className="italic text-brass">your space.</em>
            </h2>
          </Reveal>

          <ul className="mt-8 border-t border-ink/10">
            {services.map((service, index) => (
              <Reveal
                as="li"
                key={service.title}
                delay={index * 0.08}
                className="group flex flex-col gap-2 border-b border-ink/10 py-6 transition-colors sm:flex-row sm:items-baseline sm:gap-8"
              >
                <span
                  aria-hidden="true"
                  className="flex size-11 shrink-0 items-center justify-center rounded-full border border-ink/10 bg-parchment text-brass"
                >
                  {service.icon}
                </span>
                <h3 className="font-display text-xl tracking-[-0.01em] text-ink sm:w-72 sm:shrink-0">
                  {service.title}
                </h3>
                <p className="max-w-xl text-sm leading-6 text-ink-soft">
                  {service.description}
                </p>
                <PiArrowUpRight
                  aria-hidden="true"
                  className="ml-auto hidden size-5 shrink-0 text-brass opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100 sm:block"
                />
              </Reveal>
            ))}
          </ul>
        </section>

        {/* Process */}
        <section
          aria-labelledby="about-process-heading"
          className="mt-20 grid gap-8 lg:grid-cols-[1fr_1.4fr] lg:gap-14"
        >
          <Reveal>
            <p className="flex items-center gap-3 text-[0.6875rem] uppercase tracking-[0.3em] text-muted-foreground">
              <span className="h-px w-8 bg-brass" aria-hidden="true" />
              How we work
            </p>
            <h2
              id="about-process-heading"
              className="mt-5 font-display text-3xl tracking-[-0.02em] text-ink"
            >
              From first note to{" "}
              <em className="italic text-brass">final handover.</em>
            </h2>
            <Link
              href="/contact"
              className={buttonVariants({ size: "lg", className: "mt-6" })}
            >
              Tell us about your space
              <PiArrowUpRight aria-hidden="true" />
            </Link>
            <div aria-hidden="true" className="mt-12 hidden lg:block">
              <ProcessPathMotif />
            </div>
          </Reveal>

          <ol className="flex flex-col gap-6">
            {process.map((step, index) => (
              <Reveal as="li" key={step.title} delay={index * 0.1} className="flex gap-5">
                <span
                  aria-hidden="true"
                  className="flex size-10 shrink-0 items-center justify-center rounded-full border border-brass/40 font-display text-sm text-brass"
                >
                  {index + 1}
                </span>
                <div className="border-b border-ink/10 pb-6">
                  <h3 className="font-display text-lg tracking-[-0.01em] text-ink">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 max-w-xl text-sm leading-6 text-ink-soft">
                    {step.description}
                  </p>
                </div>
              </Reveal>
            ))}
          </ol>
        </section>

        {/* Principles */}
        <section aria-labelledby="about-principles-heading" className="mt-20">
          <h2
            id="about-principles-heading"
            className="sr-only"
          >
            How we approach every project
          </h2>
          <div className="grid gap-4 md:grid-cols-3">
            {principles.map((principle, index) => (
              <Reveal
                as="article"
                key={principle.title}
                delay={index * 0.1}
                className="relative overflow-hidden rounded-2xl border border-ink/10 bg-parchment p-6"
              >
                <MiniArchCorner />
                <span
                  aria-hidden="true"
                  className="mb-4 flex size-11 items-center justify-center rounded-full bg-sage/15 text-sage-deep"
                >
                  {principle.icon}
                </span>
                <h3 className="font-display text-xl tracking-[-0.01em] text-ink">
                  {principle.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-ink-soft">
                  {principle.description}
                </p>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Reviews */}
        <Reveal className="mt-6">
          <GoogleReviews />
        </Reveal>

        {/* Visit */}
        <Reveal>
          <ContactMap />
        </Reveal>

        {/* CTA */}
        <section
          aria-labelledby="about-cta-heading"
          className="relative mt-16 overflow-hidden rounded-2xl bg-sage-deep px-6 py-12 text-center md:py-16"
        >
          <ArchOutlineDecoration />
          <ArchOutlineDecoration className="-bottom-14 -left-8 -scale-x-100" />
          <Reveal className="relative mx-auto flex max-w-xl flex-col items-center">
            <h2
              id="about-cta-heading"
              className="font-display text-3xl tracking-[-0.02em] text-cream sm:text-4xl"
            >
              Have a space in mind?
            </h2>
            <p className="mt-3 text-sm leading-6 text-cream/85">
              Tell us about the rooms, how you use them, and what you would
              like them to become. We will take it from there.
            </p>
            <Link
              href="/contact"
              className={buttonVariants({ variant: "outline", size: "lg" })}
            >
              Start a conversation
              <PiArrowUpRight aria-hidden="true" />
            </Link>
          </Reveal>
        </section>
      </div>
    </section>
  );
}
