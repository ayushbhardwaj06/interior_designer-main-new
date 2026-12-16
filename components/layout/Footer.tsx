"use client";

import Logo from "./Logo";
import {
  PiInstagramLogo,
  PiFacebookLogo,
  PiArrowUpRight,
} from "react-icons/pi";
import { Separator } from "../ui/separator";
import Link from "next/link";
import { IoLocationSharp } from "react-icons/io5";

import { usePublicCategories } from "@/hooks/use-category";
import { Skeleton } from "@/components/ui/skeleton";
import { usePathname } from "next/navigation";

const socialLinks = [
  {
    icon: PiFacebookLogo,
    link: "https://facebook.com",
    label: "Facebook",
  },
  {
    icon: PiInstagramLogo,
    link: "https://www.instagram.com/kalptarudesignstudio.kds/",
    label: "Instagram",
  },
];

const quickLinks = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about" },
  { label: "Categories", href: "/categories" },
  { label: "Gallery", href: "/gallery" },
  { label: "Blog", href: "/blog" },
  { label: "Our Products & Services", href: "/products-services" },
  { label: "Contact Us", href: "/contact" },
];

export default function Footer() {
  const pathname = usePathname();
  // Hooks must run unconditionally — keep the query above the early return.
  const { data, isLoading, isError } = usePublicCategories();
  const recentCategories = [...(data ?? [])]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 5);

  if (pathname.startsWith("/dashboard")) {
    return null;
  }

  return (
    <footer className="w-full px-4">
      <div className="container mx-auto flex flex-col gap-8 rounded-t-2xl bg-sage-deep p-6 md:p-10 text-cream">
        {/* Main Footer */}
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
          {/* Brand */}
          <div className="flex max-w-sm flex-col items-start gap-4">
            <Logo />

            <p className="text-sm leading-7 italic text-cream/85">
              Interior design and space planning for residential and commercial
              spaces — from the first conversation to the final handover.
            </p>

            <Link
              href="https://maps.app.goo.gl/CFQ6UmafVDiCGAXQ6"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-start gap-2 text-sm leading-6 text-cream/85 transition-opacity hover:opacity-100"
            >
              <IoLocationSharp className="mt-1 shrink-0 text-lg" />
              <span>
                2nd Floor, Nehru Housing Society, Plot No. 71, Ambedkar Road,
                Kalka Garhi, Naya Ganj, Ghaziabad, Uttar Pradesh 201001
              </span>
            </Link>
          </div>

          {/* Recent categories */}
          <div className="flex flex-col items-start gap-4">
            <h3 className="border-b border-cream/25 pb-2 text-sm uppercase tracking-widest">
              Categories
            </h3>

            <ul className="flex flex-col gap-3">
              {isLoading ? (
                <>
                  {[0, 1, 2].map((index) => (
                    <li key={index}>
                      <Skeleton className="h-4 w-40 bg-cream/20" />
                    </li>
                  ))}
                </>
              ) : !isError && recentCategories.length > 0 ? (
                recentCategories.map((category) => (
                  <li key={category.id}>
                    <Link
                      href={`/products-services?category=${category.slug}`}
                      className="text-sm text-cream/85 transition-colors hover:text-cream"
                    >
                      {category.name}
                    </Link>
                  </li>
                ))
              ) : (
                <li className="text-sm text-cream/60">Coming soon</li>
              )}
            </ul>
          </div>

          {/* Quick Links */}
          <div className="flex flex-col items-start gap-4">
            <h3 className="border-b border-cream/25 pb-2 text-sm uppercase tracking-widest">
              Quick Links
            </h3>

            <ul className="flex flex-col gap-3">
              {quickLinks.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="text-sm text-cream/85 transition-colors hover:text-cream"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Connect */}
          <div className="flex flex-col items-start gap-4">
            <h3 className="border-b border-cream/25 pb-2 text-sm uppercase tracking-widest">
              Connect
            </h3>

            <p className="text-sm leading-6 text-cream/85">
              Have a space in mind? Let's create something beautiful together.
            </p>

            <Link
              href="/contact"
              className="group flex items-center gap-2 border-b border-cream pb-1 text-sm"
            >
              Start a Conversation
              <PiArrowUpRight className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
            </Link>

            <div className="mt-2 flex items-center gap-4">
              {socialLinks.map((social) => {
                const Icon = social.icon;

                return (
                  <Link
                    key={social.label}
                    href={social.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    className="text-xl text-cream/85 transition-all hover:-translate-y-1 hover:text-cream"
                  >
                    <Icon className="size-10" />
                  </Link>
                );
              })}
            </div>
          </div>
        </div>

        <Separator className="bg-cream/25" />

        {/* Bottom Footer */}
        <div className="flex flex-col items-center justify-between gap-3 text-center text-xs text-cream/85 sm:flex-row sm:text-left">
          <p>
            © {new Date().getFullYear()} Kalptaru Design Studio. All rights
            reserved.
          </p>

          <nav
            aria-label="Legal"
            className="flex items-center gap-5 uppercase tracking-[0.18em]"
          >
            <Link
              href="/privacy"
              className="transition-colors hover:text-cream"
            >
              Privacy
            </Link>
            <Link href="/terms" className="transition-colors hover:text-cream">
              Terms
            </Link>
          </nav>

          <p className="italic">Designed with intention. Crafted with care.</p>
        </div>
      </div>
    </footer>
  );
}
