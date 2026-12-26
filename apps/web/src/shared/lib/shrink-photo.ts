const MAX_SIDE = 1600;
const QUALITY = 0.82;

/** The browser could not read the file as an image. */
export class UnreadablePhotoError extends Error {}

/** Size that fits in a square of `maxSide`, never larger than the original. */
export function fitWithin(width: number, height: number, maxSide: number) {
  const scale = Math.min(1, maxSide / Math.max(width, height));
  return { width: Math.round(width * scale), height: Math.round(height * scale) };
}

/**
 * Redraws a photo at the size a cover needs. A phone picture goes from several
 * megabytes to a few hundred kilobytes, and loses the metadata it came with,
 * which includes where it was taken.
 */
export async function shrinkPhoto(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file).catch(() => {
    throw new UnreadablePhotoError();
  });
  const { width, height } = fitWithin(bitmap.width, bitmap.height, MAX_SIDE);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new UnreadablePhotoError())),
      "image/jpeg",
      QUALITY,
    );
  });
}
