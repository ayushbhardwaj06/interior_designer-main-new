"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from "recharts";

import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";

export type TrendPoint = {
  label: string;
  enquiries: number;
  subscribers: number;
  productEnquiries: number;
};

export type MediaSlice = {
  kind: "images" | "videos" | "pdfs" | "other";
  count: number;
  fill: string;
};

const enquiriesConfig = {
  enquiries: {
    label: "Enquiries",
    color: "var(--chart-4)",
  },
} satisfies ChartConfig;

const productEnquiriesConfig = {
  productEnquiries: {
    label: "Product enquiries",
    color: "var(--chart-2)",
  },
} satisfies ChartConfig;

const subscribersConfig = {
  subscribers: {
    label: "Subscribers",
    color: "var(--chart-1)",
  },
} satisfies ChartConfig;

const mediaConfig = {
  images: {
    label: "Images",
    color: "var(--chart-4)",
  },
  videos: {
    label: "Videos",
    color: "var(--chart-2)",
  },
  pdfs: {
    label: "PDFs",
    color: "var(--chart-3)",
  },
  other: {
    label: "Other",
    color: "var(--chart-5)",
  },
} satisfies ChartConfig;

const axisTickProps = {
  tickLine: false,
  axisLine: false,
  tickMargin: 8,
} as const;

export function EnquiriesTrendChart({ data }: { data: TrendPoint[] }) {
  return (
    <ChartContainer config={enquiriesConfig} className="h-[260px] w-full">
      <AreaChart data={data} margin={{ left: 0, right: 8 }}>
        <defs>
          <linearGradient id="fillEnquiries" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="var(--color-enquiries)" stopOpacity={0.35} />
            <stop offset="95%" stopColor="var(--color-enquiries)" stopOpacity={0.05} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} />
        <XAxis
          dataKey="label"
          {...axisTickProps}
          minTickGap={32}
          tickFormatter={(value: string) => value}
        />
        <YAxis {...axisTickProps} allowDecimals={false} width={24} />
        <ChartTooltip
          cursor={false}
          content={<ChartTooltipContent indicator="dot" />}
        />
        <Area
          type="monotone"
          dataKey="enquiries"
          stroke="var(--color-enquiries)"
          strokeWidth={2}
          fill="url(#fillEnquiries)"
        />
      </AreaChart>
    </ChartContainer>
  );
}

export function SubscribersGrowthChart({ data }: { data: TrendPoint[] }) {
  return (
    <ChartContainer config={subscribersConfig} className="h-[260px] w-full">
      <AreaChart data={data} margin={{ left: 0, right: 8 }}>
        <defs>
          <linearGradient id="fillSubscribers" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="var(--color-subscribers)" stopOpacity={0.35} />
            <stop offset="95%" stopColor="var(--color-subscribers)" stopOpacity={0.05} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="label" {...axisTickProps} minTickGap={32} />
        <YAxis {...axisTickProps} allowDecimals={false} width={24} />
        <ChartTooltip
          cursor={false}
          content={<ChartTooltipContent indicator="dot" />}
        />
        <Area
          type="monotone"
          dataKey="subscribers"
          stroke="var(--color-subscribers)"
          strokeWidth={2}
          fill="url(#fillSubscribers)"
        />
      </AreaChart>
    </ChartContainer>
  );
}

export function ProductEnquiriesChart({ data }: { data: TrendPoint[] }) {
  return (
    <ChartContainer config={productEnquiriesConfig} className="h-[260px] w-full">
      <AreaChart data={data} margin={{ left: 0, right: 8 }}>
        <defs>
          <linearGradient id="fillProductEnquiries" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="var(--color-productEnquiries)" stopOpacity={0.35} />
            <stop offset="95%" stopColor="var(--color-productEnquiries)" stopOpacity={0.05} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="label" {...axisTickProps} minTickGap={32} />
        <YAxis {...axisTickProps} allowDecimals={false} width={24} />
        <ChartTooltip
          cursor={false}
          content={<ChartTooltipContent indicator="dot" />}
        />
        <Area
          type="monotone"
          dataKey="productEnquiries"
          stroke="var(--color-productEnquiries)"
          strokeWidth={2}
          fill="url(#fillProductEnquiries)"
        />
      </AreaChart>
    </ChartContainer>
  );
}

export function MediaMixChart({ data }: { data: MediaSlice[] }) {
  const total = data.reduce((sum, slice) => sum + slice.count, 0);

  if (total === 0) {
    return (
      <div className="flex h-[260px] items-center justify-center px-6 text-center text-sm text-muted-foreground">
        No media uploaded yet. New uploads will appear here by type.
      </div>
    );
  }

  return (
    <ChartContainer config={mediaConfig} className="h-[260px] w-full">
      <PieChart>
        <ChartTooltip
          cursor={false}
          content={<ChartTooltipContent hideLabel />}
        />
        <Pie
          data={data}
          dataKey="count"
          nameKey="kind"
          innerRadius={58}
          outerRadius={84}
          paddingAngle={2}
          cornerRadius={4}
          strokeWidth={0}
        >
          {data.map((slice) => (
            <Cell key={slice.kind} fill={slice.fill} />
          ))}
        </Pie>
        <ChartLegend
          content={<ChartLegendContent nameKey="kind" />}
          className="-translate-y-2 flex-wrap gap-2 [&_.recharts-legend-item]:flex [&_.recharts-legend-item]:items-center [&_.recharts-legend-item]:gap-1.5"
        />
      </PieChart>
    </ChartContainer>
  );
}
