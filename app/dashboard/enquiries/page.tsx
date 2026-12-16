import type { Metadata } from "next";

import { EnquiriesTable } from "./enquiries-table";

export const metadata: Metadata = {
  title: "Enquiries",
  description:
    "Product and category enquiries from the website, newest first.",
  robots: { index: false, follow: false },
};

export default function EnquiriesDashboardPage() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-display text-3xl tracking-tight text-ink">
          Enquiries
        </h1>
        <p className="text-sm text-ink-soft">
          Enquiries visitors send from products and categories, newest first.
          Website contact-form messages live in the Contacts inbox.
        </p>
      </div>
      <EnquiriesTable />
    </div>
  );
}
