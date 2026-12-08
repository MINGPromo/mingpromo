import DOMPurify from "isomorphic-dompurify";
import { marked } from "marked";

const HTML_BLOCK_PATTERN =
  /^\s*<(p|h[1-6]|ul|ol|blockquote|pre|table|figure|div|hr|img)\b|<\/(p|h[1-6]|ul|ol|blockquote|table|figure|div)>/i;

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
    ADD_ATTR: ["target", "rel"],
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
