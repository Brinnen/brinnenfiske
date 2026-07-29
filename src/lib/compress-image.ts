/** Client-side image compression for phone camera uploads. */

export type CompressImageOptions = {
  /** Longest side in pixels. Default 2048. */
  maxDimension?: number;
  /** JPEG quality 0–1. Default 0.82. */
  quality?: number;
  /** Skip work when file is already small enough. Default 350 KB. */
  skipBelowBytes?: number;
};

function scaleDimensions(
  width: number,
  height: number,
  maxDimension: number,
): { width: number; height: number } {
  if (width <= maxDimension && height <= maxDimension) {
    return { width, height };
  }
  if (width >= height) {
    return {
      width: maxDimension,
      height: Math.max(1, Math.round((height / width) * maxDimension)),
    };
  }
  return {
    width: Math.max(1, Math.round((width / height) * maxDimension)),
    height: maxDimension,
  };
}

function outputName(file: File) {
  const base = file.name.replace(/\.[^.]+$/, "") || "foto";
  return `${base}.jpg`;
}

/**
 * Resize + re-encode as JPEG in the browser.
 * Falls back to the original file when decoding fails (e.g. HEIC on some browsers).
 */
export async function compressImage(
  file: File,
  options: CompressImageOptions = {},
): Promise<File> {
  const maxDimension = options.maxDimension ?? 2048;
  const quality = options.quality ?? 0.82;
  const skipBelowBytes = options.skipBelowBytes ?? 350 * 1024;

  if (!file.type.startsWith("image/") && !/\.(jpe?g|png|webp|heic|heif|avif|gif)$/i.test(file.name)) {
    return file;
  }

  // Already small JPEGs under the pixel budget are usually fine as-is.
  // Still try when type is HEIC/PNG/etc so we normalize to JPEG.
  const alreadyJpeg =
    file.type === "image/jpeg" ||
    file.type === "image/jpg" ||
    /\.jpe?g$/i.test(file.name);

  try {
    const bitmap = await createImageBitmap(file, {
      imageOrientation: "from-image",
    });

    const needsResize =
      bitmap.width > maxDimension || bitmap.height > maxDimension;

    if (alreadyJpeg && !needsResize && file.size <= skipBelowBytes) {
      bitmap.close();
      return file;
    }

    const { width, height } = scaleDimensions(
      bitmap.width,
      bitmap.height,
      maxDimension,
    );

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      bitmap.close();
      return file;
    }

    ctx.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();

    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob((b) => resolve(b), "image/jpeg", quality);
    });

    if (!blob || blob.size === 0) return file;

    // Prefer original only when it is already JPEG and meaningfully smaller.
    if (alreadyJpeg && blob.size >= file.size * 0.95) {
      return file;
    }

    return new File([blob], outputName(file), {
      type: "image/jpeg",
      lastModified: Date.now(),
    });
  } catch {
    // HEIC/HEIF often fails outside Safari — upload original unchanged.
    return file;
  }
}

export function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
