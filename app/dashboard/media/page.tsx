import type { Metadata } from "next";

import MediaManager from "./media-manager";

export const metadata: Metadata = {
  title: "Media",
  description: "Upload and manage photos and files for the studio website.",
  robots: { index: false, follow: false },
};

export default function MediaDashboardPage() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-display text-3xl tracking-tight text-ink">Media</h1>
        <p className="text-sm text-ink-soft">
          Upload photos and files for the website, then copy their links
          anywhere you need them.
        </p>
      </div>
      <MediaManager />
    </div>
  );
}
