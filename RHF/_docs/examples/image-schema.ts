import { z } from "zod";

export const IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp"];
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const imageSchema = z.file({ error: "Choose an image file." })
  .min(1, "The image is empty.")
  .max(MAX_IMAGE_BYTES, "Each image must be 5 MB or smaller.")
  .mime(IMAGE_TYPES, "Use PNG, JPEG, or WebP images.");

export function createUploadSchema({ multiple = true, maxFiles = 5 }: { multiple?: boolean; maxFiles?: number } = {}) {
  if (!Number.isInteger(maxFiles) || maxFiles < 1) throw new Error("maxFiles must be a positive integer.");
  const limit = multiple ? maxFiles : 1;
  return z.object({ images: z.array(imageSchema)
    .min(1, "Choose at least one image.")
    .max(limit, `Choose no more than ${limit} images.`) });
}
export type UploadValues = z.input<ReturnType<typeof createUploadSchema>>;
