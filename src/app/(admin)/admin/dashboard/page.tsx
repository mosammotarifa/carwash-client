"use client";

import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CalendarCheck2,
  CheckCircle2,
  Clock,
  DollarSign,
  Users,
  XCircle,
} from "lucide-react";
import { useAdminDashboard } from "@/features/analytics/analytics.hooks";
import { formatCurrency, formatDate, formatTime } from "@/lib/utils";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { DashboardSkeleton } from "@/components/shared/loading-spinner";
import { ErrorState } from "@/components/shared/error-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function AdminDashboardPage() {
  const { data, isLoading, isError, refetch } = useAdminDashboard();

  if (isLoading) return <DashboardSkeleton />;
  if (isError || !data?.data) {
    return <ErrorState onRetry={() => refetch()} />;
  }

  const dash = data.data;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Admin Dashboard"
        description="Platform-wide visibility across customers, branches, bookings, and verified Stripe revenue."
        actions={
          <>
            <Link href="/admin/branches">
              <Button variant="outline">Manage Branches</Button>
            </Link>
            <Link href="/admin/analytics">
              <Button>Full Analytics</Button>
            </Link>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Verified Revenue"
          value={formatCurrency(dash.totalVerifiedRevenue)}
          icon={DollarSign}
          accentClass="bg-emerald-50 text-emerald-600"
        />
        <StatCard
          title="Total Customers"
          value={dash.totalCustomers}
          icon={Users}
        />
        <StatCard
          title="Active Branches"
          value={`${dash.activeBranches} / ${dash.totalBranches}`}
          icon={Building2}
          accentClass="bg-sky-50 text-sky-600"
        />
        <StatCard
          title="Total Bookings"
          value={dash.totalBookings}
          subtitle={`${dash.todaysBookings} scheduled today`}
          icon={CalendarCheck2}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          title="Today's Bookings"
          value={dash.todaysBookings}
          icon={Clock}
          accentClass="bg-amber-50 text-amber-600"
        />
        <StatCard
          title="Completed Bookings"
          value={dash.completedBookings}
          icon={CheckCircle2}
          accentClass="bg-emerald-50 text-emerald-600"
        />
        <StatCard
          title="Cancelled Bookings"
          value={dash.cancelledBookings}
          icon={XCircle}
          accentClass="bg-rose-50 text-rose-600"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent Platform Bookings</CardTitle>
            <Link
              href="/admin/bookings"
              className="inline-flex items-center gap-1 text-xs font-semibold text-sky-600 hover:text-sky-700"
            >
              View all
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>
          <CardContent>
            {dash.recentBookings.length === 0 ? (
              <p className="text-sm text-slate-500">No bookings recorded yet.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {dash.recentBookings.map((b) => (
                  <Link
                    key={b._id}
                    href={`/admin/bookings/${b._id}`}
                    className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0 hover:bg-slate-50 rounded-lg px-2 -mx-2 transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {b.serviceName} — {b.customerName}
                      </p>
                      <p className="truncate text-xs text-slate-500">
                        {b.branchName} • {formatDate(b.bookingDate)} at{" "}
                        {formatTime(b.bookingTime)}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1">
                      <StatusBadge status={b.bookingStatus || b.status} />
                      <span className="text-xs font-semibold text-slate-700">
                        {formatCurrency(b.price)}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Branch-Wise Revenue</CardTitle>
            </CardHeader>
            <CardContent>
              {dash.branchWiseRevenue.length === 0 ? (
                <p className="text-sm text-slate-500">No branch revenue yet.</p>
              ) : (
                <div className="space-y-2.5">
                  {dash.branchWiseRevenue.map((br) => (
                    <div
                      key={br.branchId}
                      className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5 text-sm"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-medium text-slate-800">
                          {br.branchName}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {br.paymentsCount} payments
                        </p>
                      </div>
                      <span className="font-semibold text-slate-900">
                        {formatCurrency(br.revenue)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Popular Services</CardTitle>
            </CardHeader>
            <CardContent>
              {dash.popularServices.length === 0 ? (
                <p className="text-sm text-slate-500">No service data yet.</p>
              ) : (
                <div className="space-y-2">
                  {dash.popularServices.map((svc) => (
                    <div
                      key={svc.serviceName}
                      className="flex items-center justify-between text-sm"
                    >
                      <span className="text-slate-700">{svc.serviceName}</span>
                      <span className="font-semibold text-sky-700">
                        {svc.totalBookings}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
