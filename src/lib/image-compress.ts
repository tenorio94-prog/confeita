"use client";

export interface CompressedImageResult {
  blob: Blob;
  contentType: "image/webp" | "image/jpeg";
  extension: "webp" | "jpg";
  width: number;
  height: number;
  originalSize: number;
  compressedSize: number;
}

async function loadImageSource(file: File): Promise<{
  source: CanvasImageSource;
  width: number;
  height: number;
  cleanup: () => void;
}> {
  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(file);
      return {
        source: bitmap,
        width: bitmap.width,
        height: bitmap.height,
        cleanup: () => bitmap.close(),
      };
    } catch {
      // Fallback to HTMLImageElement for Safari/iOS edge cases
    }
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Não foi possível ler a imagem."));
      el.src = objectUrl;
    });
    return {
      source: img,
      width: img.naturalWidth || img.width,
      height: img.naturalHeight || img.height,
      cleanup: () => URL.revokeObjectURL(objectUrl),
    };
  } catch (err) {
    URL.revokeObjectURL(objectUrl);
    throw err;
  }
}

function renderToCanvasBlob(
  source: CanvasImageSource,
  srcW: number,
  srcH: number,
  maxDimension: number,
  mime: "image/webp" | "image/jpeg",
  quality: number
): Promise<{ blob: Blob; width: number; height: number } | null> {
  const scale = Math.min(1, maxDimension / Math.max(srcW, srcH));
  const width = Math.max(1, Math.round(srcW * scale));
  const height = Math.max(1, Math.round(srcH * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return Promise.resolve(null);

  ctx.drawImage(source, 0, 0, width, height);

  return new Promise((resolve) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          resolve(null);
          return;
        }
        resolve({ blob, width, height });
      },
      mime,
      quality
    );
  });
}

export async function compressImageToWebP(
  file: File,
  options?: { maxDimension?: number; quality?: number }
): Promise<CompressedImageResult> {
  const maxDimension = options?.maxDimension ?? 1200;
  const quality = options?.quality ?? 0.82;

  const loaded = await loadImageSource(file);
  try {
    let attempt = await renderToCanvasBlob(
      loaded.source,
      loaded.width,
      loaded.height,
      maxDimension,
      "image/webp",
      quality
    );
    let contentType: "image/webp" | "image/jpeg" = "image/webp";
    let extension: "webp" | "jpg" = "webp";

    if (!attempt || attempt.blob.type !== "image/webp") {
      attempt = await renderToCanvasBlob(
        loaded.source,
        loaded.width,
        loaded.height,
        maxDimension,
        "image/jpeg",
        0.84
      );
      contentType = "image/jpeg";
      extension = "jpg";
    }

    if (!attempt) {
      throw new Error("Não foi possível processar esta imagem.");
    }

    // Recompress once if still above 850 KB (for D1 fallback compatibility)
    if (attempt.blob.size > 850 * 1024) {
      const smaller = await renderToCanvasBlob(
        loaded.source,
        loaded.width,
        loaded.height,
        Math.min(960, maxDimension),
        contentType,
        0.68
      );
      if (smaller && smaller.blob.size < attempt.blob.size) {
        attempt = smaller;
      }
    }

    return {
      blob: attempt.blob,
      contentType,
      extension,
      width: attempt.width,
      height: attempt.height,
      originalSize: file.size,
      compressedSize: attempt.blob.size,
    };
  } finally {
    loaded.cleanup();
  }
}
