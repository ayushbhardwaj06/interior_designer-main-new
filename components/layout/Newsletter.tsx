"use client";

import { useState, type FormEvent } from "react";

import {
  PiArrowUpRight,
  PiCheck,
  PiCheckCircle,
  PiEnvelopeSimple,
  PiSpinnerGap,
} from "react-icons/pi";

import { useNewsletter } from "@/hooks/use-newsletter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const perks = [
  "One thoughtful letter a month",
  "Rooms, materials & life on site",
  "No noise — unsubscribe anytime",
];

/** Concentric arch outlines echoing the studio motif, used as decoration. */
function ArchDecoration({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 220 220"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M20 220V110a90 90 0 0 1 180 0v110"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M45 220V118a65 65 0 0 1 130 0v102"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M70 220V126a40 40 0 0 1 80 0v94"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      />
    </svg>
  );
}

function Sparkle({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2Z"
        fill="currentColor"
      />
    </svg>
  );
}

export default function Newsletter() {
  const [email, setEmail] = useState("");

  const {
    mutate,
    isPending,
    isError,
    error,
    isSubscribed,
    fieldErrors,
    reset,
  } = useNewsletter();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const value = email.trim();
    if (!value) return;

    mutate({ email: value });
  }

  function handleSubscribed() {
    reset();
    setEmail("");
  }

  const errorMessage = isError ? error?.message : fieldErrors.email;

  return (
    <section
      aria-labelledby="newsletter-heading"
      className="relative overflow-hidden border-y border-ink/10 bg-parchment"
    >
      <ArchDecoration className="pointer-events-none absolute -bottom-16 -right-10 size-72 text-ink/10" />
      <ArchDecoration className="pointer-events-none absolute -left-16 -top-20 size-56 -scale-x-100 text-ink/[0.07]" />
      <Sparkle className="absolute right-[34%] top-10 hidden size-4 rotate-12 text-brass/60 lg:block" />

      <div className="container relative mx-auto grid items-center gap-10 px-4 py-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:py-16">
        {/* Copy */}
        <div className="max-w-xl">
          <p className="flex items-center gap-3 text-[0.6875rem] uppercase tracking-[0.3em] text-brass">
            <span className="h-px w-8 bg-brass" aria-hidden="true" />
            The Studio Letter
          </p>

          <h2
            id="newsletter-heading"
            className="mt-5 font-display text-3xl leading-[1.08] tracking-[-0.02em] text-balance text-ink sm:text-4xl lg:text-[2.75rem]"
          >
            Notes from the studio,{" "}
            <em className="italic text-brass">once a month.</em>
          </h2>

          <p className="mt-4 text-sm leading-7 text-ink-soft sm:text-base">
            One thoughtful letter about the rooms we&apos;re designing, the
            materials we reach for, and what is actually happening on site.
          </p>

          <ul className="mt-6 flex flex-col gap-2.5">
            {perks.map((perk) => (
              <li
                key={perk}
                className="flex items-center gap-2.5 text-sm text-ink-soft"
              >
                <span
                  aria-hidden="true"
                  className="flex size-5 shrink-0 items-center justify-center rounded-full bg-sage-deep text-cream"
                >
                  <PiCheck className="size-3" />
                </span>
                {perk}
              </li>
            ))}
          </ul>
        </div>

        {/* Form / success card */}
        <div className="relative">
          <Sparkle className="absolute -left-3 -top-3 z-10 size-5 -rotate-12 text-brass" />

          {isSubscribed ? (
            <div className="rounded-2xl border border-ink/10 bg-white/80 p-6 shadow-[0_16px_40px_rgba(27,24,20,0.08)] sm:p-8">
              <span className="flex size-12 items-center justify-center rounded-full bg-sage-deep text-cream">
                <PiCheckCircle className="size-6" aria-hidden="true" />
              </span>

              <h3 className="mt-4 font-display text-2xl tracking-[-0.01em] text-ink">
                You&apos;re on the list
              </h3>

              <p className="mt-2 text-sm leading-6 text-ink-soft">
                Thanks for subscribing. We&apos;ll be in touch soon — the next
                Studio Letter is on its way.
              </p>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleSubscribed}
                className="mt-5"
              >
                Subscribe another email
              </Button>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="rounded-2xl border border-ink/10 bg-white/80 p-6 shadow-[0_16px_40px_rgba(27,24,20,0.08)] sm:p-8"
            >
              <div className="flex items-center gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brass/15 text-brass">
                  <PiEnvelopeSimple className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-medium text-ink">
                    Join the Studio Letter
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Free, once a month, no spam.
                  </p>
                </div>
              </div>

              <div className="mt-5 flex flex-col gap-3">
                <div>
                  <label htmlFor="newsletter-email" className="sr-only">
                    Email address
                  </label>
                  <Input
                    id="newsletter-email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    aria-invalid={Boolean(isError) || undefined}
                    aria-describedby={
                      isError ? "newsletter-error" : "newsletter-hint"
                    }
                    className="h-11 w-full bg-cream/60"
                  />
                  {isError ? (
                    <p
                      id="newsletter-error"
                      role="alert"
                      className="mt-2 text-sm leading-5 text-destructive"
                    >
                      {errorMessage}
                    </p>
                  ) : (
                    <p
                      id="newsletter-hint"
                      className="mt-2 text-xs leading-5 text-muted-foreground"
                    >
                      We&apos;ll only ever email you the Studio Letter.
                    </p>
                  )}
                </div>

                <Button
                  type="submit"
                  size="lg"
                  disabled={isPending}
                  className="w-full"
                >
                  {isPending ? (
                    <>
                      <PiSpinnerGap className="animate-spin" aria-hidden="true" />
                      Subscribing…
                    </>
                  ) : (
                    <>
                      Subscribe
                      <PiArrowUpRight aria-hidden="true" />
                    </>
                  )}
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
