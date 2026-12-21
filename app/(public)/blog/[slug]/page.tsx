import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { getPublishedSolutionLinks } from "@/lib/solutions";
import { getRequestLocale } from "@/lib/locale-server";
import { buildPageMetadata } from "@/lib/seo-metadata";
import { getTypographyPresets } from "@/lib/typography";
import { BlogDetailView } from "@/components/public/BlogDetailView";
import { JsonLd } from "@/components/public/JsonLd";
import { buildArticleSchema, buildBreadcrumbSchema } from "@/lib/seo-schema";

interface PostPageProps {
  params: Promise<{ slug: string }>;
}

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PostPageProps): Promise<Metadata> {
  const [{ slug }, locale] = await Promise.all([params, getRequestLocale()]);
  const post = await prisma.post.findUnique({
    where: { slug },
    select: {
      slug: true,
      published: true,
      title: true,
      excerpt: true,
      coverImage: true,
      seoTitle: true,
      seoDescription: true,
      createdAt: true,
      updatedAt: true,
    },
  });
  if (!post || !post.published) return {};

  const title = post.seoTitle?.trim() || `${post.title} | MING Media Promotion`;
  const description = post.seoDescription?.trim() || post.excerpt || post.title;
  return buildPageMetadata({
    path: `/blog/${post.slug}`,
    locale,
    title,
    description,
    image: post.coverImage,
    type: "article",
    publishedTime: post.createdAt,
    modifiedTime: post.updatedAt,
  });
}

export default async function BlogPostPage({ params }: PostPageProps) {
  const { slug } = await params;

  const [post, relatedPosts, solutionLinks, typographyPresets] = await Promise.all([
    prisma.post.findUnique({
      where: { slug },
      include: {
        author: { select: { name: true } },
        solutionPage: { select: { id: true, slug: true, badgeText: true } },
      },
    }),
    prisma.post.findMany({
      where: { published: true, slug: { not: slug } },
      orderBy: { createdAt: "desc" },
      take: 3,
      select: {
        id: true,
        title: true,
        slug: true,
        excerpt: true,
        coverImage: true,
        solutionPage: { select: { id: true, slug: true, badgeText: true } },
      },
    }),
    getPublishedSolutionLinks(),
    getTypographyPresets(),
  ]);

  if (!post) {
    notFound();
  }

  return (
    <>
      <JsonLd
        data={[
          buildArticleSchema({
            headline: post.title,
            description: post.seoDescription?.trim() || post.excerpt || post.title,
            url: `/blog/${post.slug}`,
            datePublished: post.createdAt,
            dateModified: post.updatedAt,
            authorName: post.author?.name,
            image: post.coverImage,
            type: "BlogPosting",
          }),
          buildBreadcrumbSchema([
            { name: "Home", url: "/" },
            { name: "Insights", url: "/blog" },
            { name: post.title, url: `/blog/${post.slug}` },
          ]),
        ]}
      />
      <BlogDetailView
        post={{
          id: post.id,
          title: post.title,
          slug: post.slug,
          content: post.content,
          excerpt: post.excerpt,
          coverImage: post.coverImage,
          createdAt: post.createdAt.toISOString(),
          authorName: post.author?.name ?? null,
          solutionPage: post.solutionPage,
        }}
        relatedPosts={relatedPosts}
        solutionLinks={solutionLinks}
        typographyPresets={typographyPresets}
      />
    </>
  );
}
