import { z } from "zod";

export const serviceSchema = z.object({
  name: z.string().trim().min(2, "Service name is required"),
  slug: z
    .string()
    .trim()
    .optional()
    .refine(
      (val) => !val || /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(val),
      "Slug must contain lowercase letters, numbers, and hyphens",
    ),
  description: z.string().trim().min(5, "Service description is required"),
  price: z.coerce
    .number({ invalid_type_error: "Price must be a number" })
    .positive("Price must be greater than 0"),
  duration: z.coerce
    .number({ invalid_type_error: "Duration must be a number" })
    .int("Duration must be a whole number")
    .min(1, "Duration must be at least 1 minute"),
  category: z.string().trim().min(1, "Category is required"),
  image: z.string().trim().optional(),
  isActive: z.boolean().default(true),
  branchIds: z.array(z.string()).default([]),
});

export type ServiceFormValues = z.infer<typeof serviceSchema>;
