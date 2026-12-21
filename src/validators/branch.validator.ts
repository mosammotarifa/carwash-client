import { z } from "zod";

export const branchSchema = z.object({
  name: z.string().trim().min(2, "Branch name is required"),
  slug: z
    .string()
    .trim()
    .optional()
    .refine(
      (val) => !val || /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(val),
      "Slug must contain lowercase letters, numbers, and hyphens",
    ),
  description: z.string().trim().optional(),
  logo: z.string().trim().optional(),
  coverImage: z.string().trim().optional(),
  phone: z.string().trim().min(7, "Branch phone is required"),
  email: z.string().trim().email("Please enter a valid branch email"),
  address: z.string().trim().min(3, "Address is required"),
  city: z.string().trim().min(2, "City is required"),
  area: z.string().trim().min(2, "Area is required"),
  postalCode: z.string().trim().optional(),
  longitude: z.coerce
    .number({ invalid_type_error: "Longitude must be a number" })
    .min(-180, "Longitude must be between -180 and 180")
    .max(180, "Longitude must be between -180 and 180"),
  latitude: z.coerce
    .number({ invalid_type_error: "Latitude must be a number" })
    .min(-90, "Latitude must be between -90 and 90")
    .max(90, "Latitude must be between -90 and 90"),
  ownerName: z.string().trim().optional(),
  userId: z.string().trim().optional(),
});

export type BranchFormValues = z.infer<typeof branchSchema>;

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

export const branchServiceSchema = z.object({
  name: z.string().trim().min(2, "Service name is required"),
  slug: z
    .string()
    .trim()
    .optional()
    .refine(
      (val) => !val || /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(val),
      "Slug must contain lowercase letters, numbers, and hyphens",
    ),
  category: z.string().trim().min(1, "Category is required"),
  description: z.string().trim().min(5, "Description must be at least 5 characters"),
  image: z.string().trim().optional(),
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
  isAvailable: z.boolean(),
});

export type BranchServiceFormValues = z.infer<typeof branchServiceSchema>;

export const weeklyDaySchema = z
  .object({
    day: z.number().int().min(0).max(6),
    isOpen: z.boolean(),
    openTime: z.string().nullable(),
    closeTime: z.string().nullable(),
    slotDurationMinutes: z.coerce.number().int().min(5).max(240),
    maxConcurrentBookings: z.coerce.number().int().min(1).max(20),
  })
  .refine(
    (entry) => {
      if (!entry.isOpen) return true;
      return Boolean(
        entry.openTime &&
          entry.closeTime &&
          entry.openTime < entry.closeTime,
      );
    },
    {
      message: "Open time must be earlier than close time",
      path: ["closeTime"],
    },
  );

export const availabilitySchema = z.object({
  weeklySchedule: z.array(weeklyDaySchema).min(1).max(7),
  holidays: z.array(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)).optional(),
});

export type AvailabilityFormValues = z.infer<typeof availabilitySchema>;
