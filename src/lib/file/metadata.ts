// Reads the pixel size of an image locally. Nothing is sent anywhere.
export interface ImageSize {
  width: number;
  height: number;
}

export async function readImageDimensions(
  file: File,
  previewUrl: string | null,
): Promise<ImageSize> {
  // Preferred way: createImageBitmap applies the EXIF rotation for us,
  // so a photo taken in portrait mode reports its real width and height.
  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(file);
      const size = { width: bitmap.width, height: bitmap.height };
      bitmap.close(); // free the decoded pixels right away
      return size;
    } catch {
      // fall through to the <img> fallback below
    }
  }

  if (!previewUrl) throw new Error("No preview available to read the image.");

  return new Promise<ImageSize>((resolve, reject) => {
    const image = new Image();
    image.onload = () =>
      resolve({ width: image.naturalWidth, height: image.naturalHeight });
    image.onerror = () => reject(new Error("The image could not be decoded."));
    image.src = previewUrl;
  });
}
