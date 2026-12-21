import { prisma } from "@/lib/db";
import {
  defaultFooterConfig,
  FOOTER_CONFIG_SETTING_KEY,
  normalizeFooterConfig,
  type FooterConfig,
} from "@/lib/footer-config";

export async function getFooterConfig(): Promise<FooterConfig> {
  try {
    const rows = await prisma.setting.findMany({
      where: {
        key: {
          in: [FOOTER_CONFIG_SETTING_KEY, "footer_career_url", "footer_sitemap_url"],
        },
      },
      select: { key: true, value: true },
    });

    const map = Object.fromEntries(rows.map((r) => [r.key, r.value]));
    let parsed: unknown = null;
    if (map[FOOTER_CONFIG_SETTING_KEY]) {
      try {
        parsed = JSON.parse(map[FOOTER_CONFIG_SETTING_KEY]);
      } catch {
        parsed = null;
      }
    }

    return normalizeFooterConfig(parsed, map.footer_career_url, map.footer_sitemap_url);
  } catch {
    return defaultFooterConfig;
  }
}
