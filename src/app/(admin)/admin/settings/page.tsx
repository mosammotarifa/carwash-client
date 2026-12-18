"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { KeyRound, Save, Settings, ShieldCheck } from "lucide-react";
import { API_BASE_URL } from "@/constants";
import { useAuth } from "@/providers/auth-provider";
import {
  useChangePassword,
  useUpdateProfile,
} from "@/features/auth/auth.hooks";
import {
  changePasswordSchema,
  type ChangePasswordFormValues,
  updateProfileSchema,
  type UpdateProfileFormValues,
} from "@/validators";
import { getApiErrorMessage } from "@/lib/utils";
import { PageHeader } from "@/components/dashboard/page-header";
import { FormField } from "@/components/forms/form-field";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

export default function AdminSettingsPage() {
  const { user, refreshProfile } = useAuth();
  const updateProfile = useUpdateProfile();
  const changePassword = useChangePassword();

  const profileForm = useForm<UpdateProfileFormValues>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: { name: user?.name || "", phone: user?.phone || "" },
  });

  useEffect(() => {
    if (user) {
      profileForm.reset({ name: user.name, phone: user.phone || "" });
    }
  }, [user, profileForm]);

  const passwordForm = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmNewPassword: "",
    },
  });

  const onSaveProfile = async (values: UpdateProfileFormValues) => {
    try {
      await updateProfile.mutateAsync({
        name: values.name,
        phone: values.phone || undefined,
      });
      await refreshProfile();
      toast.success("Admin profile updated");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to update profile"));
    }
  };

  const onSavePassword = async (values: ChangePasswordFormValues) => {
    try {
      await changePassword.mutateAsync({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      toast.success("Password updated");
      passwordForm.reset();
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to update password"));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Platform Settings"
        description="Manage administrator credentials and review active backend configuration."
      />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Settings className="h-5 w-5 text-sky-600" />
            Platform Configuration
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-3 text-sm">
          <div className="rounded-xl bg-slate-50 p-4 space-y-1">
            <p className="text-xs text-slate-500">Backend API Endpoint</p>
            <p className="font-mono text-xs font-semibold text-slate-800 break-all">
              {API_BASE_URL}
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 p-4 space-y-1">
            <p className="text-xs text-slate-500">Payment Verification</p>
            <Badge variant="success">Authoritative Backend Webhook</Badge>
          </div>
          <div className="rounded-xl bg-slate-50 p-4 space-y-1">
            <p className="text-xs text-slate-500">Role Isolation</p>
            <div className="flex items-center gap-1.5 font-medium text-slate-800">
              <ShieldCheck className="h-4 w-4 text-sky-600" />
              <span>Customer / Branch / Admin</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Admin Account Profile</CardTitle>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={profileForm.handleSubmit(onSaveProfile)}
              className="space-y-4"
            >
              <FormField label="Email">
                <Input value={user?.email || ""} disabled />
              </FormField>
              <FormField
                label="Name"
                error={profileForm.formState.errors.name?.message}
                required
              >
                <Input {...profileForm.register("name")} />
              </FormField>
              <FormField
                label="Phone"
                error={profileForm.formState.errors.phone?.message}
              >
                <Input {...profileForm.register("phone")} />
              </FormField>
              <Button type="submit" isLoading={updateProfile.isPending}>
                <Save className="h-4 w-4" />
                Save Profile
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <KeyRound className="h-5 w-5 text-sky-600" />
              Update Password
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={passwordForm.handleSubmit(onSavePassword)}
              className="space-y-4"
            >
              <FormField
                label="Current Password"
                error={passwordForm.formState.errors.currentPassword?.message}
                required
              >
                <Input
                  type="password"
                  {...passwordForm.register("currentPassword")}
                />
              </FormField>
              <FormField
                label="New Password"
                error={passwordForm.formState.errors.newPassword?.message}
                required
              >
                <Input
                  type="password"
                  {...passwordForm.register("newPassword")}
                />
              </FormField>
              <FormField
                label="Confirm New Password"
                error={passwordForm.formState.errors.confirmNewPassword?.message}
                required
              >
                <Input
                  type="password"
                  {...passwordForm.register("confirmNewPassword")}
                />
              </FormField>
              <Button type="submit" isLoading={changePassword.isPending}>
                Update Password
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
