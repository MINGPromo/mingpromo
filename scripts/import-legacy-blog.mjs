import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const ROOT_DIR = process.cwd();
const BLOG_HTML_DIR = path.join(ROOT_DIR, "example", "blog");
const ASSET_IMAGES_DIR = "D:\\code\\asset\\blog mingpromo lama";
const PUBLIC_UPLOADS_DIR = path.join(ROOT_DIR, "public", "uploads");
const SNAPSHOT_JSON_PATH = path.join(ROOT_DIR, "prisma", "legacy-blog-posts.json");

const ALLOWED_IMAGE_EXTS = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif", ".svg"]);

function decodeHtmlEntities(input) {
  return input
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function buildImageLookup(dirs) {
  const map = new Map();
  for (const dir of dirs) {
    if (!fs.existsSync(dir)) continue;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (!entry.isFile()) continue;
      const ext = path.extname(entry.name).toLowerCase();
      if (!ALLOWED_IMAGE_EXTS.has(ext)) continue;
      const lower = entry.name.toLowerCase();
      if (!map.has(lower)) {
        map.set(lower, { fullPath: path.join(dir, entry.name), fileName: entry.name });
      }
    }
  }
  return map;
}

function resolveAndCopyImage(rawRef, imageLookup, copiedSet, missingSet) {
  if (!rawRef) return null;
  let cleaned = decodeHtmlEntities(rawRef).split(/[?#]/)[0].trim();
  try {
    cleaned = decodeURIComponent(cleaned);
  } catch {
    // keep raw if malformed URI
  }

  const baseName = path.basename(cleaned);
  if (!baseName) return null;

  const found = imageLookup.get(baseName.toLowerCase());
  if (!found) {
    missingSet.add(baseName);
    return null;
  }

  fs.mkdirSync(PUBLIC_UPLOADS_DIR, { recursive: true });
  const destPath = path.join(PUBLIC_UPLOADS_DIR, found.fileName);
  if (!fs.existsSync(destPath)) {
    fs.copyFileSync(found.fullPath, destPath);
  }
  copiedSet.add(found.fileName);
  return `/uploads/${encodeURIComponent(found.fileName)}`;
}

function extractDivContent(html, classMarker) {
  const markerRegex = new RegExp(`<div\\b[^>]*class=["'][^"']*\\b${classMarker}\\b[^"']*["'][^>]*>`, "i");
  const match = markerRegex.exec(html);
  if (!match) return "";

  const startContentIdx = match.index + match[0].length;
  const tagRegex = /<\/?div\b[^>]*>/gi;
  tagRegex.lastIndex = startContentIdx;

  let depth = 1;
  let tagMatch;
  while ((tagMatch = tagRegex.exec(html)) !== null) {
    if (tagMatch[0].startsWith("</")) {
      depth -= 1;
      if (depth === 0) {
        return html.slice(startContentIdx, tagMatch.index);
      }
    } else {
      depth += 1;
    }
  }
  return html.slice(startContentIdx);
}

function cleanNicepageHtml(rawBody, imageLookup, copiedSet, missingSet) {
  let html = rawBody;

  // Remove empty anchor tags emitted by Nicepage/Froala
  html = html.replace(/<a\b[^>]*>\s*<\/a>/gi, "");

  // Convert bold spans to <strong>
  html = html.replace(
    /<span\b[^>]*style=["'][^"']*font-weight\s*:\s*(?:700|800|bold)[^"']*["'][^>]*>([\s\S]*?)<\/span>/gi,
    "<strong>$1</strong>"
  );

  // Unwrap remaining <span> tags
  let prev;
  do {
    prev = html;
    html = html.replace(/<span\b[^>]*>([\s\S]*?)<\/span>/gi, "$1");
  } while (html !== prev);

  // Rewrite image sources to /uploads/...
  html = html.replace(/<img\b([^>]*)>/gi, (_full, attrs) => {
    const srcMatch = attrs.match(/\bsrc=["']([^"']+)["']/i);
    const altMatch = attrs.match(/\balt=["']([^"']*)["']/i);
    const rawSrc = srcMatch?.[1] ?? "";
    const altText = altMatch?.[1] ?? "";

    let finalSrc = rawSrc;
    if (rawSrc.includes("../images/") || rawSrc.includes("nicepagecdn.com") || rawSrc.includes("mingpromo.com/images/")) {
      const copiedUrl = resolveAndCopyImage(rawSrc, imageLookup, copiedSet, missingSet);
      if (copiedUrl) finalSrc = copiedUrl;
    }

    return `<img src="${finalSrc}" alt="${altText}" />`;
  });

  // Rewrite internal legacy blog links to /blog/<slug>
  html = html.replace(
    /\bhref=["']https?:\/\/(?:www\.)?mingpromo\.com\/blog\/([^"'/#?]+)\.html(["'])/gi,
    'href="/blog/$1"$2'
  );
  html = html.replace(
    /\bhref=["']https?:\/\/(?:www\.)?mingpromo\.com\/?(["'])/gi,
    'href="/"$1'
  );

  // Strip Nicepage/Froala classes, inline styles, data-* and id attributes on content elements
  html = html.replace(/\s+(?:class|style|id|align|data-[a-z0-9-]+)=["'][^"']*["']/gi, "");

  // Remove empty trailing paragraphs
  html = html.replace(/(?:<p>\s*(?:<br\s*\/?>|&nbsp;|\s)*<\/p>\s*)+$/gi, "").trim();

  return html;
}

function stripTagsToText(html) {
  return decodeHtmlEntities(html.replace(/<[^>]+>/g, " "));
}

const CATEGORY_RULES = [
  {
    slug: "the-experience",
    keywords: [
      "mobile showcase",
      "mobile-showcase",
      "mobile stage",
      "mobile-stage",
      "transformer",
      "brand activation",
      "aktivasi",
      "festival",
      "everblast",
      "java jazz",
      "synchronize",
      "fun walk",
      "donor darah",
      "csr",
      "labuan bajo",
      "anniversary",
      "school of happiness",
      "galaxy ai",
    ],
  },
  {
    slug: "the-movement",
    keywords: [
      "mobile led",
      "mobile-led",
      "adsman",
      "towing",
      "convoy",
      "luminova",
      "transjakarta",
    ],
  },
  {
    slug: "the-inside",
    keywords: [
      "mall",
      "indoor",
      "atrium",
      "pondok indah",
      "gandaria city",
      "kualanamu",
      "airport",
      "led banner",
      "ciputra world",
      "metropolitan bekasi",
      "m-bloc",
      "m bloc",
      "hangout place",
    ],
  },
  {
    slug: "the-roadside",
    keywords: [
      "billboard",
      "baliho",
      "jpo",
      "hop",
      "neon box",
      "rasuna said",
      "videotron",
      "outdoor",
      "3d anamorphic",
      "jalanan",
      "thr",
    ],
  },
  {
    slug: "the-brain",
    keywords: [
      "programmatic",
      "offline-to-online",
      "offline to online",
      "measurement",
      "strategi",
      "efektivitas",
      "efektif",
      "kenapa ooh",
      "apa sih iklan ooh",
      "relevan",
      "key visual",
      "branding in seongsu",
      "penghargaan",
      "ramadhan",
      "pencangan",
    ],
  },
];

function detectSolutionSlug(title, slug, excerpt) {
  const primaryText = `${title} ${slug}`.toLowerCase();
  for (const rule of CATEGORY_RULES) {
    if (rule.keywords.some((kw) => primaryText.includes(kw))) {
      return rule.slug;
    }
  }
  const fallbackText = excerpt.toLowerCase();
  for (const rule of CATEGORY_RULES) {
    if (rule.keywords.some((kw) => fallbackText.includes(kw))) {
      return rule.slug;
    }
  }
  return "the-brain";
}

function parseLegacyPosts() {
  if (!fs.existsSync(BLOG_HTML_DIR)) {
    throw new Error(`Folder HTML blog tidak ditemukan: ${BLOG_HTML_DIR}`);
  }

  const blogJsonPath = path.join(BLOG_HTML_DIR, "blog.json");
  const jsonByFileName = new Map();
  if (fs.existsSync(blogJsonPath)) {
    const parsed = JSON.parse(fs.readFileSync(blogJsonPath, "utf8"));
    for (const item of parsed?.posts?.items ?? []) {
      if (item?.fileName) {
        jsonByFileName.set(item.fileName, item);
      }
    }
  }

  const imageLookup = buildImageLookup([ASSET_IMAGES_DIR, BLOG_HTML_DIR]);
  const copiedSet = new Set();
  const missingSet = new Set();

  const htmlFiles = fs
    .readdirSync(BLOG_HTML_DIR)
    .filter((file) => file.endsWith(".html") && file !== "blog.html")
    .sort();

  const posts = [];

  for (const fileName of htmlFiles) {
    const fullPath = path.join(BLOG_HTML_DIR, fileName);
    const html = fs.readFileSync(fullPath, "utf8");
    const slug = fileName.replace(/\.html$/i, "");
    const metaJson = jsonByFileName.get(fileName);

    const headTitleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
    const h2TitleMatch = html.match(/<h2\b[^>]*u-text-1[^>]*>([\s\S]*?)<\/h2>/i);
    const metaDescMatch = html.match(/<meta\s+name=["']description["']\s+content=["']([\s\S]*?)["']/i);
    const coverTagMatch = html.match(/<img\b[^>]*class=["'][^"']*\bu-blog-control\b[^"']*\bu-image-1\b[^"']*["'][^>]*>/i)
      || html.match(/<img\b[^>]*u-image-1[^>]*>/i);
    const coverImgMatch = coverTagMatch?.[0]?.match(/\bsrc=["']([^"']+)["']/i);

    const rawBody = extractDivContent(html, "u-post-content");
    const content = cleanNicepageHtml(rawBody, imageLookup, copiedSet, missingSet);

    const title = decodeHtmlEntities(metaJson?.title || h2TitleMatch?.[1] || headTitleMatch?.[1] || slug);
    const plainBody = stripTagsToText(content);
    const rawMetaDesc = metaDescMatch?.[1] ? decodeHtmlEntities(metaDescMatch[1]) : "";
    const isGenericCompanyBio = rawMetaDesc.startsWith("PT Mitra Inovasi Gemilang");

    const excerptSource = metaJson?.excerpt || (!isGenericCompanyBio && rawMetaDesc) || plainBody;
    const excerpt = decodeHtmlEntities(excerptSource).slice(0, 260);

    const coverCandidate = metaJson?.featured || coverImgMatch?.[1] || null;
    const coverImage = coverCandidate
      ? resolveAndCopyImage(coverCandidate, imageLookup, copiedSet, missingSet)
      : null;

    const seoTitle = decodeHtmlEntities(headTitleMatch?.[1] || title);
    const seoDescription = !isGenericCompanyBio && rawMetaDesc ? rawMetaDesc : excerpt;

    const createdAt = metaJson?.created ? new Date(metaJson.created).toISOString() : new Date().toISOString();
    const updatedAt = metaJson?.updated ? new Date(metaJson.updated).toISOString() : createdAt;
    const solutionSlug = detectSolutionSlug(title, slug, excerpt);

    posts.push({
      slug,
      title,
      content,
      excerpt,
      coverImage,
      seoTitle,
      seoDescription,
      solutionSlug,
      published: true,
      createdAt,
      updatedAt,
    });
  }

  return { posts, copiedCount: copiedSet.size, missingImages: Array.from(missingSet).sort() };
}

async function main() {
  const fromJson = process.argv.includes("--from-json");

  let posts;
  if (fromJson) {
    if (!fs.existsSync(SNAPSHOT_JSON_PATH)) {
      throw new Error(`Snapshot JSON tidak ditemukan: ${SNAPSHOT_JSON_PATH}`);
    }
    posts = JSON.parse(fs.readFileSync(SNAPSHOT_JSON_PATH, "utf8"));
    console.log(`Loaded ${posts.length} posts from ${SNAPSHOT_JSON_PATH}`);
  } else {
    const parsed = parseLegacyPosts();
    posts = parsed.posts;
    fs.mkdirSync(path.dirname(SNAPSHOT_JSON_PATH), { recursive: true });
    fs.writeFileSync(SNAPSHOT_JSON_PATH, JSON.stringify(posts, null, 2), "utf8");
    console.log(`Parsed ${posts.length} HTML articles.`);
    console.log(`Copied/verified ${parsed.copiedCount} images into public/uploads/.`);
    console.log(`Saved snapshot JSON to ${SNAPSHOT_JSON_PATH}`);
    if (parsed.missingImages.length > 0) {
      console.warn(`Missing images (${parsed.missingImages.length}):`, parsed.missingImages.slice(0, 15));
    }
  }

  const author = await prisma.user.findFirst({ orderBy: { createdAt: "asc" } });
  if (!author) {
    throw new Error("Tidak ada User di database untuk dijadikan authorId.");
  }

  const solutionPages = await prisma.solutionPage.findMany({
    select: { id: true, slug: true },
  });
  const solutionIdBySlug = new Map(solutionPages.map((s) => [s.slug, s.id]));
  const countsByCategory = {};

  let created = 0;
  let updated = 0;

  for (const post of posts) {
    const solutionPageId = post.solutionSlug
      ? solutionIdBySlug.get(post.solutionSlug) ?? null
      : null;
    const catKey = post.solutionSlug || "uncategorized";
    countsByCategory[catKey] = (countsByCategory[catKey] || 0) + 1;

    const existing = await prisma.post.findUnique({
      where: { slug: post.slug },
      select: { id: true },
    });

    if (existing) {
      await prisma.post.update({
        where: { slug: post.slug },
        data: {
          title: post.title,
          content: post.content,
          excerpt: post.excerpt,
          coverImage: post.coverImage,
          seoTitle: post.seoTitle,
          seoDescription: post.seoDescription,
          solutionPageId,
          published: post.published,
        },
      });
      updated += 1;
    } else {
      await prisma.post.create({
        data: {
          slug: post.slug,
          title: post.title,
          content: post.content,
          excerpt: post.excerpt,
          coverImage: post.coverImage,
          seoTitle: post.seoTitle,
          seoDescription: post.seoDescription,
          solutionPageId,
          published: post.published,
          authorId: author.id,
          createdAt: new Date(post.createdAt),
        },
      });
      created += 1;
    }
  }

  console.log("Category breakdown:", countsByCategory);
  console.log(`Done! Created: ${created}, Updated: ${updated}, Total processed: ${posts.length}`);
}

main()
  .catch((err) => {
    console.error("Import failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
