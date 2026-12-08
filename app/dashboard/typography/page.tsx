import { getTypographyPresets } from "@/lib/typography";
import { TypographyManager } from "@/components/dashboard/typography-manager";

export const dynamic = "force-dynamic";

export default async function TypographyDashboardPage() {
  const presets = await getTypographyPresets();
  return <TypographyManager initialPresets={presets} />;
}
