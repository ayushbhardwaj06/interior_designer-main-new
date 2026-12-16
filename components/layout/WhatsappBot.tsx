"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { XIcon } from "lucide-react";
import {
  PiArrowUpRight,
  PiBuildings,
  PiChatCircleText,
  PiClock,
  PiCookingPot,
  PiHouseLine,
  PiMapPinLine,
  PiPaintRoller,
  PiWhatsappLogo,
} from "react-icons/pi";

import { Button, buttonVariants } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

/**
 * Floating WhatsApp widget.
 *
 * The round button opens a bottom sheet styled like a chat card: a studio
 * greeting bubble, one-tap enquiry starters, and a free-text box — every
 * option opens WhatsApp (`wa.me`) with the message already typed.
 *
 * The number defaults to the studio's public listing number
 * (+91 93152 50890) and can be overridden with
 * `NEXT_PUBLIC_WHATSAPP_NUMBER` (digits only, country code included).
 */
const WHATSAPP_NUMBER = (
  process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "919315250890"
).replace(/\D/g, "");

function whatsappLink(message: string) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

const quickMessages = [
  {
    icon: PiHouseLine,
    label: "Home interiors enquiry",
    message:
      "Hello Kalptaru Design Studio, I have an enquiry about interiors for my home. Please share the next steps.",
  },
  {
    icon: PiCookingPot,
    label: "Modular kitchen enquiry",
    message:
      "Hello Kalptaru Design Studio, I would like to enquire about a modular kitchen. Please share the next steps.",
  },
  {
    icon: PiBuildings,
    label: "Office / commercial interiors",
    message:
      "Hello Kalptaru Design Studio, I have an enquiry about interiors for our commercial space. Please share the next steps.",
  },
  {
    icon: PiPaintRoller,
    label: "Renovation enquiry",
    message:
      "Hello Kalptaru Design Studio, I am looking to renovate my existing space. Please share the next steps.",
  },
  {
    icon: PiMapPinLine,
    label: "Book a studio visit",
    message:
      "Hello Kalptaru Design Studio, I would like to visit the studio. Please let me know a convenient time.",
  },
] as const;

export default function WhatsappBot() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [customMessage, setCustomMessage] = useState("");

  // The studio dashboard stays widget-free, like the footer.
  if (pathname.startsWith("/dashboard")) {
    return null;
  }

  function handleCustomSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const message = customMessage.trim();
    if (!message) return;

    window.open(whatsappLink(message), "_blank", "noopener,noreferrer");
    setOpen(false);
  }

  return (
    <>
      {/* Floating trigger */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Chat with Kalptaru Design Studio on WhatsApp"
        className="group fixed right-5 bottom-5 z-50 flex size-14 items-center justify-center rounded-full bg-[#25d366] text-white shadow-[0_10px_28px_rgba(18,140,73,0.4)] transition-transform duration-200 hover:scale-105 active:scale-95"
      >
        <span
          aria-hidden="true"
          className="absolute -top-0.5 -right-0.5 size-3.5 rounded-full border-2 border-cream bg-brass"
        />
        <PiWhatsappLogo className="size-7" aria-hidden="true" />
        <span className="pointer-events-none absolute right-full mr-3 hidden origin-right scale-95 rounded-full bg-ink px-3 py-1.5 text-xs font-medium whitespace-nowrap text-cream opacity-0 shadow-lg transition-all duration-200 group-hover:scale-100 group-hover:opacity-100 sm:block">
          Chat with us
        </span>
      </button>

      {/* Chat sheet */}
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          side="bottom"
          showCloseButton={false}
          className="mx-auto max-h-[88vh] w-full max-w-2xl gap-0 overflow-hidden rounded-t-3xl rounded-b-none border-ink/10 bg-parchment p-0 shadow-2xl sm:bottom-5 "
        >
          <SheetHeader className="sticky top-0 z-10 w-full shrink-0 gap-0 rounded-t-3xl border-b border-ink/10 bg-sage-deep px-5 py-4 text-left">
            <div className="flex items-center gap-3 pr-10">
              <span className="relative flex size-11 shrink-0 items-center justify-center rounded-full bg-[#25d366] text-white">
                <PiWhatsappLogo className="size-6" aria-hidden="true" />
                <span
                  aria-hidden="true"
                  className="absolute right-0 bottom-0 size-3 rounded-full border-2 border-sage-deep bg-[#25d366]"
                />
              </span>
              <div className="min-w-0">
                <SheetTitle className="font-display text-base tracking-[-0.01em] text-cream">
                  Kalptaru Design Studio
                </SheetTitle>
                <SheetDescription className="text-xs text-cream/75">
                  Usually replies within a few hours
                </SheetDescription>
              </div>
              <SheetClose
                render={
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Close chat"
                    className="absolute top-3 right-3 text-cream hover:bg-cream/15 hover:text-cream"
                  />
                }
              >
                <XIcon />
                <span className="sr-only">Close</span>
              </SheetClose>
            </div>
          </SheetHeader>

          <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-5 py-5">
            {/* Greeting bubble */}
            <div className="max-w-[88%] rounded-2xl rounded-tl-md bg-white p-4 shadow-sm ring-1 ring-ink/5">
              <p className="text-sm leading-6 text-ink">
                Hello! Welcome to Kalptaru Design Studio. Tell us about your
                space — or tap a starter below and we&apos;ll take it from
                there.
              </p>
              <p className="mt-2 text-right text-[0.65rem] text-muted-foreground">
                Studio
              </p>
            </div>

            {/* Quick starters */}
            <div className="flex flex-col gap-2">
              <p className="text-[0.6875rem] uppercase tracking-[0.2em] text-muted-foreground">
                Start a conversation
              </p>

              {quickMessages.map((item) => {
                const Icon = item.icon;

                return (
                  <a
                    key={item.label}
                    href={whatsappLink(item.message)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setOpen(false)}
                    className="group flex items-center gap-3 rounded-xl border border-ink/10 bg-white px-3.5 py-3 shadow-sm transition-colors hover:border-brass/50 hover:bg-cream/60"
                  >
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-sage/15 text-sage-deep">
                      <Icon className="size-4.5" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1 truncate text-sm font-medium text-ink">
                      {item.label}
                    </span>
                    <PiArrowUpRight
                      aria-hidden="true"
                      className="size-4 shrink-0 text-brass transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    />
                  </a>
                );
              })}
            </div>

            {/* Custom message */}
            <form onSubmit={handleCustomSubmit} className="flex flex-col gap-2.5">
              <label
                htmlFor="whatsapp-custom-message"
                className="text-[0.6875rem] uppercase tracking-[0.2em] text-muted-foreground"
              >
                Or write your own message
              </label>
              <Textarea
                id="whatsapp-custom-message"
                value={customMessage}
                onChange={(event) => setCustomMessage(event.target.value)}
                placeholder="Hi! I am looking for interiors for my…"
                rows={3}
                maxLength={500}
                className="resize-none bg-white"
              />
              <Button
                type="submit"
                disabled={customMessage.trim() === ""}
                className="w-full bg-[#25d366] text-white hover:bg-[#1eb856]"
              >
                <PiWhatsappLogo aria-hidden="true" />
                Send on WhatsApp
              </Button>
            </form>

            <div className="flex flex-col items-center gap-2.5 border-t border-ink/10 pt-4">
              <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <PiClock aria-hidden="true" className="size-3.5" />
                Studio hours: 10 am – 7 pm (Tuesday closed)
              </p>
              <Link
                href="/contact"
                onClick={() => setOpen(false)}
                className={cn(
                  buttonVariants({ variant: "outline", size: "sm" }),
                )}
              >
                <PiChatCircleText aria-hidden="true" />
                Prefer the contact form?
              </Link>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
