import { getMockupPresets } from "@/lib/mockups";
import { MockupPresetManager } from "@/components/dashboard/mockup-preset-manager";

export const dynamic = "force-dynamic";

export default async function MockupsDashboardPage() {
  const presets = await getMockupPresets(false);
  return <MockupPresetManager initialPresets={presets} />;
}
