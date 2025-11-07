import { z } from "zod";

const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2MB
const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

export const CategorySchema = z.object({
  id: z.string().optional(),
  name: z.string().min(3, "Name must be at least 3 characters"),
  description: z.string().optional(),
  // SLUG IS NOW OPTIONAL (will be generated on server)
  slug: z.string().optional(), 
  
  // ICONURL IS NOW A FILE
  iconUrl: z
    .any()
    .refine((file) => !file || file instanceof File, "Image is required.")
    .refine(
      (file) => !file || file.size <= MAX_FILE_SIZE,
      `Max file size is 2MB.`
    )
    .refine(
      (file) => !file || ACCEPTED_IMAGE_TYPES.includes(file.type),
      "Only .jpg, .png, and .webp formats are supported."
    )
    .optional()
});