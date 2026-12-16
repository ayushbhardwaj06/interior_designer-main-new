"use client";

import { useMemo } from "react";
import Link from "next/link";
import { PiPlus } from "react-icons/pi";

import { createBlogColumns } from "./columns";
import { DataTable } from "@/components/data-table/data-table";
import { useBlogPosts } from "@/hooks/use-blog";
import type { BlogRow } from "@/schemas/blogSchema";
import { buttonVariants } from "@/components/ui/button";

const COLUMN_LABELS: Record<string, string> = {
  title: "Title",
  slug: "Slug",
  status: "Status",
  updatedAt: "Updated",
};

/**
 * Blog dashboard list. Adding and editing live on their own routes
 * (/dashboard/blog/new and /dashboard/blog/[id]/edit) — this screen is
 * only the library table.
 */
export default function BlogManager() {
  const { data, isPending, isError, isFetching, error, refetch } =
    useBlogPosts();

  const columns = useMemo(() => createBlogColumns(), []);

  return (
    <div className="flex flex-col gap-8">
      <div className="flex justify-end">
        <Link
          href="/dashboard/blog/new"
          className={buttonVariants()}
        >
          <PiPlus aria-hidden="true" />
          Add post
        </Link>
      </div>

      <DataTable<BlogRow>
        columns={columns}
        data={data ?? []}
        isLoading={isPending}
        isError={isError}
        error={error}
        onRetry={() => refetch()}
        onRefresh={() => refetch()}
        isFetching={isFetching}
        columnLabels={COLUMN_LABELS}
        searchPlaceholder="Search posts…"
        emptyMessage="No posts yet. Write your first article above."
      />
    </div>
  );
}
