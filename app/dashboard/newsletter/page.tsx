import { NewsletterTable } from "./newsletter-table";

export default function NewsletterDashboardPage() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-display text-3xl tracking-tight text-ink">
          Newsletter
        </h1>
        <p className="text-sm text-ink-soft">
          Studio Letter subscribers from the website, newest first.
        </p>
      </div>
      <NewsletterTable />
    </div>
  );
}
