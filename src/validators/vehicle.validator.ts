import { z } from "zod";

export const vehicleSchema = z.object({
  vehicleName: z.string().trim().min(1, "Vehicle name is required"),
  brand: z.string().trim().min(1, "Brand is required"),
  model: z.string().trim().min(1, "Model is required"),
  year: z.preprocess(
    (val) => (val === "" || val === undefined || val === null ? undefined : Number(val)),
    z
      .number({ invalid_type_error: "Year must be a number" })
      .int("Year must be a whole number")
      .min(1900, "Year must be 1900 or later")
      .max(2100, "Year must be 2100 or earlier")
      .optional(),
  ),
  color: z.string().trim().optional(),
  registrationNumber: z
    .string()
    .trim()
    .min(2, "Registration number is required"),
});

export type VehicleFormValues = z.infer<typeof vehicleSchema>;
