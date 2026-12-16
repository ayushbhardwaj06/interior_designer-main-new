"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { PiArrowUpRight, PiList, PiX } from "react-icons/pi";

import Logo from "./Logo";
import UserButton from "../auth/UserButton";
import { Button } from "../ui/button";
import {
  Sheet,
  SheetContent,
  SheetTitle,
} from "../ui/sheet";
import { cn } from "@/lib/utils";

const quickLinks = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about" },
  { label: "Categories", href: "/categories" },
  { label: "Gallery", href: "/gallery" },
  { label: "Blog", href: "/blog" },
  { label: "Products & Services", href: "/products-services" },
  { label: "Contact Us", href: "/contact" },
];

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function Header() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  if (pathname.startsWith("/dashboard")) {
    return null;
  }

  return (
    <header className="sticky top-0 z-50 flex h-20 w-full items-center justify-center rounded-b-2xl border-b border-ink/15 bg-cream/80 px-4 text-ink backdrop-blur-xs">
      <div className="container mx-auto flex items-center justify-between gap-4">
        <Logo />

        {/* Desktop quick links */}
        <nav
          aria-label="Primary"
          className="hidden items-center gap-1 rounded-full border border-ink/10 bg-parchment/80 p-1 shadow-[0_2px_10px_rgba(27,24,20,0.05)] backdrop-blur-sm lg:flex"
        >
          {quickLinks.map((item) => {
            const active = isActive(pathname, item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-full px-4 py-1.5 text-sm font-medium whitespace-nowrap transition-all duration-200",
                  active
                    ? "bg-sage-deep text-cream shadow-sm"
                    : "text-ink-soft hover:bg-white/80 hover:text-ink",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <UserButton />

          {/* Mobile menu trigger */}
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="lg:hidden"
            aria-label="Open menu"
            onClick={() => setMenuOpen(true)}
          >
            <PiList className="size-6" aria-hidden="true" />
          </Button>
        </div>
      </div>

      {/* Mobile sheet menu */}
      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent
          side="right"
          showCloseButton={false}
          className="w-[85vw] max-w-sm gap-0 border-l border-ink/10 bg-parchment p-0"
        >
          <div className="flex items-center justify-between border-b border-ink/10 px-5 py-4">
            <SheetTitle className="sr-only">Site menu</SheetTitle>
            <Logo />
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="Close menu"
              onClick={() => setMenuOpen(false)}
            >
              <PiX className="size-5" aria-hidden="true" />
            </Button>
          </div>

          <nav aria-label="Mobile" className="flex flex-col gap-1 p-4">
            {quickLinks.map((item, index) => {
              const active = isActive(pathname, item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setMenuOpen(false)}
                  className={cn(
                    "group flex items-center gap-3 rounded-xl px-4 py-3.5 transition-colors",
                    active
                      ? "bg-sage-deep text-cream"
                      : "text-ink hover:bg-cream/70",
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "font-display text-xs tracking-[0.2em]",
                      active ? "text-cream/70" : "text-brass",
                    )}
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="font-display text-lg tracking-[-0.01em]">
                    {item.label}
                  </span>
                  <PiArrowUpRight
                    aria-hidden="true"
                    className="ml-auto size-4 shrink-0 opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </Link>
              );
            })}
          </nav>

          <div className="mt-auto border-t border-ink/10 p-5">
            <p className="text-sm text-ink-soft">
              Have a space in mind?{" "}
              <Link
                href="/contact"
                onClick={() => setMenuOpen(false)}
                className="font-medium text-ink underline decoration-brass decoration-2 underline-offset-4 hover:text-brass"
              >
                Start a conversation
              </Link>
            </p>
          </div>
        </SheetContent>
      </Sheet>
    </header>
  );
}
