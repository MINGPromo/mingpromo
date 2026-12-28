"use client";

import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { isEditableImageFile } from "@/lib/image-editor";
import {
  ImageEditorModal,
  type ImageEditorOptions,
} from "@/components/dashboard/image-editor-modal";

export interface EditImageResult {
  file: File;
  customName?: string;
}

interface ImageEditorContextValue {
  /**
   * Opens the interactive editor modal for JPG/PNG/WebP images.
   * - Returns `{ file, customName }` when confirmed or skipped ("Upload Asli").
   * - Returns `file` immediately (without opening modal) for SVG/GIF.
   * - Returns `null` when the user cancels.
   */
  editImage: (
    file: File,
    options?: ImageEditorOptions
  ) => Promise<EditImageResult | null>;
}

const ImageEditorContext = createContext<ImageEditorContextValue | null>(null);

export function ImageEditorProvider({ children }: { children: ReactNode }) {
  const [activeFile, setActiveFile] = useState<File | null>(null);
  const [activeOptions, setActiveOptions] = useState<
    ImageEditorOptions | undefined
  >(undefined);
  const resolverRef = useRef<((value: EditImageResult | null) => void) | null>(
    null
  );

  const closeWith = useCallback((result: EditImageResult | null) => {
    const resolve = resolverRef.current;
    resolverRef.current = null;
    setActiveFile(null);
    setActiveOptions(undefined);
    if (resolve) resolve(result);
  }, []);

  const editImage = useCallback(
    (
      file: File,
      options?: ImageEditorOptions
    ): Promise<EditImageResult | null> => {
      if (!isEditableImageFile(file)) {
        return Promise.resolve({ file });
      }

      // Cancel any previous pending editor promise
      if (resolverRef.current) {
        resolverRef.current(null);
      }

      return new Promise<EditImageResult | null>((resolve) => {
        resolverRef.current = resolve;
        setActiveOptions(options);
        setActiveFile(file);
      });
    },
    []
  );

  return (
    <ImageEditorContext.Provider value={{ editImage }}>
      {children}
      <ImageEditorModal
        isOpen={Boolean(activeFile)}
        file={activeFile}
        options={activeOptions}
        onCancel={() => closeWith(null)}
        onSkip={(originalFile) => closeWith({ file: originalFile })}
        onApply={(editedFile, customName) =>
          closeWith({ file: editedFile, customName })
        }
      />
    </ImageEditorContext.Provider>
  );
}

export function useImageEditor() {
  const ctx = useContext(ImageEditorContext);
  if (!ctx) {
    throw new Error("useImageEditor must be used within ImageEditorProvider");
  }
  return ctx;
}
