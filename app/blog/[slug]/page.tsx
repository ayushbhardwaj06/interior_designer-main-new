import type { Metadata } from "next";

import BlogArticle from "@/components/blog/blog-article";
import { prisma } from "@/lib/prisma";

type BlogArticlePageProps = {
  params: Promise<{ slug: string }>;
};

/** Per-article SEO metadata (server-side, like the sitemap). */
export async function generateMetadata({
  params,
}: BlogArticlePageProps): Promise<Metadata> {
  const { slug } = await params;

  const post = await prisma.blogPost.findFirst({
    where: { slug, status: "Published" },
    select: { title: true, slug: true, excerpt: true, coverImage: true },
  });

  if (!post) {
    return { title: "Article not found" };
  }

  return {
    title: post.title,
    description: post.excerpt ?? undefined,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      title: post.title,
      description: post.excerpt ?? undefined,
      type: "article",
      images: post.coverImage ? [post.coverImage] : undefined,
    },
  };
}

/** Article body is fetched client-side via `usePublicBlogPost` (TanStack). */
export default async function BlogArticlePage({
  params,
}: BlogArticlePageProps) {
  const { slug } = await params;

  return <BlogArticle slug={slug} />;
}
