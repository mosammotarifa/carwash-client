import { Booking } from "./booking";
import { Payment } from "./payment";

export interface PopularServiceSummary {
  serviceName: string;
  totalBookings: number;
}

export interface MonthlyRevenuePoint {
  month: string;
  revenue: number;
  paymentsCount: number;
}

export interface BranchRevenuePoint {
  branchId: string;
  branchName: string;
  revenue: number;
  paymentsCount: number;
}

export interface CustomerDashboardData {
  totalBookings: number;
  upcomingBookings: number;
  completedBookings: number;
  cancelledBookings: number;
  totalVerifiedSpent: number;
  paymentHistory: Payment[];
}

export interface BranchDashboardData {
  branchId: string;
  totalBranchBookings: number;
  todaysBookings: number;
  pendingBookings: number;
  completedBookings: number;
  branchRevenue: number;
  popularBranchServices: PopularServiceSummary[];
  recentBranchBookings: Booking[];
}

export interface AdminDashboardData {
  totalCustomers: number;
  totalBranches: number;
  activeBranches: number;
  totalBookings: number;
  todaysBookings: number;
  completedBookings: number;
  cancelledBookings: number;
  totalVerifiedRevenue: number;
  monthlyRevenue: MonthlyRevenuePoint[];
  branchWiseRevenue: BranchRevenuePoint[];
  popularServices: PopularServiceSummary[];
  recentBookings: Booking[];
}
