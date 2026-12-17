import { Suspense } from "react";
import { getCaseStudies, getCaseStudyContextOptions } from "@/app/actions/case-studies";
import { CaseStudyManager } from "@/components/dashboard/case-study-manager";

export const dynamic = "force-dynamic";

export default async function CaseStudiesDashboardPage() {
  const [caseStudies, { solutions, products, authors }] = await Promise.all([
    getCaseStudies(),
    getCaseStudyContextOptions(),
  ]);

  return (
    <div className="w-full mx-auto">
      <Suspense fallback={<div className="text-zinc-400 text-sm">Memuat Case Studies Manager...</div>}>
        <CaseStudyManager
          initialCaseStudies={JSON.parse(JSON.stringify(caseStudies))}
          solutions={solutions}
          products={products}
          authors={authors}
        />
      </Suspense>
    </div>
  );
}
