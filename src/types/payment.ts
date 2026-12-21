import { PaymentStatus } from "@/constants";

export interface Payment {
  _id: string;
  bookingId: string;
  userId: string;
  branchId: string | null;
  amount: number;
  currency: string;
  paymentMethod: string;
  transactionId: string | null;
  checkoutSessionId: string | null;
  status: PaymentStatus;
  failureReason?: string;
  refundId?: string;
  refundAmount?: number;
  refundReason?: string;
  refundedBy?: string;
  refundedAt?: string;
  paidAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCheckoutPayload {
  bookingId: string;
  currency?: string;
  successUrl?: string;
  cancelUrl?: string;
}

export interface CreateCheckoutResponseData {
  paymentId: string;
  checkoutSessionId: string;
  checkoutUrl: string;
  amount: number;
  currency: string;
}

export interface PaymentsQueryParams {
  page?: number;
  limit?: number;
  status?: PaymentStatus;
  bookingId?: string;
  branchId?: string;
  userId?: string;
  startDate?: string;
  endDate?: string;
}

export interface PaymentStats {
  totalPayments: number;
  paidPayments: number;
  pendingPayments: number;
  failedPayments: number;
  refundedPayments: number;
  totalVerifiedRevenue: number;
  totalRefundedAmount: number;
  netRevenue: number;
  averagePaymentAmount: number;
}

export interface RefundPayload {
  amount?: number;
  reason?: string;
}
