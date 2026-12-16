"use client";

import { useState } from "react";
import Link from "next/link";
import { createColumnHelper } from "@tanstack/react-table";
import { PiPencilSimple, PiTrash, PiX } from "react-icons/pi";

import { DataTableColumnHeader } from "@/components/data-table/data-table-column-header";
import type { DataTableFeatures } from "@/components/data-table/data-table-features";
import { useDeleteBlogPost } from "@/hooks/use-blog";
import type { BlogRow } from "@/schemas/blogSchema";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";

const columnHelper = createColumnHelper<DataTableFeatures, BlogRow>();

const dateFormatter = new Intl.DateTimeFormat("en-IN", {
  day: "2-digit",
  month: "short",
  year: "numeric",
});

function initials(title: string) {
  return title
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

function BlogRowActions({ post }: { post: BlogRow }) {
  const [confirming, setConfirming] = useState(false);
  const deleteMutation = useDeleteBlogPost(() => setConfirming(false));

  if (confirming) {
    return (
      <div className="flex items-center justify-end gap-1.5">
        <Button
          variant="destructive"
          size="sm"
          disabled={deleteMutation.isPending}
          onClick={() => deleteMutation.mutate(post.id)}
        >
          Confirm delete
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Cancel delete"
          onClick={() => setConfirming(false)}
        >
          <PiX aria-hidden="true" />
        </Button>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-end gap-1">
      <Link
        href={`/dashboard/blog/${post.id}/edit`}
        className={buttonVariants({ variant: "ghost", size: "icon-sm" })}
        aria-label={`Edit ${post.title}`}
      >
        <PiPencilSimple aria-hidden="true" />
      </Link>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label={`Delete ${post.title}`}
        className="text-destructive hover:text-destructive"
        onClick={() => setConfirming(true)}
      >
        <PiTrash aria-hidden="true" />
      </Button>
    </div>
  );
}

export function createBlogColumns() {
  return columnHelper.columns([
    columnHelper.accessor("title", {
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Title" />
      ),
      cell: ({ row }) => {
        const publishedAt = row.original.publishedAt;

        return (
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brass/15 text-[0.65rem] font-semibold text-brass"
            >
              {initials(row.original.title)}
            </span>
            <span className="flex flex-col">
              <span className="font-medium text-ink">{row.original.title}</span>
              {publishedAt ? (
                <span className="text-xs text-muted-foreground">
                  Published {dateFormatter.format(new Date(publishedAt))}
                </span>
              ) : null}
            </span>
          </div>
        );
      },
    }),

    columnHelper.accessor("slug", {
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Slug" />
      ),
      cell: ({ row }) => (
        <code className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-xs text-ink-soft">
          {row.getValue("slug")}
        </code>
      ),
    }),

    columnHelper.accessor("status", {
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Status" />
      ),
      enableGlobalFilter: false,
      cell: ({ row }) => {
        const status = row.getValue("status") as string;

        return (
          <Badge variant={status === "Published" ? "default" : "secondary"}>
            {status}
          </Badge>
        );
      },
    }),

    columnHelper.accessor("updatedAt", {
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Updated" />
      ),
      enableGlobalFilter: false,
      sortFn: "datetime",
      cell: ({ row }) => (
        <time
          dateTime={row.original.updatedAt}
          className="whitespace-nowrap text-ink-soft"
        >
          {dateFormatter.format(new Date(row.original.updatedAt))}
        </time>
      ),
    }),

    columnHelper.display({
      id: "actions",
      header: () => <span className="sr-only">Actions</span>,
      enableHiding: false,
      enableSorting: false,
      cell: ({ row }) => <BlogRowActions post={row.original} />,
    }),
  ]);
}
