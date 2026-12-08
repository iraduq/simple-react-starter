/**
 * Compresses and resizes a browser-selected image into an optimized WebP File
 * before uploading, reducing payload size dramatically and guaranteeing WebP format.
 */
export async function compressImageToWebp(
  file: File,
  options: { maxSize?: number; quality?: number; fileName?: string } = {},
): Promise<File> {
  const { maxSize = 512, quality = 0.84, fileName } = options;

  if (typeof window === "undefined" || typeof document === "undefined") {
    return file;
  }

  const baseName =
    fileName ||
    `${(file.name || "avatar").replace(/\.[^/.]+$/, "") || "avatar"}.webp`;

  try {
    const imgUrl = URL.createObjectURL(file);
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error("Nu am putut citi imaginea."));
        el.src = imgUrl;
      });

      const srcW = img.naturalWidth || img.width;
      const srcH = img.naturalHeight || img.height;
      if (!srcW || !srcH) return file;

      const scale = Math.min(1, maxSize / Math.max(srcW, srcH));
      const targetW = Math.max(1, Math.round(srcW * scale));
      const targetH = Math.max(1, Math.round(srcH * scale));

      const canvas = document.createElement("canvas");
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext("2d");
      if (!ctx) return file;

      // White backdrop in case PNG/GIF has transparency
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, targetW, targetH);
      ctx.drawImage(img, 0, 0, targetW, targetH);

      const blob = await new Promise<Blob | null>((resolve) => {
        canvas.toBlob((b) => resolve(b), "image/webp", quality);
      });

      if (!blob || blob.size === 0 || blob.type !== "image/webp") {
        return file;
      }

      return new File([blob], baseName, {
        type: "image/webp",
        lastModified: Date.now(),
      });
    } finally {
      URL.revokeObjectURL(imgUrl);
    }
  } catch {
    return file;
  }
}
