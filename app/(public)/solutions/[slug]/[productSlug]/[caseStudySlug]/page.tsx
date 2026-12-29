import { permanentRedirect } from "next/navigation";

export default async function LegacyCaseStudyRedirect({
  params,
}: {
  params: Promise<{ slug: string; productSlug: string; caseStudySlug: string }>;
}) {
  const { caseStudySlug } = await params;
  permanentRedirect(`/case-study/${encodeURIComponent(caseStudySlug)}`);
}
