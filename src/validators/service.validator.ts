import { z } from "zod";

const parseNumericInput = (val: unknown): unknown => {
  if (val === "" || val === null || val === undefined) return undefined;
  if (typeof val === "number") return Number.isNaN(val) ? undefined : val;
  if (typeof val === "string") {
    const trimmed = val.trim();
    if (!trimmed) return undefined;
    const parsed = Number(trimmed);
    return Number.isNaN(parsed) ? val : parsed;
  }
  return val;
};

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
  price: z.preprocess(
    parseNumericInput,
    z
      .number({
        required_error: "Price is required",
        invalid_type_error: "Price must be a valid number",
      })
      .positive("Price must be greater than 0"),
  ),
  duration: z.preprocess(
    parseNumericInput,
    z
      .number({
        required_error: "Duration is required",
        invalid_type_error: "Duration must be a valid number",
      })
      .int("Duration must be a whole number")
      .min(1, "Duration must be at least 1 minute"),
  ),
  category: z.string().trim().min(1, "Category is required"),
  image: z.string().trim().optional(),
  isActive: z.boolean().default(true),
  branchIds: z.array(z.string()).default([]),
});

export type ServiceFormValues = z.infer<typeof serviceSchema>;
