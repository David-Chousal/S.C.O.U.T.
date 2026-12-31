// A phone photo is 3 to 12 MB; the console keeps at most 1 MB. Redrawing it as a smaller JPEG also
// drops what the camera wrote into the file, such as where it was taken.

const MAX_BYTES = 1_000_000;
/** Longest side in pixels and JPEG quality, tried in turn until the photo fits. */
const TRIES: readonly [number, number][] = [[1600, 0.85], [1600, 0.7], [1200, 0.7], [900, 0.6]];

export async function shrinkPhoto(file: Blob): Promise<Blob> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" }).catch(() => {
    throw new Error("This browser can't open that photo. Use a JPEG or PNG.");
  });
  try {
    for (const [side, quality] of TRIES) {
      const scale = Math.min(1, side / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", quality));
      if (blob && blob.size <= MAX_BYTES) return blob;
    }
  } finally {
    bitmap.close();
  }
  throw new Error("That photo is too large even when made smaller.");
}
