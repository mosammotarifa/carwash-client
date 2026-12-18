"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Building2, Save } from "lucide-react";
import { useAuth } from "@/providers/auth-provider";
import { useBranch, useUpdateBranch } from "@/features/branches/branches.hooks";
import { branchSchema, type BranchFormValues } from "@/validators";
import { getApiErrorMessage } from "@/lib/utils";
import { PageHeader } from "@/components/dashboard/page-header";
import { FormField } from "@/components/forms/form-field";
import { LoadingSpinner } from "@/components/shared/loading-spinner";
import { ErrorState } from "@/components/shared/error-state";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export default function BranchProfilePage() {
  const { user } = useAuth();
  const branchId = user?.branchId || "";
  const { data, isLoading, isError, refetch } = useBranch(branchId);
  const updateBranch = useUpdateBranch(branchId);

  const form = useForm<BranchFormValues>({
    resolver: zodResolver(branchSchema),
    defaultValues: {
      name: "",
      description: "",
      logo: "",
      coverImage: "",
      phone: "",
      email: "",
      address: "",
      city: "",
      area: "",
      postalCode: "",
      longitude: 90.4125,
      latitude: 23.8103,
      ownerName: "",
    },
  });

  useEffect(() => {
    const b = data?.data;
    if (b) {
      form.reset({
        name: b.name,
        description: b.description || "",
        logo: b.logo || "",
        coverImage: b.coverImage || "",
        phone: b.phone,
        email: b.email,
        address: b.address,
        city: b.city,
        area: b.area,
        postalCode: b.postalCode || "",
        longitude: b.location?.coordinates?.[0] ?? 90.4125,
        latitude: b.location?.coordinates?.[1] ?? 23.8103,
        ownerName: b.ownerName || "",
      });
    }
  }, [data, form]);

  if (!branchId) {
    return (
      <EmptyState
        icon={Building2}
        title="No branch linked"
        description="Contact an admin to link your account to a car wash branch."
      />
    );
  }

  if (isLoading) return <LoadingSpinner label="Loading branch profile..." />;
  if (isError || !data?.data) {
    return <ErrorState onRetry={() => refetch()} />;
  }

  const onSubmit = async (values: BranchFormValues) => {
    try {
      await updateBranch.mutateAsync({
        name: values.name,
        description: values.description || "",
        logo: values.logo || "",
        coverImage: values.coverImage || "",
        phone: values.phone,
        email: values.email,
        address: values.address,
        city: values.city,
        area: values.area,
        postalCode: values.postalCode || "",
        ownerName: values.ownerName || "",
        location: {
          coordinates: [values.longitude, values.latitude],
        },
      });
      toast.success("Branch profile updated");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to update branch profile"));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Branch Profile"
        description="Update public branch details, branding imagery, contact info, and geo coordinates."
      />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5 text-sky-600" />
            Branch Information
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                label="Branch Name"
                error={form.formState.errors.name?.message}
                required
              >
                <Input {...form.register("name")} />
              </FormField>
              <FormField
                label="Owner / Manager Name"
                error={form.formState.errors.ownerName?.message}
              >
                <Input {...form.register("ownerName")} />
              </FormField>
              <FormField
                label="Phone"
                error={form.formState.errors.phone?.message}
                required
              >
                <Input {...form.register("phone")} />
              </FormField>
              <FormField
                label="Email"
                error={form.formState.errors.email?.message}
                required
              >
                <Input type="email" {...form.register("email")} />
              </FormField>
              <FormField
                label="Logo URL"
                error={form.formState.errors.logo?.message}
              >
                <Input placeholder="https://..." {...form.register("logo")} />
              </FormField>
              <FormField
                label="Cover Image URL"
                error={form.formState.errors.coverImage?.message}
              >
                <Input
                  placeholder="https://..."
                  {...form.register("coverImage")}
                />
              </FormField>
              <FormField
                label="Street Address"
                className="sm:col-span-2"
                error={form.formState.errors.address?.message}
                required
              >
                <Input {...form.register("address")} />
              </FormField>
              <FormField
                label="City"
                error={form.formState.errors.city?.message}
                required
              >
                <Input {...form.register("city")} />
              </FormField>
              <FormField
                label="Area"
                error={form.formState.errors.area?.message}
                required
              >
                <Input {...form.register("area")} />
              </FormField>
              <FormField
                label="Postal Code"
                error={form.formState.errors.postalCode?.message}
              >
                <Input {...form.register("postalCode")} />
              </FormField>
              <div className="grid grid-cols-2 gap-3">
                <FormField
                  label="Longitude"
                  error={form.formState.errors.longitude?.message}
                  required
                >
                  <Input
                    type="number"
                    step="any"
                    {...form.register("longitude")}
                  />
                </FormField>
                <FormField
                  label="Latitude"
                  error={form.formState.errors.latitude?.message}
                  required
                >
                  <Input
                    type="number"
                    step="any"
                    {...form.register("latitude")}
                  />
                </FormField>
              </div>
              <FormField
                label="Description"
                className="sm:col-span-2"
                error={form.formState.errors.description?.message}
              >
                <Textarea {...form.register("description")} />
              </FormField>
            </div>

            <Button type="submit" isLoading={updateBranch.isPending}>
              <Save className="h-4 w-4" />
              Save Branch Profile
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
