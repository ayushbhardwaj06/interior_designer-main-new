import type { Metadata } from "next";
import { Fraunces } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import Providers from "@/providers";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import WhatsappBot from "@/components/layout/WhatsappBot";
import { getSiteUrl } from "@/lib/site";

const fraunces = Fraunces({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-fraunces",
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: "Kalptaru Design Studio — Interior Design & Space Planning",
    template: "%s | Kalptaru Design Studio",
  },
  description:
    "Kalptaru Design Studio transforms residential and commercial spaces into functional, attractive, and personal environments — interior design, renovation, and new-space design from concept to execution.",
  keywords: [
    "interior design studio",
    "space planning",
    "residential interiors",
    "commercial interiors",
    "interior renovation",
    "new space design",
  ],
  applicationName: "Kalptaru Design Studio",
  openGraph: {
    url: "/",
    title: "Kalptaru Design Studio — Interior Design & Space Planning",
    description:
      "Interior design, renovation, and new-space design for residential and commercial spaces — from the first conversation to the final handover.",
    type: "website",
    locale: "en_IN",
    siteName: "Kalptaru Design Studio",
  },
  twitter: {
    card: "summary_large_image",
    title: "Kalptaru Design Studio — Interior Design & Space Planning",
    description:
      "Interior design, renovation, and new-space design for residential and commercial spaces — from the first conversation to the final handover.",
  },
};

const localBusinessJsonLd = {
  "@context": "https://schema.org",
  "@type": "HomeAndConstructionBusiness",
  name: "Kalptaru Design Studio",
  description:
    "Interior design and space planning for residential and commercial spaces — from the first conversation to the final handover.",
  url: getSiteUrl(),
  telephone: "+91-93152-50890",
  address: {
    "@type": "PostalAddress",
    streetAddress:
      "2nd Floor, Nehru Housing Society, Plot No. 71, Ambedkar Road, Kalka Garhi, Naya Ganj",
    addressLocality: "Ghaziabad",
    addressRegion: "Uttar Pradesh",
    postalCode: "201001",
    addressCountry: "IN",
  },
  geo: { "@type": "GeoCoordinates", latitude: 28.660677, longitude: 77.431532 },
  areaServed: "Delhi NCR",
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
      opens: "10:00",
      closes: "19:00",
    },
  ],
  sameAs: ["https://www.instagram.com/kalptarudesignstudio.kds/"],
  aggregateRating: {
    "@type": "AggregateRating",
    ratingValue: "4.7",
    reviewCount: "41",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={cn(
        "h-full",
        "antialiased",
        "--font-fraunces",
        fraunces.variable,
      )}
      suppressHydrationWarning
    >
      <body className="flex min-h-full flex-col" suppressHydrationWarning>
        <Providers>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <WhatsappBot />
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(localBusinessJsonLd),
            }}
          />
        </Providers>
      </body>
    </html>
  );
}
