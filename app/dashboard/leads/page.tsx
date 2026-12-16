import type { Metadata } from "next";

import PipelineBoard from "./pipeline-board";

export const metadata: Metadata = {
  title: "Leads Pipeline",
  description:
    "Track website contacts and product enquiries from New to Converted.",
  robots: { index: false, follow: false },
};

export default function LeadsDashboardPage() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-display text-3xl tracking-tight text-ink">
          Leads Pipeline
        </h1>
        <p className="text-sm text-ink-soft">
          Every contact-form message and product/category enquiry in one
          board — drag each lead from New to Converted as you work it.
        </p>
      </div>
      <PipelineBoard />
    </div>
  );
}
