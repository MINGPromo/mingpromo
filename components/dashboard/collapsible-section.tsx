"use client";

import React from "react";
import { ChevronDown } from "lucide-react";

interface CollapsibleSectionProps {
  number: number;
  title: string;
  description?: string;
  isOpen: boolean;
  isActive?: boolean;
  headerExtra?: React.ReactNode;
  onToggle: () => void;
  onFocusSection?: () => void;
  children: React.ReactNode;
}

export function CollapsibleSection({
  number,
  title,
  description,
  isOpen,
  isActive = false,
  headerExtra,
  onToggle,
  onFocusSection,
  children,
}: CollapsibleSectionProps) {
  return (
    <section
      onFocus={onFocusSection}
      className={`rounded-2xl border bg-zinc-900/90 transition-colors ${
        isActive
          ? "border-[#00b2be] shadow-[0_0_0_1px_rgba(0,178,190,0.25)]"
          : "border-white/10 hover:border-white/20"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
        <button
          type="button"
          onClick={() => {
            onToggle();
            if (!isOpen && onFocusSection) {
              onFocusSection();
            }
          }}
          className="flex flex-1 min-w-0 items-start gap-3 text-left"
        >
          <span
            className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs font-bold mt-0.5 transition-colors ${
              isActive || isOpen
                ? "bg-[#00b2be] text-white"
                : "bg-white/10 text-zinc-300"
            }`}
          >
            {number}
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-semibold text-white truncate">{title}</h3>
              {isActive && (
                <span className="inline-flex items-center rounded-full bg-[#00b2be]/15 border border-[#00b2be]/40 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#00b2be]">
                  Sedang diedit
                </span>
              )}
            </div>
            {description && (
              <p className="mt-0.5 text-xs text-zinc-400 line-clamp-2">{description}</p>
            )}
          </div>
        </button>

        <div className="flex items-center gap-2 shrink-0">
          {headerExtra && (
            <div onClick={(e) => e.stopPropagation()} className="flex items-center gap-2">
              {headerExtra}
            </div>
          )}
          <button
            type="button"
            onClick={() => {
              onToggle();
              if (!isOpen && onFocusSection) {
                onFocusSection();
              }
            }}
            aria-expanded={isOpen}
            aria-label={isOpen ? `Minimize ${title}` : `Expand ${title}`}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-black/40 text-zinc-300 hover:border-[#00b2be]/50 hover:text-white transition-colors"
          >
            <ChevronDown
              className={`h-4 w-4 transition-transform duration-300 ease-out ${
                isOpen ? "rotate-180" : "rotate-0"
              }`}
            />
          </button>
        </div>
      </div>

      <div
        aria-hidden={!isOpen}
        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
          isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0 pointer-events-none"
        }`}
      >
        <div className="overflow-hidden">
          <div className="border-t border-white/10 px-5 py-5 space-y-5">{children}</div>
        </div>
      </div>
    </section>
  );
}

export function SectionBulkControls({
  onExpandAll,
  onCollapseAll,
  activeLabel,
}: {
  onExpandAll: () => void;
  onCollapseAll: () => void;
  activeLabel?: string | null;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-zinc-900/70 px-4 py-2.5">
      <div className="text-xs text-zinc-400">
        {activeLabel ? (
          <span>
            Fokus aktif: <strong className="text-[#00b2be]">{activeLabel}</strong>
          </span>
        ) : (
          <span>Klik header section untuk buka / tutup</span>
        )}
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onExpandAll}
          className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-semibold text-zinc-200 hover:bg-white/10"
        >
          Buka Semua
        </button>
        <button
          type="button"
          onClick={onCollapseAll}
          className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-semibold text-zinc-200 hover:bg-white/10"
        >
          Tutup Semua
        </button>
      </div>
    </div>
  );
}
