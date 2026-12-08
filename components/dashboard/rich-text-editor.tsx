"use client";

import dynamic from "next/dynamic";

export const RichTextEditor = dynamic(
  () => import("./rich-text-editor-client").then((mod) => mod.RichTextEditorClient),
  {
    ssr: false,
    loading: () => (
      <div className="rounded-xl border border-white/10 bg-[#0b0c0d] min-h-[520px] p-6 flex items-center justify-center text-sm text-gray-500">
        Loading visual editor...
      </div>
    ),
  }
);
