import { z } from "zod";

export const BD_PHONE_REGEX = /^01[3-9]\d{8}$/;

export const createBookingSchema = z
  .object({
    branchId: z.string().trim().min(1, "Please select a branch"),
    serviceId: z.string().trim().min(1, "Please select a service"),
    vehicleId: z.string().trim().optional(),
    useInlineVehicle: z.boolean().optional(),
    inlineVehicleName: z.string().trim().optional(),
    inlineBrand: z.string().trim().optional(),
    inlineModel: z.string().trim().optional(),
    inlineColor: z.string().trim().optional(),
    inlineRegistrationNumber: z.string().trim().optional(),
    customerName: z.string().trim().min(2, "Customer name is required"),
    phone: z
      .string()
      .trim()
      .regex(
        BD_PHONE_REGEX,
        "Enter a valid Bangladesh phone number (e.g., 01712345678)",
      ),
    bookingDate: z
      .string()
      .trim()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Please select a valid booking date"),
    bookingTime: z
      .string()
      .trim()
      .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Please select an available time slot"),
    address: z.string().trim().min(3, "Address is required"),
    notes: z.string().trim().optional(),
  })
  .refine(
    (data) =>
      Boolean(data.vehicleId) ||
      Boolean(data.inlineRegistrationNumber && data.inlineRegistrationNumber.length > 0),
    {
      message: "Select a saved vehicle or enter a vehicle registration number",
      path: ["vehicleId"],
    },
  );

export type CreateBookingFormValues = z.infer<typeof createBookingSchema>;

export const cancelBookingSchema = z.object({
  reason: z.string().trim().max(500, "Reason is too long").optional(),
});

export type CancelBookingFormValues = z.infer<typeof cancelBookingSchema>;

export const updateBookingStatusSchema = z.object({
  bookingStatus: z.enum([
    "confirmed",
    "in_progress",
    "completed",
    "cancelled",
  ]),
  note: z.string().trim().max(500, "Note is too long").optional(),
});

export type UpdateBookingStatusFormValues = z.infer<
  typeof updateBookingStatusSchema
>;
