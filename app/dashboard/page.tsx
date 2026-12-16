import type { Metadata } from "next";
import Link from "next/link";
import {
  Activity,
  ArrowUpRight,
  ClipboardList,
  Images,
  Inbox,
  Mail,
  Package,
  type LucideIcon,
} from "lucide-react";

import { getContacts } from "@/actions/contactAction";
import { getNewsletters } from "@/actions/newsletterAction";
import { getMediaFiles } from "@/actions/mediaAction";
import { getEnquiries } from "@/actions/enquiryAction";
import {
  EnquiriesTrendChart,
  ProductEnquiriesChart,
  MediaMixChart,
  SubscribersGrowthChart,
  type MediaSlice,
  type TrendPoint,
} from "@/components/dashboard/overview-charts";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Overview",
  description:
    "Studio overview — enquiries, subscribers and media at a glance.",
  robots: { index: false, follow: false },
};

const DAY_MS = 24 * 60 * 60 * 1000;
const WINDOW_DAYS = 30;

const dayFormatter = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
});

const fullDateFormatter = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

function dayKey(iso: string) {
  return iso.slice(0, 10);
}

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

const IMAGE_EXTENSIONS = new Set([
  "avif",
  "gif",
  "jpeg",
  "jpg",
  "png",
  "svg",
  "webp",
]);
const VIDEO_EXTENSIONS = new Set(["mov", "mp4", "webm"]);

function mediaKind(name: string): MediaSlice["kind"] {
  const extension = name.split(".").pop()?.toLowerCase() ?? "";

  if (IMAGE_EXTENSIONS.has(extension)) return "images";
  if (VIDEO_EXTENSIONS.has(extension)) return "videos";
  if (extension === "pdf") return "pdfs";

  return "other";
}

function StatCard({
  href,
  icon: Icon,
  label,
  value,
  subtext,
}: {
  href: string;
  icon: LucideIcon;
  label: string;
  value: string;
  subtext: string;
}) {
  return (
    <Link href={href} className="group block">
      <Card className="h-full transition-colors group-hover:border-brass/50 group-hover:bg-parchment/70">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <span className="flex size-9 items-center justify-center rounded-full bg-sage/15 text-sage-deep">
              <Icon className="size-4.5" aria-hidden="true" />
            </span>
            <ArrowUpRight
              aria-hidden="true"
              className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </div>
          <CardDescription className="pt-3 text-[0.6875rem] uppercase tracking-[0.18em]">
            {label}
          </CardDescription>
          <CardTitle className="font-display text-3xl tracking-tight text-ink">
            {value}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-xs text-muted-foreground">{subtext}</p>
        </CardContent>
      </Card>
    </Link>
  );
}

export default async function DashboardPage() {
  const [contactsResult, subscribersResult, mediaResult, enquiriesResult] =
    await Promise.allSettled([
      getContacts(),
      getNewsletters(),
      getMediaFiles(),
      getEnquiries(),
    ]);

  const contacts =
    contactsResult.status === "fulfilled" ? contactsResult.value : [];
  const subscribers =
    subscribersResult.status === "fulfilled" ? subscribersResult.value : [];
  const media = mediaResult.status === "fulfilled" ? mediaResult.value : [];
  const productEnquiries =
    enquiriesResult.status === "fulfilled" ? enquiriesResult.value : [];

  const now = Date.now();
  const windowStart = now - WINDOW_DAYS * DAY_MS;
  const previousStart = now - WINDOW_DAYS * 2 * DAY_MS;

  const enquiriesInWindow = contacts.filter(
    (contact) => Date.parse(contact.createdAt) >= windowStart,
  ).length;
  const enquiriesBeforeWindow = contacts.filter((contact) => {
    const at = Date.parse(contact.createdAt);
    return at >= previousStart && at < windowStart;
  }).length;
  const productEnquiriesInWindow = productEnquiries.filter(
    (enquiry) => Date.parse(enquiry.createdAt) >= windowStart,
  ).length;
  const subscribersInWindow = subscribers.filter(
    (subscriber) => Date.parse(subscriber.createdAt) >= windowStart,
  ).length;
  const mediaTotalBytes = media.reduce((sum, file) => sum + file.size, 0);

  // Daily buckets for the last 30 days (contact + product enquiries per day, cumulative subscribers).
  const trend: TrendPoint[] = Array.from(
    { length: WINDOW_DAYS },
    (_, index) => {
      const dayStart = windowStart + index * DAY_MS;
      const key = new Date(dayStart).toISOString().slice(0, 10);
      const dayEnd = dayStart + DAY_MS;

      return {
        label: dayFormatter.format(new Date(dayStart)),
        enquiries: contacts.filter(
          (contact) => dayKey(contact.createdAt) === key,
        ).length,
        subscribers: subscribers.filter(
          (subscriber) => Date.parse(subscriber.createdAt) < dayEnd,
        ).length,
        productEnquiries: productEnquiries.filter(
          (enquiry) => dayKey(enquiry.createdAt) === key,
        ).length,
      };
    },
  );

  const mediaCounts: Record<MediaSlice["kind"], number> = {
    images: 0,
    videos: 0,
    pdfs: 0,
    other: 0,
  };

  for (const file of media) {
    mediaCounts[mediaKind(file.name)] += 1;
  }

  const mediaSlices: MediaSlice[] = (
    [
      ["images", "var(--chart-4)"],
      ["videos", "var(--chart-2)"],
      ["pdfs", "var(--chart-3)"],
      ["other", "var(--chart-5)"],
    ] as const
  ).map(([kind, fill]) => ({ kind, count: mediaCounts[kind], fill }));

  const latestEnquiry = contacts[0];

  return (
    <div className="mx-auto flex w-full flex-col gap-6 py-2">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="flex items-center gap-3 text-[0.6875rem] uppercase tracking-[0.3em] text-muted-foreground">
            <span className="h-px w-8 bg-brass" aria-hidden="true" />
            Studio admin
          </p>
          <h1 className="mt-3 font-display text-3xl tracking-[-0.02em] text-ink sm:text-4xl">
            Good to see you.
          </h1>
          <p className="mt-2 max-w-lg text-sm leading-6 text-ink-soft">
            Enquiries, Studio Letter subscribers and website media — at a
            glance.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/dashboard/media"
            className={buttonVariants({ size: "lg" })}
          >
            <Images aria-hidden="true" />
            Upload media
          </Link>
          <Link
            href="/dashboard/products"
            className={buttonVariants({ variant: "outline", size: "lg" })}
          >
            <Package aria-hidden="true" />
            Manage products
          </Link>
          <Link
            href="/dashboard/enquiries"
            className={buttonVariants({ variant: "outline", size: "lg" })}
          >
            <ClipboardList aria-hidden="true" />
            View enquiries
          </Link>
          <Link
            href="/"
            className={buttonVariants({ variant: "ghost", size: "lg" })}
          >
            View the site
            <ArrowUpRight aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          href="/dashboard/contact"
          icon={Inbox}
          label="Contact enquiries"
          value={String(contacts.length)}
          subtext={`${enquiriesInWindow} in the last 30 days · ${enquiriesBeforeWindow} before that`}
        />
        <StatCard
          href="/dashboard/newsletter"
          icon={Mail}
          label="Subscribers"
          value={String(subscribers.length)}
          subtext={`${subscribersInWindow} new in the last 30 days`}
        />
        <StatCard
          href="/dashboard/enquiries"
          icon={ClipboardList}
          label="Product enquiries"
          value={String(productEnquiries.length)}
          subtext={`${productEnquiriesInWindow} in the last 30 days`}
        />
        <StatCard
          href="/dashboard/media"
          icon={Images}
          label="Media files"
          value={String(media.length)}
          subtext={`${formatBytes(mediaTotalBytes)} stored on UploadThing`}
        />
        <StatCard
          href="/dashboard/contact"
          icon={Activity}
          label="Latest enquiry"
          value={
            latestEnquiry
              ? fullDateFormatter.format(new Date(latestEnquiry.createdAt))
              : "—"
          }
          subtext={
            latestEnquiry
              ? `${latestEnquiry.name} · ${latestEnquiry.location}`
              : "No enquiries yet"
          }
        />
      </div>

      {/* Charts */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="font-display text-xl tracking-[-0.01em] text-ink">
              Enquiries
            </CardTitle>
            <CardDescription>Daily enquiries, last 30 days</CardDescription>
          </CardHeader>
          <CardContent>
            <EnquiriesTrendChart data={trend} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-display text-xl tracking-[-0.01em] text-ink">
              Subscribers
            </CardTitle>
            <CardDescription>Cumulative growth, last 30 days</CardDescription>
          </CardHeader>
          <CardContent>
            <SubscribersGrowthChart data={trend} />
          </CardContent>
        </Card>
      </div>

      {/* Product enquiries chart + latest product enquiries */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="font-display text-xl tracking-[-0.01em] text-ink">
              Product enquiries
            </CardTitle>
            <CardDescription>Daily product & category enquiries, last 30 days</CardDescription>
          </CardHeader>
          <CardContent>
            <ProductEnquiriesChart data={trend} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-display text-xl tracking-[-0.01em] text-ink">
              Latest product enquiries
            </CardTitle>
            <CardDescription>From products & categories, newest first</CardDescription>
            <CardAction>
              <Link
                href="/dashboard/enquiries"
                className="inline-flex items-center gap-1 text-xs font-medium text-ink underline decoration-brass decoration-2 underline-offset-4 transition-colors hover:text-brass"
              >
                View all
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </Link>
            </CardAction>
          </CardHeader>
          <CardContent>
            {productEnquiries.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                No product enquiries yet.
              </p>
            ) : (
              <ul>
                {productEnquiries.slice(0, 5).map((enquiry) => (
                  <li
                    key={enquiry.id}
                    className="flex items-center gap-3 border-b border-ink/10 py-3 last:border-0 last:pb-0"
                  >
                    <span
                      aria-hidden="true"
                      className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brass/15 text-[0.65rem] font-semibold text-brass"
                    >
                      {initials(enquiry.name)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-ink">
                        {enquiry.subjectTitle}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {enquiry.name} · {enquiry.location}
                      </p>
                    </div>
                    <time
                      dateTime={enquiry.createdAt}
                      className="shrink-0 text-xs whitespace-nowrap text-muted-foreground"
                    >
                      {dayFormatter.format(new Date(enquiry.createdAt))}
                    </time>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent activity + media mix */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="font-display text-xl tracking-[-0.01em] text-ink">
              Latest contact enquiries
            </CardTitle>
            <CardDescription>
              Newest first, from the contact form
            </CardDescription>
            <CardAction>
              <Link
                href="/dashboard/contact"
                className="inline-flex items-center gap-1 text-xs font-medium text-ink underline decoration-brass decoration-2 underline-offset-4 transition-colors hover:text-brass"
              >
                View all
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </Link>
            </CardAction>
          </CardHeader>
          <CardContent>
            {contacts.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                No enquiries yet.
              </p>
            ) : (
              <ul>
                {contacts.slice(0, 5).map((contact) => (
                  <li
                    key={contact.id}
                    className="flex items-center gap-3 border-b border-ink/10 py-3 last:border-0 last:pb-0"
                  >
                    <span
                      aria-hidden="true"
                      className="flex size-9 shrink-0 items-center justify-center rounded-full bg-sage/20 text-[0.65rem] font-semibold text-sage-deep"
                    >
                      {initials(contact.name)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-ink">
                        {contact.name}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {contact.location}
                      </p>
                    </div>
                    <time
                      dateTime={contact.createdAt}
                      className="shrink-0 text-xs whitespace-nowrap text-muted-foreground"
                    >
                      {dayFormatter.format(new Date(contact.createdAt))}
                    </time>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-display text-xl tracking-[-0.01em] text-ink">
              Latest subscribers
            </CardTitle>
            <CardDescription>
              Studio Letter sign-ups, newest first
            </CardDescription>
            <CardAction>
              <Link
                href="/dashboard/newsletter"
                className="inline-flex items-center gap-1 text-xs font-medium text-ink underline decoration-brass decoration-2 underline-offset-4 transition-colors hover:text-brass"
              >
                View all
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </Link>
            </CardAction>
          </CardHeader>
          <CardContent>
            {subscribers.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                No subscribers yet.
              </p>
            ) : (
              <ul>
                {subscribers.slice(0, 5).map((subscriber) => (
                  <li
                    key={subscriber.id}
                    className="flex items-center gap-3 border-b border-ink/10 py-3 last:border-0 last:pb-0"
                  >
                    <span
                      aria-hidden="true"
                      className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brass/15 text-[0.65rem] font-semibold text-brass"
                    >
                      {initials(subscriber.email)}
                    </span>
                    <p
                      className="min-w-0 flex-1 truncate text-sm font-medium text-ink"
                      title={subscriber.email}
                    >
                      {subscriber.email}
                    </p>
                    <time
                      dateTime={subscriber.createdAt}
                      className="shrink-0 text-xs whitespace-nowrap text-muted-foreground"
                    >
                      {dayFormatter.format(new Date(subscriber.createdAt))}
                    </time>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-display text-xl tracking-[-0.01em] text-ink">
              Media mix
            </CardTitle>
            <CardDescription>Uploaded files by type</CardDescription>
            <CardAction>
              <Link
                href="/dashboard/media"
                className="inline-flex items-center gap-1 text-xs font-medium text-ink underline decoration-brass decoration-2 underline-offset-4 transition-colors hover:text-brass"
              >
                Open library
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </Link>
            </CardAction>
          </CardHeader>
          <CardContent>
            <MediaMixChart data={mediaSlices} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
