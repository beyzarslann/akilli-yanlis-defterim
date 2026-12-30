// Turns the photo the user picked (JPEG, PNG, HEIC, ...) into a small JPEG.
// Browser only: uses createImageBitmap and canvas.
//
// Drawing on a canvas also drops EXIF data, so the GPS location that phones
// store in photos never leaves the device.

/** Longest side of the output in pixels. */
export const MAX_SIDE = 1600;

/** Upper limit for the output. The Storage bucket itself allows 5 MB. */
export const MAX_BYTES = 2 * 1024 * 1024;

/** Tried in order until the file fits into MAX_BYTES. */
const JPEG_QUALITIES = [0.85, 0.7, 0.55];

export type PreparedImage = { blob: Blob; width: number; height: number };

export type ImageErrorCode =
  | "unsupported" // not an image, or a broken one
  | "heic_failed" // HEIC converter could not be loaded or could not read it
  | "encode_failed"; // no usable JPEG could be produced

export class ImagePrepareError extends Error {
  readonly code: ImageErrorCode;

  constructor(code: ImageErrorCode, cause?: unknown) {
    super(`Image could not be prepared: ${code}`, { cause });
    this.name = "ImagePrepareError";
    this.code = code;
  }
}

export async function prepareImage(file: Blob): Promise<PreparedImage> {
  const bitmap = await decode(file);
  try {
    const size = fitWithin(bitmap.width, bitmap.height, MAX_SIDE);
    return { blob: await encodeJpeg(bitmap, size), ...size };
  } finally {
    bitmap.close(); // decoded photos take tens of MB, free them right away
  }
}

/** Scales down to fit into maxSide, keeps the ratio, never scales up. */
export function fitWithin(width: number, height: number, maxSide: number) {
  const scale = Math.min(1, maxSide / Math.max(width, height));
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

const HEIC_BRANDS = ["heic", "heix", "heim", "heis", "hevc", "hevx", "mif1", "msf1"];

/** Checks the file header: bytes 4-8 are "ftyp", bytes 8-12 are the brand. */
export async function looksLikeHeic(file: Blob): Promise<boolean> {
  const header = new TextDecoder("latin1").decode(
    await file.slice(4, 12).arrayBuffer(),
  );
  return header.startsWith("ftyp") && HEIC_BRANDS.includes(header.slice(4));
}

async function decode(file: Blob): Promise<ImageBitmap> {
  try {
    // Also applies EXIF rotation. Safari can open HEIC here by itself.
    return await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch (error) {
    if (!(await looksLikeHeic(file))) {
      throw new ImagePrepareError("unsupported", error);
    }
  }

  try {
    // About 3 MB, so it is loaded only when really needed. The "csp" build
    // is the same converter without eval.
    const { heicTo } = await import("heic-to/csp");
    return await heicTo({ blob: file, type: "bitmap" });
  } catch (error) {
    throw new ImagePrepareError("heic_failed", error);
  }
}

async function encodeJpeg(
  bitmap: ImageBitmap,
  { width, height }: { width: number; height: number },
): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext("2d");
  if (!context) throw new ImagePrepareError("encode_failed");

  // JPEG has no transparency; without this, transparent PNGs turn black.
  context.fillStyle = "#fff";
  context.fillRect(0, 0, width, height);
  context.imageSmoothingQuality = "high";
  context.drawImage(bitmap, 0, 0, width, height);

  for (const quality of JPEG_QUALITIES) {
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", quality),
    );
    if (blob && blob.size <= MAX_BYTES) return blob;
  }
  throw new ImagePrepareError("encode_failed");
}
