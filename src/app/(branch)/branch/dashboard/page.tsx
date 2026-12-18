"use client";

import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck2,
  CheckCircle2,
  Clock,
  DollarSign,
  Sparkles,
} from "lucide-react";
import { useBranchDashboard } from "@/features/analytics/analytics.hooks";
import { useAuth } from "@/providers/auth-provider";
import { formatCurrency, formatDate, formatTime } from "@/lib/utils";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { DashboardSkeleton } from "@/components/shared/loading-spinner";
import { ErrorState } from "@/components/shared/error-state";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function BranchDashboardPage() {
  const { user } = useAuth();
  const hasBranch = Boolean(user?.branchId);
  const { data, isLoading, isError, refetch } = useBranchDashboard(
    undefined,
    hasBranch,
  );

  if (!hasBranch) {
    return (
      <EmptyState
        title="Branch profile not set up yet"
        description="Create your branch profile to start configuring services, operating hours, and receiving bookings."
        action={
          <Link href="/branch/profile">
            <Button>Create Branch Profile</Button>
          </Link>
        }
      />
    );
  }

  if (isLoading) return <DashboardSkeleton />;
  if (isError || !data?.data) {
    return <ErrorState onRetry={() => refetch()} />;
  }

  const dash = data.data;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Branch Dashboard"
        description="Monitor today's appointments, active bays, popular services, and branch revenue."
        actions={
          <>
            <Link href="/branch/availability">
              <Button variant="outline">Configure Slots</Button>
            </Link>
            <Link href="/branch/bookings">
              <Button>Manage Bookings</Button>
            </Link>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          title="Total Bookings"
          value={dash.totalBranchBookings}
          icon={CalendarCheck2}
        />
        <StatCard
          title="Today's Bookings"
          value={dash.todaysBookings}
          icon={Clock}
          accentClass="bg-amber-50 text-amber-600"
        />
        <StatCard
          title="Pending / Active"
          value={dash.pendingBookings}
          icon={Sparkles}
          accentClass="bg-sky-50 text-sky-600"
        />
        <StatCard
          title="Completed"
          value={dash.completedBookings}
          icon={CheckCircle2}
          accentClass="bg-emerald-50 text-emerald-600"
        />
        <StatCard
          title="Verified Revenue"
          value={formatCurrency(dash.branchRevenue)}
          icon={DollarSign}
          accentClass="bg-slate-100 text-slate-800"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent Branch Bookings</CardTitle>
            <Link
              href="/branch/bookings"
              className="inline-flex items-center gap-1 text-xs font-semibold text-sky-600 hover:text-sky-700"
            >
              View all
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>
          <CardContent>
            {dash.recentBranchBookings.length === 0 ? (
              <EmptyState
                title="No bookings yet"
                description="Incoming customer reservations for your branch will show here."
              />
            ) : (
              <div className="divide-y divide-slate-100">
                {dash.recentBranchBookings.map((b) => (
                  <Link
                    key={b._id}
                    href={`/branch/bookings/${b._id}`}
                    className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0 hover:bg-slate-50 rounded-lg px-2 -mx-2 transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {b.customerName} — {b.serviceName}
                      </p>
                      <p className="text-xs text-slate-500">
                        {formatDate(b.bookingDate)} at {formatTime(b.bookingTime)}{" "}
                        • {b.vehicleInfo?.registrationNumber}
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

        <Card>
          <CardHeader>
            <CardTitle>Popular Services</CardTitle>
          </CardHeader>
          <CardContent>
            {dash.popularBranchServices.length === 0 ? (
              <p className="text-sm text-slate-500">No service data yet.</p>
            ) : (
              <div className="space-y-3">
                {dash.popularBranchServices.map((svc) => (
                  <div
                    key={svc.serviceName}
                    className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5 text-sm"
                  >
                    <span className="font-medium text-slate-800">
                      {svc.serviceName}
                    </span>
                    <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-sky-700 shadow-xs">
                      {svc.totalBookings} bookings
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
