"use client";

import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck2,
  CheckCircle2,
  Clock,
  CreditCard,
  Plus,
  XCircle,
} from "lucide-react";
import { useCustomerDashboard } from "@/features/analytics/analytics.hooks";
import { useMyBookings } from "@/features/bookings/bookings.hooks";
import { formatCurrency, formatDate, formatTime } from "@/lib/utils";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { DashboardSkeleton } from "@/components/shared/loading-spinner";
import { ErrorState } from "@/components/shared/error-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function CustomerDashboardPage() {
  const {
    data: dashRes,
    isLoading: dashLoading,
    isError: dashError,
    refetch,
  } = useCustomerDashboard();
  const { data: bookingsRes } = useMyBookings({ page: 1, limit: 5 });

  if (dashLoading) return <DashboardSkeleton />;
  if (dashError || !dashRes?.data) {
    return <ErrorState onRetry={() => refetch()} />;
  }

  const stats = dashRes.data;
  const recentBookings = bookingsRes?.data ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Customer Dashboard"
        description="Track your upcoming washes, booking history, and verified payments."
        actions={
          <>
            <Link href="/customer/vehicles">
              <Button variant="outline">Manage Vehicles</Button>
            </Link>
            <Link href="/customer/bookings/new">
              <Button>
                <Plus className="h-4 w-4" />
                Book a Wash
              </Button>
            </Link>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          title="Total Bookings"
          value={stats.totalBookings}
          icon={CalendarCheck2}
        />
        <StatCard
          title="Upcoming"
          value={stats.upcomingBookings}
          icon={Clock}
          accentClass="bg-amber-50 text-amber-600"
        />
        <StatCard
          title="Completed"
          value={stats.completedBookings}
          icon={CheckCircle2}
          accentClass="bg-emerald-50 text-emerald-600"
        />
        <StatCard
          title="Cancelled"
          value={stats.cancelledBookings}
          icon={XCircle}
          accentClass="bg-rose-50 text-rose-600"
        />
        <StatCard
          title="Verified Spent"
          value={formatCurrency(stats.totalVerifiedSpent)}
          icon={CreditCard}
          accentClass="bg-slate-100 text-slate-800"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Bookings */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent Bookings</CardTitle>
            <Link
              href="/customer/bookings"
              className="inline-flex items-center gap-1 text-xs font-semibold text-sky-600 hover:text-sky-700"
            >
              View all
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>
          <CardContent>
            {recentBookings.length === 0 ? (
              <EmptyState
                title="No bookings yet"
                description="Schedule your first car wash at a nearby branch."
                action={
                  <Link href="/customer/bookings/new">
                    <Button size="sm">Book Now</Button>
                  </Link>
                }
              />
            ) : (
              <div className="divide-y divide-slate-100">
                {recentBookings.map((booking) => (
                  <Link
                    key={booking._id}
                    href={`/customer/bookings/${booking._id}`}
                    className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0 hover:bg-slate-50/80 rounded-lg px-2 -mx-2 transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {booking.serviceName}
                      </p>
                      <p className="truncate text-xs text-slate-500">
                        {booking.branchName} • {formatDate(booking.bookingDate)}{" "}
                        at {formatTime(booking.bookingTime)}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1">
                      <StatusBadge
                        status={booking.bookingStatus || booking.status}
                      />
                      <span className="text-xs font-semibold text-slate-700">
                        {formatCurrency(booking.price)}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Payment History Summary */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent Payments</CardTitle>
            <Link
              href="/customer/payments"
              className="inline-flex items-center gap-1 text-xs font-semibold text-sky-600 hover:text-sky-700"
            >
              View all
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>
          <CardContent>
            {stats.paymentHistory.length === 0 ? (
              <EmptyState
                icon={CreditCard}
                title="No payments recorded"
                description="Completed Stripe Checkout transactions will appear here."
              />
            ) : (
              <div className="divide-y divide-slate-100">
                {stats.paymentHistory.slice(0, 5).map((payment) => (
                  <div
                    key={payment._id}
                    className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900">
                        {formatCurrency(payment.amount, payment.currency)}
                      </p>
                      <p className="truncate text-xs text-slate-500">
                        {formatDate(payment.paidAt || payment.createdAt)} •
                        Booking #{payment.bookingId.slice(-6)}
                      </p>
                    </div>
                    <StatusBadge status={payment.status} />
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
