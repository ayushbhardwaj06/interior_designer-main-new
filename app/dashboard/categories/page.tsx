import type { Metadata } from "next";

import CategoriesManager from "./categories-manager";

export const metadata: Metadata = {
  title: "Categories",
  description: "Add, edit and delete categories for the studio website.",
  robots: { index: false, follow: false },
};

export default function CategoriesDashboardPage() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-display text-3xl tracking-tight text-ink">
          Categories
        </h1>
        <p className="text-sm text-ink-soft">
          Organise projects and pages by category. Add a new one, or edit and
          delete existing ones right here.
        </p>
      </div>
      <CategoriesManager />
    </div>
  );
}
