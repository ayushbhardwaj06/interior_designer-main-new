import type { Metadata } from "next";

import ProductsManager from "./products-manager";

export const metadata: Metadata = {
  title: "Products",
  description: "Add, edit and delete products showcased on the website.",
  robots: { index: false, follow: false },
};

export default function ProductsDashboardPage() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-display text-3xl tracking-tight text-ink">
          Products
        </h1>
        <p className="text-sm text-ink-soft">
          Products showcased by category on the website. Add a new one, or
          edit and delete existing ones right here.
        </p>
      </div>
      <ProductsManager />
    </div>
  );
}
