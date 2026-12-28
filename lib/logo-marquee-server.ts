import { prisma } from "@/lib/db";
import {
  DEFAULT_LOGO_MARQUEE_SPEED,
  LOGO_MARQUEE_SPEED_SETTING_KEY,
  normalizeLogoMarqueeSpeed,
  type LogoMarqueeSpeedConfig,
} from "@/lib/logo-marquee-config";

export async function getLogoMarqueeSpeed(): Promise<LogoMarqueeSpeedConfig> {
  try {
    const setting = await prisma.setting.findUnique({
      where: { key: LOGO_MARQUEE_SPEED_SETTING_KEY },
      select: { value: true },
    });
    if (!setting?.value) {
      return { ...DEFAULT_LOGO_MARQUEE_SPEED };
    }
    return normalizeLogoMarqueeSpeed(JSON.parse(setting.value));
  } catch {
    return { ...DEFAULT_LOGO_MARQUEE_SPEED };
  }
}
