export type ImageMime = "image/jpeg" | "image/png" | "image/webp";

export type DetectedImage = {
  mime: ImageMime;
  ext: "jpg" | "png" | "webp";
  label: string;
};

/**
 * Mendeteksi tipe gambar dari magic bytes, bukan dari nama ekstensi atau MIME
 * yang dikirim browser (yang bisa dipalsukan dengan rename file).
 */
export function detectImageBytes(bytes: Uint8Array): DetectedImage | null {
  if (bytes.length < 12) return null;

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { mime: "image/jpeg", ext: "jpg", label: "JPG" };
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  const png = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (png.every((value, index) => bytes[index] === value)) {
    return { mime: "image/png", ext: "png", label: "PNG" };
  }

  // WebP: "RIFF" .... "WEBP"
  const riff = [0x52, 0x49, 0x46, 0x46];
  const webp = [0x57, 0x45, 0x42, 0x50];
  if (
    riff.every((value, index) => bytes[index] === value) &&
    webp.every((value, index) => bytes[index + 8] === value)
  ) {
    return { mime: "image/webp", ext: "webp", label: "WebP" };
  }

  return null;
}

export async function sniffImageFile(file: File): Promise<DetectedImage | null> {
  const head = new Uint8Array(await file.slice(0, 16).arrayBuffer());
  return detectImageBytes(head);
}

export const INVALID_IMAGE_MESSAGE =
  "File bukan gambar yang valid. Hanya JPG, PNG, atau WebP asli yang diperbolehkan.";
