"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { AlertTriangle, Building2, LocateFixed, Plus, Save } from "lucide-react";
import { useAuth } from "@/providers/auth-provider";
import {
  useBranch,
  useCreateBranch,
  useUpdateBranch,
} from "@/features/branches/branches.hooks";
import { branchSchema, type BranchFormValues } from "@/validators";
import { getApiErrorMessage } from "@/lib/utils";
import { PageHeader } from "@/components/dashboard/page-header";
import { FormField } from "@/components/forms/form-field";
import { LoadingSpinner } from "@/components/shared/loading-spinner";
import { ErrorState } from "@/components/shared/error-state";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export default function BranchProfilePage() {
  const { user, refreshProfile } = useAuth();
  const branchId = user?.branchId || "";
  const isCreateMode = !branchId;

  const { data, isLoading, isError, refetch } = useBranch(branchId);
  const createBranch = useCreateBranch();
  const updateBranch = useUpdateBranch(branchId);
  const [locating, setLocating] = useState(false);
  const [permissionNote, setPermissionNote] = useState<string | null>(null);

  const form = useForm<BranchFormValues>({
    resolver: zodResolver(branchSchema),
    defaultValues: {
      name: "",
      slug: "",
      description: "",
      logo: "",
      coverImage: "",
      phone: user?.phone || "",
      email: user?.email || "",
      address: "",
      city: "",
      area: "",
      postalCode: "",
      longitude: 90.4125,
      latitude: 23.8103,
      ownerName: user?.name || "",
    },
  });

  useEffect(() => {
    const b = data?.data;
    if (b) {
      form.reset({
        name: b.name,
        slug: b.slug || "",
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
    } else if (isCreateMode && user) {
      form.reset({
        name: "",
        slug: "",
        description: "",
        logo: "",
        coverImage: "",
        phone: user.phone || "",
        email: user.email || "",
        address: "",
        city: "",
        area: "",
        postalCode: "",
        longitude: 90.4125,
        latitude: 23.8103,
        ownerName: user.name || "",
      });
    }
  }, [data, isCreateMode, user, form]);

  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      toast.error("Geolocation is not supported by your browser");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        form.setValue("longitude", Number(pos.coords.longitude.toFixed(6)));
        form.setValue("latitude", Number(pos.coords.latitude.toFixed(6)));
        setLocating(false);
        toast.success("Coordinates updated from current location");
      },
      () => {
        setLocating(false);
        toast.error("Unable to access your current location");
      },
    );
  };

  if (!isCreateMode && isLoading) {
    return <LoadingSpinner label="Loading branch profile..." />;
  }
  if (!isCreateMode && (isError || !data?.data)) {
    return <ErrorState onRetry={() => refetch()} />;
  }

  const onSubmit = async (values: BranchFormValues) => {
    setPermissionNote(null);
    const payload = {
      name: values.name,
      slug: values.slug || undefined,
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
        coordinates: [values.longitude, values.latitude] as [number, number],
      },
    };

    try {
      if (isCreateMode) {
        await createBranch.mutateAsync({
          ...payload,
          ...(user?.userId && { userId: user.userId }),
        });
        await refreshProfile();
        toast.success("Branch profile created and linked to your account!");
      } else {
        await updateBranch.mutateAsync(payload);
        toast.success("Branch profile updated");
      }
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 403) {
        setPermissionNote(
          "Your backend currently restricts branch creation (POST /api/v1/branches) to Admin accounts. Allow the 'branch' role on POST /branches in the backend or ask an Admin to create and link your branch.",
        );
      }
      toast.error(
        getApiErrorMessage(
          error,
          isCreateMode
            ? "Failed to create branch profile"
            : "Failed to update branch profile",
        ),
      );
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={isCreateMode ? "Create Branch Profile" : "Branch Profile"}
        description={
          isCreateMode
            ? "Set up your physical car wash branch details so customers can discover and book your services."
            : "Update public branch details, branding imagery, contact info, and geo coordinates."
        }
      />

      {permissionNote && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          <p>{permissionNote}</p>
        </div>
      )}

      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
          <CardTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5 text-sky-600" />
            {isCreateMode ? "New Branch Details" : "Branch Information"}
          </CardTitle>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={handleDetectLocation}
            isLoading={locating}
          >
            <LocateFixed className="h-4 w-4 text-sky-600" />
            Use Current Location
          </Button>
        </CardHeader>
        <CardContent>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                label="Branch Name"
                error={form.formState.errors.name?.message}
                required
              >
                <Input
                  placeholder="e.g., SparkWash Banani"
                  {...form.register("name")}
                />
              </FormField>
              <FormField
                label="URL Slug"
                hint="Optional — lowercase letters, numbers, and hyphens"
                error={form.formState.errors.slug?.message}
              >
                <Input
                  placeholder="sparkwash-banani"
                  disabled={!isCreateMode}
                  {...form.register("slug")}
                />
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
                <Input
                  placeholder="01712345678"
                  {...form.register("phone")}
                />
              </FormField>
              <FormField
                label="Branch Email"
                error={form.formState.errors.email?.message}
                required
              >
                <Input
                  type="email"
                  placeholder="branch@sparkwash.app"
                  {...form.register("email")}
                />
              </FormField>
              <FormField
                label="Postal Code"
                error={form.formState.errors.postalCode?.message}
              >
                <Input placeholder="1213" {...form.register("postalCode")} />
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
                <Input
                  placeholder="Road 11, Block F, Banani"
                  {...form.register("address")}
                />
              </FormField>
              <FormField
                label="City"
                error={form.formState.errors.city?.message}
                required
              >
                <Input placeholder="Dhaka" {...form.register("city")} />
              </FormField>
              <FormField
                label="Area"
                error={form.formState.errors.area?.message}
                required
              >
                <Input placeholder="Banani" {...form.register("area")} />
              </FormField>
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
              <FormField
                label="Description"
                className="sm:col-span-2"
                error={form.formState.errors.description?.message}
              >
                <Textarea
                  placeholder="Describe your car wash branch, equipment, and specialties..."
                  {...form.register("description")}
                />
              </FormField>
            </div>

            <Button
              type="submit"
              isLoading={createBranch.isPending || updateBranch.isPending}
            >
              {isCreateMode ? (
                <>
                  <Plus className="h-4 w-4" />
                  Create Branch Profile
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  Save Branch Profile
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
