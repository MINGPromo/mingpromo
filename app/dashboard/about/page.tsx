import { getAboutPageData } from "@/app/actions/about";
import { AboutManager } from "@/components/dashboard/about-manager";

export const dynamic = "force-dynamic";

export default async function DashboardAboutPage() {
  const { config, milestones, jobs } = await getAboutPageData(true);
  return (
    <AboutManager
      initialConfig={config}
      initialMilestones={milestones}
      initialJobs={jobs}
    />
  );
}
