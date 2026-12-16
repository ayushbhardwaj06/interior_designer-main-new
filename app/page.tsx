import GoogleReviews from "@/components/layout/GoogleReviews";
import Newsletter from "@/components/layout/Newsletter";
import { Reveal } from "@/components/about/motion";
import HomeContent from "@/components/home/home-content";

/**
 * Homepage shell. Data sections (hero, categories, products) live in
 * `HomeContent` and fetch through TanStack hooks — no direct queries here.
 */
export default function Home() {
  return (
    <div className="py-10">
      <HomeContent />

      {/* ------------------------------ Reviews ----------------------------- */}
      <Reveal>
        <GoogleReviews />
      </Reveal>

      {/* ----------------------------- Newsletter ----------------------------- */}
      <Newsletter />
    </div>
  );
}
