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

export const defaultTypographyPresets: Array<Omit<TypographyPresetItem, "id">> = [
  {
    code: "3xl",
    name: "3XL — Font Hero",
    sizePx: 52,
    mobileSizePx: 30,
    fontFamily: "display",
    fontWeight: 800,
    lineHeight: "1.1",
    order: 0,
  },
  {
    code: "2xl",
    name: "2XL — Section Heading",
    sizePx: 38,
    mobileSizePx: 24,
    fontFamily: "display",
    fontWeight: 800,
    lineHeight: "1.18",
    order: 1,
  },
  {
    code: "xl",
    name: "XL — Subheading / Card Title",
    sizePx: 26,
    mobileSizePx: 22,
    fontFamily: "sans",
    fontWeight: 700,
    lineHeight: "1.25",
    order: 2,
  },
  {
    code: "lg",
    name: "LG — Lead Paragraph",
    sizePx: 20,
    mobileSizePx: 17,
    fontFamily: "sans",
    fontWeight: 400,
    lineHeight: "1.55",
    order: 3,
  },
  {
    code: "md",
    name: "MD — Body Regular",
    sizePx: 16,
    mobileSizePx: 15,
    fontFamily: "sans",
    fontWeight: 400,
    lineHeight: "1.65",
    order: 4,
  },
  {
    code: "sm",
    name: "SM — Body Small / Caption",
    sizePx: 14,
    mobileSizePx: 13,
    fontFamily: "sans",
    fontWeight: 400,
    lineHeight: "1.6",
    order: 5,
  },
  {
    code: "xs",
    name: "XS — Eyebrow / Badge / Pill",
    sizePx: 12,
    mobileSizePx: 11,
    fontFamily: "sans",
    fontWeight: 700,
    lineHeight: "1.3",
    order: 6,
  },
];

export const FONT_FAMILY_OPTIONS = [
  { value: "sans", label: "Sans Serif (Plus Jakarta Sans / Inter)" },
  { value: "display", label: "Display Sans (Montserrat / Heading)" },
  { value: "serif", label: "Serif (Editorial Georgia / Times)" },
  { value: "mono", label: "Monospace (Code / Technical)" },
] as const;

export const FONT_FAMILY_CSS_MAP: Record<string, string> = {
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
