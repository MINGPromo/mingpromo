export interface TypographyPresetItem {
  id: string;
  code: string;
  name: string;
  sizePx: number;
  mobileSizePx: number | null;
  fontFamily: string;
  fontWeight: number;
  lineHeight: string;
  order: number;
}

const BASE_TYPOGRAPHY_SCALES = [
  {
    code: "3xl",
    label: "3XL — Font Hero",
    sizePx: 52,
    mobileSizePx: 30,
    fontWeight: 800,
    lineHeight: "1.1",
  },
  {
    code: "2xl",
    label: "2XL — Section Heading",
    sizePx: 38,
    mobileSizePx: 24,
    fontWeight: 800,
    lineHeight: "1.18",
  },
  {
    code: "xl",
    label: "XL — Subheading / Card Title",
    sizePx: 26,
    mobileSizePx: 22,
    fontWeight: 700,
    lineHeight: "1.25",
  },
  {
    code: "lg",
    label: "LG — Lead Paragraph",
    sizePx: 20,
    mobileSizePx: 17,
    fontWeight: 400,
    lineHeight: "1.55",
  },
  {
    code: "md",
    label: "MD — Body Regular",
    sizePx: 16,
    mobileSizePx: 15,
    fontWeight: 400,
    lineHeight: "1.65",
  },
  {
    code: "sm",
    label: "SM — Body Small / Caption",
    sizePx: 14,
    mobileSizePx: 13,
    fontWeight: 400,
    lineHeight: "1.6",
  },
  {
    code: "xs",
    label: "XS — Eyebrow / Badge / Pill",
    sizePx: 12,
    mobileSizePx: 11,
    fontWeight: 700,
    lineHeight: "1.3",
  },
] as const;

const BRAND_FONT_VARIANTS = [
  { key: "poppins", label: "Poppins", suffix: "" },
  { key: "helvetica", label: "Helvetica", suffix: "-helvetica" },
  { key: "futura", label: "Futura", suffix: "-futura" },
] as const;

export const defaultTypographyPresets: Array<Omit<TypographyPresetItem, "id">> =
  BRAND_FONT_VARIANTS.flatMap((brand, brandIndex) =>
    BASE_TYPOGRAPHY_SCALES.map((scale, scaleIndex) => ({
      code: `${scale.code}${brand.suffix}`,
      name: `${scale.label} (${brand.label})`,
      sizePx: scale.sizePx,
      mobileSizePx: scale.mobileSizePx,
      fontFamily: brand.key,
      fontWeight: scale.fontWeight,
      lineHeight: scale.lineHeight,
      order: brandIndex * BASE_TYPOGRAPHY_SCALES.length + scaleIndex,
    }))
  );

export const FONT_FAMILY_OPTIONS = [
  { value: "poppins", label: "Poppins (Brand Primary)" },
  { value: "helvetica", label: "Helvetica (Brand Secondary)" },
  { value: "futura", label: "Futura (Brand Geometric)" },
  { value: "sans", label: "Sans Serif (Plus Jakarta Sans / Inter)" },
  { value: "display", label: "Display Sans (Montserrat / Heading)" },
  { value: "serif", label: "Serif (Editorial Georgia / Times)" },
  { value: "mono", label: "Monospace (Code / Technical)" },
] as const;

export const FONT_FAMILY_CSS_MAP: Record<string, string> = {
  poppins: 'var(--font-poppins), "Poppins", system-ui, -apple-system, sans-serif',
  helvetica: '"Helvetica Neue", Helvetica, Arial, sans-serif',
  futura: 'Futura, var(--font-futura), "Century Gothic", sans-serif',
  sans: '"Plus Jakarta Sans", "Inter", system-ui, -apple-system, sans-serif',
  display: '"Montserrat", "Plus Jakarta Sans", system-ui, -apple-system, sans-serif',
  serif: 'Georgia, Cambria, "Times New Roman", Times, serif',
  mono: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
};

export function resolveTypographyStyle(
  presetIdOrCode: string | null | undefined,
  presets: TypographyPresetItem[]
): React.CSSProperties | undefined {
  if (!presetIdOrCode) return undefined;
  const sourcePresets = presets && presets.length > 0 ? presets : defaultTypographyPresets;
  const preset = sourcePresets.find(
    (p) => ("id" in p && p.id === presetIdOrCode) || p.code === presetIdOrCode
  );
  if (!preset) return undefined;

  const desktopPx = Math.max(10, preset.sizePx);
  const mobilePx =
    preset.mobileSizePx && preset.mobileSizePx > 0
      ? preset.mobileSizePx
      : Math.max(11, Math.round(desktopPx * 0.72));

  const vwVal = Number(((desktopPx / 1440) * 100).toFixed(2));
  const fontSize =
    mobilePx < desktopPx
      ? `clamp(${mobilePx}px, ${vwVal}vw, ${desktopPx}px)`
      : `${desktopPx}px`;

  return {
    fontSize,
    fontFamily: FONT_FAMILY_CSS_MAP[preset.fontFamily] || FONT_FAMILY_CSS_MAP.sans,
    fontWeight: preset.fontWeight,
    lineHeight: preset.lineHeight || "1.4",
  };
}
