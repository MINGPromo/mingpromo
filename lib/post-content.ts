import DOMPurify from "isomorphic-dompurify";
import { marked } from "marked";

const HTML_BLOCK_PATTERN =
  /^\s*<(p|h[1-6]|ul|ol|blockquote|pre|table|figure|div|hr|img)\b|<\/(p|h[1-6]|ul|ol|blockquote|table|figure|div)>/i;

export interface TocItem {
  id: string;
  text: string;
  level: 2 | 3;
}

/**
 * Detects whether stored post content is HTML (from CKEditor) rather than legacy Markdown.
 */
export function isHtmlContent(content: string): boolean {
  if (!content) return false;
  return HTML_BLOCK_PATTERN.test(content);
}

/**
 * Sanitizes HTML produced by CKEditor before rendering with dangerouslySetInnerHTML.
 */
export function sanitizePostHtml(html: string): string {
  return DOMPurify.sanitize(html, {
    USE_PROFILES: { html: true },
    ADD_ATTR: ["target", "rel", "id"],
  });
}

/**
 * Converts legacy Markdown post content to HTML when opening it in CKEditor.
 */
export function toEditorHtml(content: string): string {
  if (!content.trim()) return "";
  if (isHtmlContent(content)) return content;
  return marked.parse(content, { async: false }) as string;
}

function decodeBasicEntities(text: string): string {
  return text
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'");
}

function stripHtmlTags(html: string): string {
  return decodeBasicEntities(html.replace(/<[^>]+>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
}

function createSlugger() {
  const counts = new Map<string, number>();
  return (text: string) => {
    const base =
      text
        .toLowerCase()
        .normalize("NFKD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9\s-]/g, "")
        .trim()
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-") || "section";

    const seen = counts.get(base) ?? 0;
    counts.set(base, seen + 1);
    return seen === 0 ? base : `${base}-${seen + 1}`;
  };
}

/**
 * Extracts H2 & H3 headings for Table of Contents and injects deterministic `id` attributes
 * into HTML content (or extracts H2/H3 from Markdown content).
 */
export function extractAndInjectToc(content: string): {
  items: TocItem[];
  contentWithIds: string;
} {
  if (!content) return { items: [], contentWithIds: "" };

  const nextId = createSlugger();
  const items: TocItem[] = [];

  if (isHtmlContent(content)) {
    const contentWithIds = content.replace(
      /<h([23])\b([^>]*)>([\s\S]*?)<\/h\1>/gi,
      (full, levelStr: string, attrs: string, inner: string) => {
        const text = stripHtmlTags(inner);
        if (!text) return full;

        const level = Number(levelStr) as 2 | 3;
        const id = nextId(text);
        items.push({ id, text, level });

        const cleanAttrs = attrs.replace(/\s+id\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "");
        return `<h${level}${cleanAttrs} id="${id}">${inner}</h${level}>`;
      }
    );

    return { items, contentWithIds };
  }

  // Fallback for Markdown posts: extract `##` and `###` lines
  const lines = content.split(/\r?\n/);
  for (const line of lines) {
    const match = line.match(/^(#{2,3})\s+(.+?)\s*#*$/);
    if (!match) continue;
    const level = match[1].length as 2 | 3;
    const text = match[2].replace(/[*_`~]/g, "").trim();
    if (!text) continue;
    items.push({ id: nextId(text), text, level });
  }

  return { items, contentWithIds: content };
}

/**
 * Persists deterministic `id` attributes on H2/H3 tags when saving a post in the CMS.
 */
export function injectHeadingIdsOnSave(content: string): string {
  if (!content || !isHtmlContent(content)) return content;
  return extractAndInjectToc(content).contentWithIds;
}

/**
 * Computes word count and estimated reading time (200 WPM) from HTML or Markdown content.
 */
export function getContentStats(content: string): { words: number; minutes: number } {
  const plainText = content
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/[#*_`>\[\]()!-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!plainText) {
    return { words: 0, minutes: 1 };
  }

  const words = plainText.split(" ").filter(Boolean).length;
  const minutes = Math.max(1, Math.ceil(words / 200));
  return { words, minutes };
}
