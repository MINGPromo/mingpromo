import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { ArrowLeft, User, Calendar } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { JsonLd } from "@/components/public/JsonLd";
import { buildArticleSchema, buildBreadcrumbSchema } from "@/lib/seo-schema";
import { isHtmlContent, sanitizePostHtml } from "@/lib/post-content";

interface PostPageProps {
    params: Promise<{ slug: string }>;
}

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: PostPageProps): Promise<Metadata> {
    const { slug } = await params;
    const post = await prisma.post.findUnique({
        where: { slug },
        select: { title: true, excerpt: true, coverImage: true, seoTitle: true, seoDescription: true },
    });
    if (!post) return {};

    const title = post.seoTitle?.trim() || `${post.title} | MING Media Promotion`;
    const description = post.seoDescription?.trim() || post.excerpt || post.title;
    return {
        title,
        description,
        openGraph: {
            title,
            description,
            type: "article",
            images: post.coverImage ? [post.coverImage] : undefined,
        },
    };
}

export default async function BlogPostPage({ params }: PostPageProps) {
    const { slug } = await params;

    const post = await prisma.post.findUnique({
        where: { slug },
        include: {
            author: { select: { name: true } }
        }
    });

    if (!post) {
        notFound();
    }

    return (
        <main className="min-h-screen bg-black text-white selection:bg-brand selection:text-black">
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
            <Navbar />

            <article className="pt-32 pb-16 px-5 md:px-10 lg:px-12">
                <div className="container mx-auto max-w-5xl">
                    <Link
                        href="/blog"
                        className="inline-flex items-center gap-2 text-gray-400 hover:text-white mb-8 transition-colors"
                    >
                        <ArrowLeft className="w-4 h-4" /> Back to Blog
                    </Link>

                    {post.coverImage && (
                        <div className="relative w-full aspect-[21/9] rounded-3xl overflow-hidden mb-10 border border-white/10">
                            <Image
                                src={post.coverImage}
                                alt={post.title}
                                fill
                                className="object-cover"
                                priority
                                unoptimized
                            />
                        </div>
                    )}

                    <div className="mb-10 text-center">
                        <h1 className="text-3xl md:text-5xl font-bold mb-6 leading-tight">
                            {post.title}
                        </h1>

                        <div className="flex items-center justify-center gap-6 text-sm text-gray-400">
                            <div className="flex items-center gap-2">
                                <Calendar className="w-4 h-4" />
                                <span>{new Date(post.createdAt).toLocaleDateString(undefined, {
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric'
                                })}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <User className="w-4 h-4" />
                                <span>{post.author?.name || "Admin"}</span>
                            </div>
                        </div>
                    </div>

                    <div className="prose prose-xl prose-invert mx-auto prose-a:text-brand prose-headings:text-white prose-p:text-gray-300 prose-img:rounded-2xl prose-img:border prose-img:border-white/10">
                        {isHtmlContent(post.content) ? (
                            <div dangerouslySetInnerHTML={{ __html: sanitizePostHtml(post.content) }} />
                        ) : (
                            <ReactMarkdown>{post.content}</ReactMarkdown>
                        )}
                    </div>
                </div>
            </article>

            <Footer />
        </main>
    );
}
