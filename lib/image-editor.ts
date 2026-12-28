export type AspectPresetKey = "free" | "1:1" | "4:3" | "16:9" | "3:2" | "9:16";

export interface AspectPreset {
  key: AspectPresetKey;
  label: string;
  aspect: number | undefined;
}

export const ASPECT_PRESETS: AspectPreset[] = [
  { key: "free", label: "Free", aspect: undefined },
  { key: "1:1", label: "1:1", aspect: 1 },
  { key: "4:3", label: "4:3", aspect: 4 / 3 },
  { key: "16:9", label: "16:9", aspect: 16 / 9 },
  { key: "3:2", label: "3:2", aspect: 3 / 2 },
  { key: "9:16", label: "9:16", aspect: 9 / 16 },
];

export interface ImageAdjustments {
  brightness: number; // 50 - 150 (100 = normal)
  contrast: number; // 50 - 150 (100 = normal)
  saturation: number; // 0 - 200 (100 = normal)
  sepia: number; // 0 - 100 (0 = normal)
  grayscale: number; // 0 - 100 (0 = normal)
  hueRotate: number; // -180 - 180 (0 = normal)
}

export const DEFAULT_ADJUSTMENTS: ImageAdjustments = {
  brightness: 100,
  contrast: 100,
  saturation: 100,
  sepia: 0,
  grayscale: 0,
  hueRotate: 0,
};

export interface FilterPreset {
  key: string;
  label: string;
  adjustments: ImageAdjustments;
}

export const FILTER_PRESETS: FilterPreset[] = [
  {
    key: "original",
    label: "Original",
    adjustments: { ...DEFAULT_ADJUSTMENTS },
  },
  {
    key: "vivid",
    label: "Vivid",
    adjustments: {
      brightness: 104,
      contrast: 118,
      saturation: 135,
      sepia: 0,
      grayscale: 0,
      hueRotate: 0,
    },
  },
  {
    key: "warm",
    label: "Warm",
    adjustments: {
      brightness: 104,
      contrast: 106,
      saturation: 115,
      sepia: 24,
      grayscale: 0,
      hueRotate: 0,
    },
  },
  {
    key: "cool",
    label: "Cool",
    adjustments: {
      brightness: 103,
      contrast: 108,
      saturation: 90,
      sepia: 0,
      grayscale: 0,
      hueRotate: -12,
    },
  },
  {
    key: "bw",
    label: "B&W",
    adjustments: {
      brightness: 104,
      contrast: 116,
      saturation: 0,
      sepia: 0,
      grayscale: 100,
      hueRotate: 0,
    },
  },
  {
    key: "fade",
    label: "Fade",
    adjustments: {
      brightness: 108,
      contrast: 86,
      saturation: 80,
      sepia: 14,
      grayscale: 0,
      hueRotate: 0,
    },
  },
];

export interface PixelCrop {
  x: number;
  y: number;
  width: number;
  height: number;
}

const EDITABLE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
]);

export function isEditableImageFile(file: File): boolean {
  if (EDITABLE_MIME_TYPES.has(file.type.toLowerCase())) {
    return true;
  }
  const lowerName = file.name.toLowerCase();
  return (
    lowerName.endsWith(".jpg") ||
    lowerName.endsWith(".jpeg") ||
    lowerName.endsWith(".png") ||
    lowerName.endsWith(".webp")
  );
}

export function buildCssFilter(adj: ImageAdjustments): string {
  const parts: string[] = [];
  if (adj.brightness !== 100) parts.push(`brightness(${adj.brightness}%)`);
  if (adj.contrast !== 100) parts.push(`contrast(${adj.contrast}%)`);
  if (adj.saturation !== 100) parts.push(`saturate(${adj.saturation}%)`);
  if (adj.sepia > 0) parts.push(`sepia(${adj.sepia}%)`);
  if (adj.grayscale > 0) parts.push(`grayscale(${adj.grayscale}%)`);
  if (adj.hueRotate !== 0) parts.push(`hue-rotate(${adj.hueRotate}deg)`);
  return parts.length > 0 ? parts.join(" ") : "none";
}

function getRadianAngle(degreeValue: number): number {
  return (degreeValue * Math.PI) / 180;
}

function getRotatedSize(width: number, height: number, rotation: number) {
  const rotRad = getRadianAngle(rotation);
  return {
    width:
      Math.abs(Math.cos(rotRad) * width) + Math.abs(Math.sin(rotRad) * height),
    height:
      Math.abs(Math.sin(rotRad) * width) + Math.abs(Math.cos(rotRad) * height),
  };
}

export function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.addEventListener("load", () => resolve(img));
    img.addEventListener("error", (err) => reject(err));
    if (!src.startsWith("blob:") && !src.startsWith("data:")) {
      img.setAttribute("crossOrigin", "anonymous");
    }
    img.src = src;
  });
}

/**
 * Produces a flipped object URL from an image URL so react-easy-crop always
 * computes crop coordinates in exact visual alignment with the preview.
 */
export async function createFlippedImageBlob(
  src: string,
  flipHorizontal: boolean,
  flipVertical: boolean
): Promise<Blob> {
  const img = await loadImageElement(src);
  const canvas = document.createElement("canvas");
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas context unavailable.");

  ctx.translate(
    flipHorizontal ? canvas.width : 0,
    flipVertical ? canvas.height : 0
  );
  ctx.scale(flipHorizontal ? -1 : 1, flipVertical ? -1 : 1);
  ctx.drawImage(img, 0, 0);

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error("Failed to flip image."));
      },
      "image/png",
      1
    );
  });
}

export interface RenderEditedImageOptions {
  imageSrc: string;
  pixelCrop: PixelCrop;
  rotation: number;
  adjustments: ImageAdjustments;
  quality?: number; // 0.1 - 1.0
  maxDimension?: number; // default 1920
  outputType?: "image/webp" | "image/jpeg";
}

export interface RenderEditedImageResult {
  blob: Blob;
  width: number;
  height: number;
  mimeType: string;
}

export async function renderEditedImageBlob(
  options: RenderEditedImageOptions
): Promise<RenderEditedImageResult> {
  const {
    imageSrc,
    pixelCrop,
    rotation,
    adjustments,
    quality = 0.85,
    maxDimension = 1920,
    outputType = "image/webp",
  } = options;

  const img = await loadImageElement(imageSrc);
  const rotRad = getRadianAngle(rotation);
  const { width: bBoxWidth, height: bBoxHeight } = getRotatedSize(
    img.naturalWidth,
    img.naturalHeight,
    rotation
  );

  // Step 1: Draw rotated + filtered image on bounding box canvas
  const rotCanvas = document.createElement("canvas");
  rotCanvas.width = Math.max(1, Math.round(bBoxWidth));
  rotCanvas.height = Math.max(1, Math.round(bBoxHeight));
  const rotCtx = rotCanvas.getContext("2d");
  if (!rotCtx) throw new Error("Canvas context unavailable.");

  const filterStr = buildCssFilter(adjustments);
  if ("filter" in rotCtx) {
    rotCtx.filter = filterStr;
  }

  rotCtx.translate(rotCanvas.width / 2, rotCanvas.height / 2);
  rotCtx.rotate(rotRad);
  rotCtx.translate(-img.naturalWidth / 2, -img.naturalHeight / 2);
  rotCtx.drawImage(img, 0, 0);

  // Step 2: Crop selected region & downscale if exceeding maxDimension
  const cropW = Math.max(1, Math.round(pixelCrop.width));
  const cropH = Math.max(1, Math.round(pixelCrop.height));
  const scale = Math.min(1, maxDimension / Math.max(cropW, cropH));
  const outW = Math.max(1, Math.round(cropW * scale));
  const outH = Math.max(1, Math.round(cropH * scale));

  const outCanvas = document.createElement("canvas");
  outCanvas.width = outW;
  outCanvas.height = outH;
  const outCtx = outCanvas.getContext("2d");
  if (!outCtx) throw new Error("Output canvas context unavailable.");

  outCtx.imageSmoothingEnabled = true;
  outCtx.imageSmoothingQuality = "high";
  outCtx.drawImage(
    rotCanvas,
    Math.round(pixelCrop.x),
    Math.round(pixelCrop.y),
    cropW,
    cropH,
    0,
    0,
    outW,
    outH
  );

  const blob = await new Promise<Blob>((resolve, reject) => {
    outCanvas.toBlob(
      (primaryBlob) => {
        if (primaryBlob) {
          resolve(primaryBlob);
          return;
        }
        outCanvas.toBlob(
          (fallbackBlob) => {
            if (fallbackBlob) resolve(fallbackBlob);
            else reject(new Error("Gagal mengekspor gambar dari canvas."));
          },
          "image/jpeg",
          quality
        );
      },
      outputType,
      quality
    );
  });

  return {
    blob,
    width: outW,
    height: outH,
    mimeType: blob.type || outputType,
  };
}

export function formatFileSize(bytes: number): string {
  if (bytes <= 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB"];
  const i = Math.min(
    sizes.length - 1,
    Math.floor(Math.log(bytes) / Math.log(k))
  );
  return `${(bytes / Math.pow(k, i)).toFixed(i === 0 ? 0 : 1)} ${sizes[i]}`;
}

export function sanitizeBaseName(name: string): string {
  const withoutExt =
    name.lastIndexOf(".") > 0 ? name.substring(0, name.lastIndexOf(".")) : name;
  return (
    withoutExt
      .toLowerCase()
      .replace(/[^a-z0-9.-]/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "") || "image"
  );
}
