"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { KeyRound, Save, User } from "lucide-react";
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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/forms/form-field";

export default function CustomerProfilePage() {
  const { user, refreshProfile } = useAuth();
  const updateProfile = useUpdateProfile();
  const changePassword = useChangePassword();

  const profileForm = useForm<UpdateProfileFormValues>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: {
      name: user?.name || "",
      phone: user?.phone || "",
    },
  });

  useEffect(() => {
    if (user) {
      profileForm.reset({
        name: user.name || "",
        phone: user.phone || "",
      });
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

  const onUpdateProfile = async (values: UpdateProfileFormValues) => {
    try {
      await updateProfile.mutateAsync({
        name: values.name,
        phone: values.phone || undefined,
      });
      await refreshProfile();
      toast.success("Profile updated successfully");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to update profile"));
    }
  };

  const onChangePassword = async (values: ChangePasswordFormValues) => {
    try {
      await changePassword.mutateAsync({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      toast.success("Password changed successfully");
      passwordForm.reset();
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to change password"));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Profile & Security"
        description="Keep your personal contact details and account password up to date."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5 text-sky-600" />
              Personal Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={profileForm.handleSubmit(onUpdateProfile)}
              className="space-y-4"
            >
              <FormField label="Email address">
                <Input value={user?.email || ""} disabled />
              </FormField>

              <FormField
                label="Full name"
                error={profileForm.formState.errors.name?.message}
                required
              >
                <Input {...profileForm.register("name")} />
              </FormField>

              <FormField
                label="Phone number"
                error={profileForm.formState.errors.phone?.message}
              >
                <Input
                  placeholder="01712345678"
                  {...profileForm.register("phone")}
                />
              </FormField>

              <Button type="submit" isLoading={updateProfile.isPending}>
                <Save className="h-4 w-4" />
                Save Changes
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <KeyRound className="h-5 w-5 text-sky-600" />
              Change Password
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={passwordForm.handleSubmit(onChangePassword)}
              className="space-y-4"
            >
              <FormField
                label="Current password"
                error={passwordForm.formState.errors.currentPassword?.message}
                required
              >
                <Input
                  type="password"
                  {...passwordForm.register("currentPassword")}
                />
              </FormField>

              <FormField
                label="New password"
                error={passwordForm.formState.errors.newPassword?.message}
                required
              >
                <Input
                  type="password"
                  {...passwordForm.register("newPassword")}
                />
              </FormField>

              <FormField
                label="Confirm new password"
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
