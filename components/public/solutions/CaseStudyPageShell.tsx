"use client";

import "@/styles/pages/solution-page.css";
import { SiteHeader } from "@/components/public/SiteHeader";
import { SiteFooter } from "@/components/public/SiteFooter";
import { useLanguage } from "@/components/public/LanguageContext";
import { CaseStudyDetailView } from "@/components/public/solutions/CaseStudyDetailView";
import type {
  FaqCategoryInput,
  SolutionNavLink,
  SolutionProductCaseStudyInput,
} from "@/lib/solution-types";
import type { TypographyPresetItem } from "@/lib/typography-defaults";

interface CaseStudyPageShellProps {
  caseStudy: SolutionProductCaseStudyInput;
  solutionBadge: string;
  solutionSlug: string;
  productName: string;
  productSlug: string;
  faqCategories: FaqCategoryInput[];
  solutionLinks: SolutionNavLink[];
  typographyPresets?: TypographyPresetItem[];
  preview?: boolean;
}

export function CaseStudyPageShell({
  caseStudy,
  solutionBadge,
  solutionSlug,
  productName,
  productSlug,
  faqCategories,
  solutionLinks,
  typographyPresets = [],
  preview = false,
}: CaseStudyPageShellProps) {
  const { t } = useLanguage();

  return (
    <div className="solution-page-root">
      <SiteHeader active="solutions" solutionLinks={solutionLinks} />
      {preview && (
        <div className="solution-preview-banner">
          Draft preview — halaman ini belum dipublikasikan.
        </div>
      )}
      <main>
        <CaseStudyDetailView
          caseStudy={caseStudy}
          solutionBadge={solutionBadge}
          solutionSlug={solutionSlug}
          productName={productName}
          productSlug={productSlug}
          faqCategories={faqCategories}
          typographyPresets={typographyPresets}
          t={t}
        />
      </main>
      <SiteFooter solutionLinks={solutionLinks} />
    </div>
  );
}
