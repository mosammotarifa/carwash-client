"use client";

import {
  BarChart3,
  Building2,
  CalendarCheck2,
  DollarSign,
  TrendingUp,
} from "lucide-react";
import { useAdminDashboard } from "@/features/analytics/analytics.hooks";
import { useBookingStats } from "@/features/bookings/bookings.hooks";
import { usePaymentStats } from "@/features/payments/payments.hooks";
import { formatCurrency } from "@/lib/utils";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { DashboardSkeleton } from "@/components/shared/loading-spinner";
import { ErrorState } from "@/components/shared/error-state";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function AdminAnalyticsPage() {
  const { data: adminRes, isLoading, isError, refetch } = useAdminDashboard();
  const { data: bookingStatsRes } = useBookingStats();
  const { data: paymentStatsRes } = usePaymentStats();

  if (isLoading) return <DashboardSkeleton />;
  if (isError || !adminRes?.data) {
    return <ErrorState onRetry={() => refetch()} />;
  }

  const dash = adminRes.data;
  const bookingStats = bookingStatsRes?.data;
  const paymentStats = paymentStatsRes?.data;

  const maxMonthlyRevenue = Math.max(
    1,
    ...dash.monthlyRevenue.map((m) => m.revenue),
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Platform Analytics"
        description="Revenue trends, branch performance, booking conversion, and popular wash packages."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Verified Revenue"
          value={formatCurrency(dash.totalVerifiedRevenue)}
          icon={DollarSign}
          accentClass="bg-emerald-50 text-emerald-600"
        />
        <StatCard
          title="Avg. Payment Value"
          value={formatCurrency(paymentStats?.averagePaymentAmount ?? 0)}
          icon={TrendingUp}
        />
        <StatCard
          title="Avg. Completed Booking"
          value={formatCurrency(bookingStats?.averageBookingValue ?? 0)}
          icon={CalendarCheck2}
        />
        <StatCard
          title="Active Branch Ratio"
          value={`${dash.activeBranches} / ${dash.totalBranches}`}
          icon={Building2}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Monthly Revenue */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-sky-600" />
              Monthly Verified Revenue
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {dash.monthlyRevenue.length === 0 ? (
              <p className="text-sm text-slate-500">
                No monthly payment data recorded yet.
              </p>
            ) : (
              dash.monthlyRevenue.map((point) => {
                const widthPct = Math.round(
                  (point.revenue / maxMonthlyRevenue) * 100,
                );
                return (
                  <div key={point.month} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-800">
                        {point.month} ({point.paymentsCount} payments)
                      </span>
                      <span className="font-bold text-slate-900">
                        {formatCurrency(point.revenue)}
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-sky-600 transition-all"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>

        {/* Branch Performance */}
        <Card>
          <CardHeader>
            <CardTitle>Branch Revenue Ranking</CardTitle>
          </CardHeader>
          <CardContent>
            {dash.branchWiseRevenue.length === 0 ? (
              <p className="text-sm text-slate-500">No branch revenue yet.</p>
            ) : (
              <div className="space-y-3">
                {dash.branchWiseRevenue.map((br, idx) => (
                  <div
                    key={br.branchId}
                    className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-4 py-3 text-sm"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white">
                        {idx + 1}
                      </span>
                      <div>
                        <p className="font-semibold text-slate-900">
                          {br.branchName}
                        </p>
                        <p className="text-xs text-slate-500">
                          {br.paymentsCount} verified payments
                        </p>
                      </div>
                    </div>
                    <span className="font-bold text-emerald-700">
                      {formatCurrency(br.revenue)}
                    </span>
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
