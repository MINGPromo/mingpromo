"use client";

import { useRef, useState } from "react";
import { CKEditor } from "@ckeditor/ckeditor5-react";
import {
  ClassicEditor,
  Essentials,
  Paragraph,
  Heading,
  Bold,
  Italic,
  Underline,
  Link,
  List,
  BlockQuote,
  Table,
  TableToolbar,
  Image,
  ImageCaption,
  ImageStyle,
  ImageResize,
  ImageToolbar,
  Undo,
} from "ckeditor5";
import "ckeditor5/ckeditor5.css";
import { ImagePlus } from "lucide-react";
import { MediaPickerModal } from "@/components/dashboard/media-picker-modal";
import { getContentStats } from "@/lib/post-content";

interface RichTextEditorClientProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
}

export function RichTextEditorClient({
  value,
  onChange,
  placeholder = "Start writing your article here...",
}: RichTextEditorClientProps) {
  const editorRef = useRef<ClassicEditor | null>(null);
  const [isMediaPickerOpen, setIsMediaPickerOpen] = useState(false);

  const stats = getContentStats(value);

  const handleInsertMediaImage = (url: string) => {
    const editor = editorRef.current;
    if (!editor) return;

    editor.model.change((writer) => {
      const imageElement = writer.createElement("imageBlock", { src: url });
      editor.model.insertContent(imageElement, editor.model.document.selection);
    });
    editor.editing.view.focus();
  };

  return (
    <div className="ming-ck-wrapper flex flex-col rounded-xl border border-white/10 bg-[#0b0c0d] overflow-hidden">
      <div className="flex items-center justify-between gap-3 px-4 py-2.5 border-b border-white/10 bg-zinc-900/90">
        <span className="text-xs font-medium text-gray-400">
          Visual Editor (CKEditor 5)
        </span>
        <button
          type="button"
          onClick={() => setIsMediaPickerOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 border border-white/10 px-3 py-1.5 text-xs font-medium text-gray-100 transition-colors"
        >
          <ImagePlus className="w-3.5 h-3.5 text-brand" />
          Insert Image from Media Library
        </button>
      </div>

      <CKEditor
        editor={ClassicEditor}
        data={value}
        config={{
          licenseKey: "GPL",
          plugins: [
            Essentials,
            Paragraph,
            Heading,
            Bold,
            Italic,
            Underline,
            Link,
            List,
            BlockQuote,
            Table,
            TableToolbar,
            Image,
            ImageCaption,
            ImageStyle,
            ImageResize,
            ImageToolbar,
            Undo,
          ],
          toolbar: [
            "heading",
            "|",
            "bold",
            "italic",
            "underline",
            "link",
            "|",
            "bulletedList",
            "numberedList",
            "blockQuote",
            "insertTable",
            "|",
            "undo",
            "redo",
          ],
          heading: {
            options: [
              { model: "paragraph", title: "Paragraph", class: "ck-heading_paragraph" },
              { model: "heading2", view: "h2", title: "Heading 2", class: "ck-heading_heading2" },
              { model: "heading3", view: "h3", title: "Heading 3", class: "ck-heading_heading3" },
              {
                model: "headingFaq",
                view: { name: "h4", classes: "blog-faq-heading" },
                title: "FAQ",
                class: "ck-heading_heading4",
              },
            ],
          },
          image: {
            toolbar: ["imageStyle:inline", "imageStyle:block", "imageStyle:side", "|", "toggleImageCaption", "imageTextAlternative"],
          },
          table: {
            contentToolbar: ["tableColumn", "tableRow", "mergeTableCells"],
          },
          placeholder,
        }}
        onReady={(editor) => {
          editorRef.current = editor;
        }}
        onChange={(_event, editor) => {
          onChange(editor.getData());
        }}
      />

      <div className="flex items-center justify-between px-4 py-2 border-t border-white/10 bg-zinc-900/60 text-xs text-gray-400">
        <span>{stats.words} words</span>
        <span>~{stats.minutes} min read</span>
      </div>

      <MediaPickerModal
        isOpen={isMediaPickerOpen}
        onClose={() => setIsMediaPickerOpen(false)}
        onSelect={handleInsertMediaImage}
        title="Insert Image into Article"
      />

      <style jsx global>{`
        .ming-ck-wrapper {
          --ck-color-base-background: #0b0c0d;
          --ck-color-base-foreground: #18181b;
          --ck-color-base-border: rgba(255, 255, 255, 0.1);
          --ck-color-base-text: #f4f4f5;
          --ck-color-text: #f4f4f5;
          --ck-color-toolbar-background: #18181b;
          --ck-color-toolbar-border: rgba(255, 255, 255, 0.1);
          --ck-color-button-default-background: transparent;
          --ck-color-button-default-hover-background: rgba(255, 255, 255, 0.08);
          --ck-color-button-default-active-background: rgba(255, 207, 0, 0.18);
          --ck-color-button-on-background: rgba(255, 207, 0, 0.2);
          --ck-color-button-on-color: #ffcf00;
          --ck-color-button-on-hover-background: rgba(255, 207, 0, 0.28);
          --ck-color-panel-background: #18181b;
          --ck-color-panel-border: rgba(255, 255, 255, 0.14);
          --ck-color-list-background: #18181b;
          --ck-color-list-button-hover-background: rgba(255, 255, 255, 0.08);
          --ck-color-list-button-on-background: rgba(255, 207, 0, 0.2);
          --ck-color-list-button-on-text: #ffcf00;
          --ck-color-input-background: #09090b;
          --ck-color-input-border: rgba(255, 255, 255, 0.16);
          --ck-color-input-text: #f4f4f5;
          --ck-color-focus-border: rgba(255, 207, 0, 0.55);
        }
        .ming-ck-wrapper .ck.ck-editor__top .ck-sticky-panel .ck-sticky-panel__content {
          border-left: none;
          border-right: none;
          border-top: none;
        }
        .ming-ck-wrapper .ck.ck-editor__main > .ck-editor__editable {
          min-height: 460px;
          padding: 1.25rem 1.5rem;
          border: none !important;
          box-shadow: none !important;
          background: #0b0c0d;
          color: #e4e4e7;
          font-size: 1rem;
          line-height: 1.75;
        }
        .ming-ck-wrapper .ck-content h2 {
          font-size: 1.6rem;
          font-weight: 700;
          color: #ffffff;
          margin: 1.4rem 0 0.65rem;
        }
        .ming-ck-wrapper .ck-content h3 {
          font-size: 1.25rem;
          font-weight: 700;
          color: #ffffff;
          margin: 1.15rem 0 0.5rem;
        }
        .ming-ck-wrapper .ck-content h4.blog-faq-heading {
          font-size: 1.1rem;
          font-weight: 700;
          color: #5eead4;
          margin: 1.1rem 0 0.45rem;
          padding-left: 0.75rem;
          border-left: 3px solid #00b2be;
        }
        .ming-ck-wrapper .ck-content a {
          color: #ffcf00;
          text-decoration: underline;
        }
        .ming-ck-wrapper .ck-content blockquote {
          border-left: 3px solid #ffcf00;
          color: #d4d4d8;
          padding-left: 1rem;
        }
        .ming-ck-wrapper .ck-content ul {
          list-style-type: disc;
          padding-left: 1.5rem;
          margin: 0 0 1rem;
        }
        .ming-ck-wrapper .ck-content ol {
          list-style-type: decimal;
          padding-left: 1.5rem;
          margin: 0 0 1rem;
        }
        .ming-ck-wrapper .ck-content ul ul {
          list-style-type: circle;
          margin: 0.25rem 0;
        }
        .ming-ck-wrapper .ck-content ol ol {
          list-style-type: lower-alpha;
          margin: 0.25rem 0;
        }
        .ming-ck-wrapper .ck-content li > p {
          margin: 0;
        }
        .ming-ck-wrapper .ck-content figure.table {
          margin: 1.25rem 0;
        }
        .ming-ck-wrapper .ck-content table {
          border-collapse: collapse;
          width: 100%;
        }
        .ming-ck-wrapper .ck-content table th,
        .ming-ck-wrapper .ck-content table td {
          border: 1px solid rgba(255, 255, 255, 0.16);
          padding: 8px 12px;
        }
        .ming-ck-wrapper .ck-content table th {
          background: rgba(255, 255, 255, 0.06);
          color: #ffffff;
          font-weight: 700;
        }
        .ming-ck-wrapper .ck-content figure.image figcaption {
          color: #a1a1aa;
          font-size: 0.85rem;
          margin-top: 0.5rem;
        }
        .ming-ck-wrapper .ck-content img {
          border-radius: 0.75rem;
          max-width: 100%;
        }
        .ming-ck-wrapper .ck-powered-by-balloon {
          display: none !important;
        }
      `}</style>
    </div>
  );
}
