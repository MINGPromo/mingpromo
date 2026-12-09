"use client";

import type { TypographyPresetItem } from "@/lib/typography-defaults";

interface FontPresetSelectProps {
  label?: string;
  value?: string | null;
  defaultCode?: "3xl" | "2xl" | "xl" | "lg" | "md" | "sm" | "xs";
  presets: TypographyPresetItem[];
  onChange: (value: string) => void;
  className?: string;
}

const FAMILY_SHORT_LABELS: Record<string, string> = {
  poppins: "Poppins",
  helvetica: "Helvetica",
  futura: "Futura",
  sans: "Sans Serif",
  display: "Display",
  serif: "Serif",
  mono: "Mono",
};

const FAMILY_GROUPS: Array<{ key: string; label: string }> = [
  { key: "poppins", label: "Poppins" },
  { key: "helvetica", label: "Helvetica" },
  { key: "futura", label: "Futura" },
];

export function FontPresetSelect({
  label = "Ukuran & Gaya Font",
  value,
  defaultCode = "md",
  presets,
  onChange,
  className = "",
}: FontPresetSelectProps) {
  const matchedPreset = value
    ? presets.find((p) => p.id === value || p.code === value)
    : undefined;
  const fallbackPreset =
    presets.find((p) => p.code === defaultCode) ?? presets[0];
  const resolvedValue = matchedPreset?.id ?? fallbackPreset?.id ?? "";

  const groupedKeys = new Set(FAMILY_GROUPS.map((group) => group.key));
  const otherPresets = presets.filter((preset) => !groupedKeys.has(preset.fontFamily));

  const renderOption = (preset: TypographyPresetItem) => (
    <option key={preset.id} value={preset.id}>
      {preset.name} ({preset.sizePx}px · {FAMILY_SHORT_LABELS[preset.fontFamily] || preset.fontFamily} · {preset.fontWeight})
    </option>
  );

  return (
    <label className={`block space-y-1 ${className}`}>
      <span className="block text-[11px] font-semibold uppercase tracking-wider text-gray-400">
        {label}
      </span>
      <select
        value={resolvedValue}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-white/10 bg-black/50 px-3 py-2 text-xs text-white focus:border-brand focus:outline-none"
      >
        {FAMILY_GROUPS.map((group) => {
          const items = presets.filter((preset) => preset.fontFamily === group.key);
          if (items.length === 0) return null;
          return (
            <optgroup key={group.key} label={group.label}>
              {items.map(renderOption)}
            </optgroup>
          );
        })}
        {otherPresets.length > 0 && (
          <optgroup label="Lainnya">
            {otherPresets.map(renderOption)}
          </optgroup>
        )}
      </select>
    </label>
  );
}
