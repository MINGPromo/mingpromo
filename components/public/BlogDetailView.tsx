"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import { ArrowLeft, Calendar, ChevronDown, Clock, List, User } from "lucide-react";
import "@/styles/pages/insight-page.css";
import "@/styles/pages/solution-page.css";
import { SiteHeader } from "@/components/public/SiteHeader";
import { SiteFooter } from "@/components/public/SiteFooter";
import { useLanguage } from "@/components/public/LanguageContext";
import {
  extractAndInjectToc,
  getContentStats,
  isHtmlContent,
  sanitizePostHtml,
} from "@/lib/post-content";
import type { SolutionNavLink } from "@/lib/solution-types";
import { resolveTypographyStyle, type TypographyPresetItem } from "@/lib/typography-defaults";

export interface BlogDetailPost {
  id: string;
  title: string;
  slug: string;
  content: string;
  excerpt: string | null;
  coverImage: string | null;
  createdAt: string;
  authorName: string | null;
  solutionPage?: {
    id: string;
    slug: string;
    badgeText: string;
  } | null;
}

export interface BlogRelatedPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  coverImage: string | null;
  solutionPage?: {
    id: string;
    slug: string;
    badgeText: string;
  } | null;
}

interface BlogDetailViewProps {
  post: BlogDetailPost;
  relatedPosts: BlogRelatedPost[];
  solutionLinks: SolutionNavLink[];
  typographyPresets?: TypographyPresetItem[];
}

export function BlogDetailView({
  post,
  relatedPosts,
  solutionLinks,
  typographyPresets = [],
}: BlogDetailViewProps) {
  const { locale, t, localizePath } = useLanguage();
  const { minutes } = getContentStats(post.content);
  const { items: tocItems, contentWithIds } = extractAndInjectToc(post.content);
  const [tocOpen, setTocOpen] = useState(true);
  const isHtml = isHtmlContent(post.content);
  let mdHeadingCursor = 0;

  const formattedDate = new Date(post.createdAt).toLocaleDateString(
    locale === "id" ? "id-ID" : "en-US",
    {
      year: "numeric",
      month: "long",
      day: "numeric",
    }
  );

  return (
    <div className="blog-detail-page">
      <SiteHeader active="insight" solutionLinks={solutionLinks} />

      <main className="blog-detail-main">
        <article className="blog-detail-container">
          <div className="blog-detail-topbar">
            <Link href={localizePath("/blog")} className="blog-detail-back">
              <ArrowLeft size={16} aria-hidden="true" />
              <span>{t("Back to Insights", "Kembali ke Insight")}</span>
            </Link>

            {post.solutionPage && (
              <Link
                href={localizePath(`/solutions/${post.solutionPage.slug}`)}
                className="blog-detail-badge"
              >
                {post.solutionPage.badgeText}
              </Link>
            )}
          </div>

          <header className="blog-detail-header">
            <h1
              className="blog-detail-title"
              style={resolveTypographyStyle("2xl", typographyPresets)}
            >
              {post.title}
            </h1>

            <div className="blog-detail-meta">
              <span>
                <Calendar size={15} aria-hidden="true" />
                {formattedDate}
              </span>
              <span>
                <User size={15} aria-hidden="true" />
                {post.authorName || "MING Editorial"}
              </span>
              <span>
                <Clock size={15} aria-hidden="true" />
                {t(`${minutes} min read`, `${minutes} menit baca`)}
              </span>
            </div>
          </header>

          {post.coverImage && (
            <div className="blog-detail-cover">
              <Image
                src={post.coverImage}
                alt={post.title}
                fill
                sizes="(max-width: 900px) 100vw, 840px"
                priority
                unoptimized
              />
            </div>
          )}

          {tocItems.length > 0 && (
            <nav className="blog-detail-toc" aria-label={t("Table of Contents", "Daftar Isi")}>
              <button
                type="button"
                className="blog-detail-toc-toggle"
                aria-expanded={tocOpen}
                onClick={() => setTocOpen((prev) => !prev)}
              >
                <span className="blog-detail-toc-title">
                  <List size={16} aria-hidden="true" />
                  <span>{t("Table of Contents", "Daftar Isi")}</span>
                </span>
                <ChevronDown
                  size={18}
                  aria-hidden="true"
                  className={`blog-detail-toc-chevron${tocOpen ? " is-open" : ""}`}
                />
              </button>

              <div className={`blog-detail-toc-body${tocOpen ? " is-open" : ""}`} aria-hidden={!tocOpen}>
                <div className="blog-detail-toc-inner">
                  <ol className="blog-detail-toc-list">
                    {tocItems.map((item) => (
                      <li
                        key={item.id}
                        className={`blog-detail-toc-item level-${item.level}`}
                      >
                        <a
                          href={`#${item.id}`}
                          tabIndex={tocOpen ? undefined : -1}
                          onClick={(e) => {
                            const targetEl = document.getElementById(item.id);
                            if (!targetEl) return;
                            e.preventDefault();
                            targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
                            window.history.replaceState(null, "", `#${item.id}`);
                          }}
                        >
                          {item.text}
                        </a>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            </nav>
          )}

          <div className="blog-detail-content">
            {isHtml ? (
              <div dangerouslySetInnerHTML={{ __html: sanitizePostHtml(contentWithIds) }} />
            ) : (
              <ReactMarkdown
                components={{
                  h2: ({ children, ...props }) => {
                    const id = tocItems[mdHeadingCursor++]?.id;
                    return <h2 id={id} {...props}>{children}</h2>;
                  },
                  h3: ({ children, ...props }) => {
                    const id = tocItems[mdHeadingCursor++]?.id;
                    return <h3 id={id} {...props}>{children}</h3>;
                  },
                }}
              >
                {post.content}
              </ReactMarkdown>
            )}
          </div>
        </article>

        {relatedPosts.length > 0 && (
          <section className="blog-related-section" aria-label={t("Related Insights", "Artikel Lainnya")}>
            <div className="blog-related-inner">
              <div className="blog-related-head">
                <h2>{t("More Insights", "Artikel Lainnya")}</h2>
                <Link href={localizePath("/blog")} className="blog-related-all">
                  {t("View All Insights →", "Lihat Semua Insight →")}
                </Link>
              </div>

              <div className="insight-grid">
                {relatedPosts.map((item) => (
                  <article className="insight-card" key={item.id}>
                    <div className="insight-card-media">
                      {item.coverImage ? (
                        <Image
                          src={item.coverImage}
                          alt={item.title}
                          fill
                          sizes="(max-width: 720px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          unoptimized
                        />
                      ) : (
                        <div className="insight-card-placeholder">MING</div>
                      )}
                    </div>
                    <div className="insight-card-body">
                      {item.solutionPage && (
                        <span className="insight-card-badge">{item.solutionPage.badgeText}</span>
                      )}
                      <h3 className="insight-card-title">{item.title}</h3>
                      {item.excerpt && <p className="insight-card-excerpt">{item.excerpt}</p>}
                      <Link href={localizePath(`/blog/${item.slug}`)} className="insight-card-read">
                        {t("READ MORE", "BACA SELENGKAPNYA")}
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>

      <SiteFooter solutionLinks={solutionLinks} />
    </div>
  );
}
