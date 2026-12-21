import { buildBilingualUrlItems, renderUrlSetXml, xmlResponse } from "@/lib/sitemap-xml";

export const dynamic = "force-dynamic";

export async function GET() {
  const now = new Date();
  const items = [
    ...buildBilingualUrlItems("/", now, "weekly", 1.0),
    ...buildBilingualUrlItems("/our-solution", now, "weekly", 0.9),
    ...buildBilingualUrlItems("/our-client", now, "weekly", 0.8),
    ...buildBilingualUrlItems("/insight", now, "daily", 0.9),
    ...buildBilingualUrlItems("/blog", now, "daily", 0.85),
    ...buildBilingualUrlItems("/case-study", now, "weekly", 0.85),
    ...buildBilingualUrlItems("/about", now, "monthly", 0.7),
    ...buildBilingualUrlItems("/contact", now, "monthly", 0.7),
  ];

  return xmlResponse(renderUrlSetXml(items));
}
