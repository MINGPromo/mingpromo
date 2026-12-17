"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import { ArrowLeft, Calendar, Check, ChevronDown, Clock, Link2, List, Share2, User } from "lucide-react";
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
  href?: string;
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
  activeNav?: "solution" | "client" | "insight" | "about" | "contact";
  backHref?: string;
  backLabelEn?: string;
  backLabelId?: string;
  relatedHeadingEn?: string;
  relatedHeadingId?: string;
  relatedAllHref?: string;
  relatedAllLabelEn?: string;
  relatedAllLabelId?: string;
}

export function BlogDetailView({
  post,
  relatedPosts,
  solutionLinks,
  typographyPresets = [],
  activeNav = "insight",
  backHref = "/blog",
  backLabelEn = "Back to Insights",
  backLabelId = "Kembali ke Insight",
  relatedHeadingEn = "More Insights",
  relatedHeadingId = "Artikel Lainnya",
  relatedAllHref = "/blog",
  relatedAllLabelEn = "View All Insights →",
  relatedAllLabelId = "Lihat Semua Insight →",
}: BlogDetailViewProps) {
  const { locale, t, localizePath } = useLanguage();
  const { minutes } = getContentStats(post.content);
  const { items: tocItems, contentWithIds } = extractAndInjectToc(post.content);
  const [tocOpen, setTocOpen] = useState(true);
  const [copied, setCopied] = useState(false);
  const [shareUrl, setShareUrl] = useState(() => `https://mingpromo.com${localizePath(`/blog/${post.slug}`)}`);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setShareUrl(window.location.href);
    }
  }, [post.slug, locale]);

  const authorDisplayName = post.authorName?.trim() || "MING Editorial";
  const authorInitials = authorDisplayName
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("") || "M";

  const handleCopyLink = async () => {
    const url = typeof window !== "undefined" ? window.location.href : shareUrl;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback ignored
    }
  };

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
      <SiteHeader active={activeNav} solutionLinks={solutionLinks} />

      <main className="blog-detail-main">
        <article className="blog-detail-container">
          <div className="blog-detail-topbar">
            <Link href={localizePath(backHref)} className="blog-detail-back">
              <ArrowLeft size={16} aria-hidden="true" />
              <span>{t(backLabelEn, backLabelId)}</span>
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

          {/* ARTICLE FOOTER: SOCIAL SHARE + AUTHOR */}
          <footer className="blog-detail-footer" aria-label={t("Share and Author", "Bagikan dan Penulis")}>
            <div className="blog-detail-share">
              <span className="blog-share-label">
                <Share2 size={15} aria-hidden="true" />
                <span>{t("Share this article", "Bagikan artikel")}</span>
              </span>

              <div className="blog-share-buttons">
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(`${post.title} ${shareUrl}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="blog-share-btn blog-share-btn--wa"
                  aria-label="Share to WhatsApp"
                  title="WhatsApp"
                >
                  <svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true">
                    <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.47 0 .1 5.37.1 11.96c0 2.11.55 4.17 1.6 5.98L0 24l6.24-1.64a11.93 11.93 0 0 0 5.82 1.49h.01c6.59 0 11.96-5.37 11.96-11.96 0-3.19-1.24-6.19-3.51-8.41ZM12.07 21.84h-.01a9.9 9.9 0 0 1-5.05-1.38l-.36-.22-3.7.97.99-3.61-.24-.37a9.89 9.89 0 0 1-1.52-5.27c0-5.46 4.44-9.9 9.9-9.9 2.64 0 5.13 1.03 7 2.9a9.84 9.84 0 0 1 2.9 7c0 5.46-4.44 9.9-9.91 9.9Zm5.43-7.42c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.22 3.08.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35Z" />
                  </svg>
                  <span>WhatsApp</span>
                </a>

                <a
                  href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="blog-share-btn blog-share-btn--li"
                  aria-label="Share to LinkedIn"
                  title="LinkedIn"
                >
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
                    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" />
                  </svg>
                  <span>LinkedIn</span>
                </a>

                <a
                  href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(post.title)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="blog-share-btn blog-share-btn--x"
                  aria-label="Share to X"
                  title="X (Twitter)"
                >
                  <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                  </svg>
                  <span>X</span>
                </a>

                <a
                  href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="blog-share-btn blog-share-btn--fb"
                  aria-label="Share to Facebook"
                  title="Facebook"
                >
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
                    <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c5.05-.5 9-4.76 9-9.95z" />
                  </svg>
                  <span>Facebook</span>
                </a>

                <button
                  type="button"
                  onClick={handleCopyLink}
                  className={`blog-share-btn blog-share-btn--copy${copied ? " is-copied" : ""}`}
                >
                  {copied ? <Check size={15} aria-hidden="true" /> : <Link2 size={15} aria-hidden="true" />}
                  <span>{copied ? t("Copied!", "Tersalin!") : t("Copy Link", "Salin Link")}</span>
                </button>
              </div>
            </div>

            <div className="blog-author-card">
              <div className="blog-author-avatar" aria-hidden="true">
                {authorInitials}
              </div>
              <div className="blog-author-info">
                <span className="blog-author-role">{t("Written by", "Ditulis oleh")}</span>
                <h3 className="blog-author-name">{authorDisplayName}</h3>
                <p className="blog-author-bio">
                  {t(
                    "OOH & DOOH Media Strategist at MING Promotion. Sharing practical insights on outdoor advertising, urban audience reach, and measurable brand activation.",
                    "Tim Editorial & Strategi Media OOH/DOOH di MING Promotion. Berbagi wawasan praktis seputar periklanan luar ruang, jangkauan audiens kota, dan aktivasi brand yang terukur."
                  )}
                </p>
              </div>
            </div>
          </footer>
        </article>

        {relatedPosts.length > 0 && (
          <section className="blog-related-section" aria-label={t("Related Insights", "Artikel Lainnya")}>
            <div className="blog-related-inner">
              <div className="blog-related-head">
                <h2>{t(relatedHeadingEn, relatedHeadingId)}</h2>
                <Link href={localizePath(relatedAllHref)} className="blog-related-all">
                  {t(relatedAllLabelEn, relatedAllLabelId)}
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
                      <Link href={localizePath(item.href || `/blog/${item.slug}`)} className="insight-card-read">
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
