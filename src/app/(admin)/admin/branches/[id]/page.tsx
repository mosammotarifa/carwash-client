"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { ArrowLeft, Save } from "lucide-react";
import {
  useBranch,
  useBranchServices,
  useUpdateBranch,
} from "@/features/branches/branches.hooks";
import { useBranchDashboard } from "@/features/analytics/analytics.hooks";
import { branchSchema, type BranchFormValues } from "@/validators";
import { formatCurrency, getApiErrorMessage } from "@/lib/utils";
import { PageHeader } from "@/components/dashboard/page-header";
import { FormField } from "@/components/forms/form-field";
import { LoadingSpinner } from "@/components/shared/loading-spinner";
import { ErrorState } from "@/components/shared/error-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export default function AdminBranchDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { data: branchRes, isLoading, isError, refetch } = useBranch(id);
  const { data: servicesRes } = useBranchServices(id, true);
  const { data: dashRes } = useBranchDashboard(id, Boolean(id));
  const updateBranch = useUpdateBranch(id);

  const form = useForm<BranchFormValues>({
    resolver: zodResolver(branchSchema),
  });

  useEffect(() => {
    const b = branchRes?.data;
    if (b) {
      form.reset({
        name: b.name,
        slug: b.slug,
        description: b.description || "",
        phone: b.phone,
        email: b.email,
        address: b.address,
        city: b.city,
        area: b.area,
        postalCode: b.postalCode || "",
        longitude: b.location?.coordinates?.[0] ?? 90.4125,
        latitude: b.location?.coordinates?.[1] ?? 23.8103,
        ownerName: b.ownerName || "",
        userId: b.userId || "",
      });
    }
  }, [branchRes, form]);

  if (isLoading) return <LoadingSpinner label="Loading branch..." />;
  if (isError || !branchRes?.data) {
    return <ErrorState title="Branch not found" onRetry={() => refetch()} />;
  }

  const branch = branchRes.data;
  const branchServices = servicesRes?.data ?? [];
  const dash = dashRes?.data;

  const onSubmit = async (values: BranchFormValues) => {
    try {
      await updateBranch.mutateAsync({
        name: values.name,
        slug: values.slug || undefined,
        description: values.description || "",
        phone: values.phone,
        email: values.email,
        address: values.address,
        city: values.city,
        area: values.area,
        postalCode: values.postalCode || "",
        ownerName: values.ownerName || "",
        ...(values.userId && { userId: values.userId }),
        location: { coordinates: [values.longitude, values.latitude] },
      });
      toast.success("Branch details saved");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to update branch"));
    }
  };

  return (
    <div className="space-y-6">
      <Link
        href="/admin/branches"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Branches
      </Link>

      <PageHeader
        title={branch.name}
        description={`${branch.address}, ${branch.area}, ${branch.city}`}
        actions={
          <StatusBadge
            status={branch.isActive !== false ? "active" : "inactive"}
          />
        }
      />

      {dash && (
        <div className="grid gap-4 sm:grid-cols-4">
          <Card>
            <CardContent className="p-4">
              <p className="text-xs text-slate-500">Branch Bookings</p>
              <p className="mt-1 text-xl font-bold">{dash.totalBranchBookings}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-xs text-slate-500">Today</p>
              <p className="mt-1 text-xl font-bold">{dash.todaysBookings}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-xs text-slate-500">Completed</p>
              <p className="mt-1 text-xl font-bold">{dash.completedBookings}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-xs text-slate-500">Verified Revenue</p>
              <p className="mt-1 text-xl font-bold">
                {formatCurrency(dash.branchRevenue)}
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Edit Branch Details</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <FormField label="Branch Name" required>
                  <Input {...form.register("name")} />
                </FormField>
                <FormField label="Slug">
                  <Input {...form.register("slug")} />
                </FormField>
                <FormField label="Phone" required>
                  <Input {...form.register("phone")} />
                </FormField>
                <FormField label="Email" required>
                  <Input type="email" {...form.register("email")} />
                </FormField>
                <FormField label="Address" className="sm:col-span-2" required>
                  <Input {...form.register("address")} />
                </FormField>
                <FormField label="City" required>
                  <Input {...form.register("city")} />
                </FormField>
                <FormField label="Area" required>
                  <Input {...form.register("area")} />
                </FormField>
                <FormField label="Linked Branch User ID">
                  <Input
                    placeholder="Mongo User ID (optional)"
                    {...form.register("userId")}
                  />
                </FormField>
                <FormField label="Owner Name">
                  <Input {...form.register("ownerName")} />
                </FormField>
                <FormField label="Description" className="sm:col-span-2">
                  <Textarea {...form.register("description")} />
                </FormField>
              </div>
              <Button type="submit" isLoading={updateBranch.isPending}>
                <Save className="h-4 w-4" />
                Save Branch
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="h-fit">
          <CardHeader>
            <CardTitle className="text-base">Branch Service Availability</CardTitle>
          </CardHeader>
          <CardContent>
            {branchServices.length === 0 ? (
              <p className="text-sm text-slate-500">
                No services configured by this branch yet.
              </p>
            ) : (
              <ul className="space-y-2.5 text-sm">
                {branchServices.map((s) => (
                  <li
                    key={s._id}
                    className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2"
                  >
                    <div>
                      <p className="font-medium text-slate-900">{s.name}</p>
                      <p className="text-xs text-slate-500">
                        {formatCurrency(s.price)}
                      </p>
                    </div>
                    <StatusBadge
                      status={s.isAvailable ? "active" : "inactive"}
                    />
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
