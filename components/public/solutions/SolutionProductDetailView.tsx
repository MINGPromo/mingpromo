"use client";

import type { FaqCategoryInput, SolutionProductInput } from "@/lib/solution-types";
import { MovementProductDetailView } from "@/components/public/solutions/MovementProductDetailView";
import type { TypographyPresetItem } from "@/lib/typography-defaults";

type Translate = (english: string, indonesian: string) => string;

export function SolutionProductDetailView({
  product,
  products,
  solutionBadge,
  solutionSlug = "",
  solutionFaqCategories = [],
  typographyPresets = [],
  t,
  onSelectProduct,
  onBackToSolution,
}: {
  product: SolutionProductInput;
  products: SolutionProductInput[];
  solutionBadge: string;
  solutionSlug?: string;
  solutionFaqCategories?: FaqCategoryInput[];
  typographyPresets?: TypographyPresetItem[];
  t: Translate;
  onSelectProduct: (slug: string) => void;
  onBackToSolution: () => void;
}) {
  return (
    <MovementProductDetailView
      product={product}
      products={products}
      solutionBadge={solutionBadge}
      solutionSlug={solutionSlug}
      solutionFaqCategories={solutionFaqCategories}
      typographyPresets={typographyPresets}
      t={t}
      onSelectProduct={onSelectProduct}
      onBackToSolution={onBackToSolution}
    />
  );
}
