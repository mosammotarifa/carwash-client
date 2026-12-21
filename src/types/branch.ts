export interface GeoPoint {
  type: "Point";
  coordinates: [number, number]; // [longitude, latitude]
}

export interface WeeklyScheduleEntry {
  day: number; // 0 (Sunday) - 6 (Saturday)
  isOpen: boolean;
  openTime: string | null; // "HH:mm"
  closeTime: string | null; // "HH:mm"
  slotDurationMinutes?: number;
  maxConcurrentBookings?: number;
}

export interface Branch {
  _id: string;
  name: string;
  slug: string;
  description: string;
  logo: string;
  coverImage: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  area: string;
  postalCode?: string;
  location: GeoPoint;
  openingHours: WeeklyScheduleEntry[];
  ownerName?: string;
  userId?: string;
  isActive: boolean;
  averageRating?: number;
  totalReviews?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface NearbyBranch extends Branch {
  distanceMeters: number;
}

export interface BranchService {
  _id: string;
  branchId: string;
  serviceId: string;
  name: string;
  slug?: string;
  description: string;
  category: string | null;
  image: string | null;
  price: number;
  basePrice: number;
  duration: number | null;
  isAvailable: boolean;
  updatedAt?: string;
}

export interface UpsertBranchServicePayload {
  serviceId?: string;
  name?: string;
  slug?: string;
  description?: string;
  category?: string;
  image?: string;
  price?: number;
  duration?: number;
  isAvailable?: boolean;
}

export interface UpdateBranchServicePayload {
  name?: string;
  slug?: string;
  description?: string;
  category?: string;
  image?: string;
  price?: number;
  duration?: number;
  isAvailable?: boolean;
}

export interface AvailabilitySlot {
  time: string;
  bookedCount: number;
  maxConcurrentBookings: number;
  available: boolean;
}

export interface DayAvailabilityResponse {
  date: string;
  isOpen: boolean;
  reason?: string;
  openTime?: string;
  closeTime?: string;
  slotDurationMinutes?: number;
  maxConcurrentBookings?: number;
  slots: AvailabilitySlot[];
}

export interface BranchAvailabilityConfig {
  _id?: string;
  branchId: string;
  weeklySchedule: WeeklyScheduleEntry[];
  holidays: string[];
  createdAt?: string;
  updatedAt?: string;
}

export interface AvailableDateSummary {
  date: string;
  availableSlotsCount: number;
  openTime: string;
  closeTime: string;
}

export interface BranchesQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  city?: string;
  area?: string;
  isActive?: "true" | "false";
  includeInactive?: "true" | "false";
}

export interface NearbyBranchesQueryParams {
  lng: number;
  lat: number;
  maxDistance?: number;
  limit?: number;
}

export interface CreateBranchPayload {
  name: string;
  slug?: string;
  description?: string;
  logo?: string;
  coverImage?: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  area: string;
  postalCode?: string;
  location: {
    coordinates: [number, number];
  };
  openingHours?: WeeklyScheduleEntry[];
  ownerName?: string;
  userId?: string;
}

export type UpdateBranchPayload = Partial<CreateBranchPayload>;
