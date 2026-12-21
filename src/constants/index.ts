function normalizeApiBaseUrl(raw?: string): string {
  const value = (raw || "").trim().replace(/\/+$/, "");
  if (!value) {
    return "http://localhost:5000/api/v1";
  }

  try {
    const parsed = new URL(value);
    if (parsed.pathname === "" || parsed.pathname === "/") {
      return `${value}/api/v1`;
    }
  } catch {
    // Allow relative paths (e.g. "/api/v1") if configured
  }

  return value;
}

export const API_BASE_URL = normalizeApiBaseUrl(
  process.env.NEXT_PUBLIC_API_URL,
);

export const AUTH_TOKEN_KEY = "carwash_auth_token";
export const AUTH_COOKIE_NAME = "carwash_token";

export const ROLES = {
  CUSTOMER: "customer",
  BRANCH: "branch",
  ADMIN: "admin",
} as const;

export type UserRole = (typeof ROLES)[keyof typeof ROLES];

export const ROLE_DASHBOARD_PATHS: Record<UserRole, string> = {
  customer: "/customer/dashboard",
  branch: "/branch/dashboard",
  admin: "/admin/dashboard",
};

export const BOOKING_STATUSES = {
  PENDING_PAYMENT: "pending_payment",
  CONFIRMED: "confirmed",
  IN_PROGRESS: "in_progress",
  COMPLETED: "completed",
  CANCELLED: "cancelled",
} as const;

export type BookingStatus =
  | (typeof BOOKING_STATUSES)[keyof typeof BOOKING_STATUSES]
  | "pending";

export const ALLOWED_STATUS_TRANSITIONS: Record<string, BookingStatus[]> = {
  pending: [BOOKING_STATUSES.CONFIRMED, BOOKING_STATUSES.CANCELLED],
  pending_payment: [BOOKING_STATUSES.CONFIRMED, BOOKING_STATUSES.CANCELLED],
  confirmed: [
    BOOKING_STATUSES.IN_PROGRESS,
    BOOKING_STATUSES.COMPLETED,
    BOOKING_STATUSES.CANCELLED,
  ],
  in_progress: [BOOKING_STATUSES.COMPLETED, BOOKING_STATUSES.CANCELLED],
  completed: [],
  cancelled: [],
};

export const PAYMENT_STATUSES = {
  PENDING: "pending",
  PAID: "paid",
  FAILED: "failed",
  REFUNDED: "refunded",
} as const;

export type PaymentStatus =
  (typeof PAYMENT_STATUSES)[keyof typeof PAYMENT_STATUSES];

export const DAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;

export const SHORT_DAY_NAMES = [
  "Sun",
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat",
] as const;

export const SERVICE_CATEGORIES = [
  "Exterior",
  "Interior",
  "Premium",
  "Special",
  "Detailing",
  "General",
] as const;

export const SERVICE_IMAGE_PRESETS = [
  { label: "Basic Car Wash", url: "/services/basic-wash.jpg" },
  { label: "Premium Car Wash", url: "/services/premium-wash.jpg" },
  { label: "Interior Cleaning", url: "/services/interior-cleaning.jpg" },
  { label: "Engine Bay Cleaning", url: "/services/engine-cleaning.jpg" },
  { label: "Ceramic Detailing", url: "/services/ceramic-detailing.jpg" },
] as const;
