import { BookingStatus, PaymentStatus } from "@/constants";

export interface VehicleInfoSnapshot {
  vehicleName?: string;
  brand?: string;
  model?: string;
  year?: number;
  color?: string;
  registrationNumber: string;
}

export interface BookingStatusHistoryItem {
  status: BookingStatus;
  changedBy: string;
  role: string;
  note?: string;
  changedAt: string;
}

export interface Booking {
  _id: string;
  userId: string;
  branchId: string;
  branchName: string;
  serviceId: string;
  branchServiceId?: string;
  serviceName: string;
  price: number;
  duration?: number | null;
  vehicleId?: string | null;
  vehicleInfo: VehicleInfoSnapshot;
  customerName: string;
  phone: string;
  address: string;
  notes?: string;
  bookingDate: string;
  bookingTime: string;
  slotNumber?: number;
  bookingStatus: BookingStatus;
  status?: BookingStatus;
  paymentStatus: PaymentStatus;
  cancellationReason?: string;
  cancelledAt?: string;
  statusHistory?: BookingStatusHistoryItem[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateBookingPayload {
  branchId: string;
  serviceId: string;
  vehicleId?: string;
  vehicleInfo?: VehicleInfoSnapshot;
  customerName: string;
  phone: string;
  bookingDate: string;
  bookingTime: string;
  address: string;
  notes?: string;
}

export interface UpdateBookingPayload {
  customerName?: string;
  phone?: string;
  bookingDate?: string;
  bookingTime?: string;
  address?: string;
  notes?: string;
}

export interface BookingsQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  bookingStatus?: string;
  paymentStatus?: string;
  branchId?: string;
  startDate?: string;
  endDate?: string;
  sort?: "newest" | "oldest";
  sortBy?: "createdAt" | "price" | "customerName" | "serviceName" | "bookingDate";
}

export interface BookingStats {
  totalBookings: number;
  pendingBookings: number;
  confirmedBookings: number;
  inProgressBookings: number;
  completedBookings: number;
  cancelledBookings: number;
  totalRevenue: number;
  averageBookingValue: number;
}

export interface ServiceBookingStat {
  _id: string;
  totalBookings: number;
  totalRevenue: number;
}
