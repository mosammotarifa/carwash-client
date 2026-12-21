"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Building2, LogIn, User } from "lucide-react";
import { loginSchema, type LoginFormValues } from "@/validators";
import { useAuth } from "@/providers/auth-provider";
import { cn, getApiErrorMessage } from "@/lib/utils";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { FormField } from "@/components/forms/form-field";
import { LoadingSpinner } from "@/components/shared/loading-spinner";

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, getDashboardPath } = useAuth();
  const initialPortal = searchParams.get("portal") === "branch";
  const [branchPortal, setBranchPortal] = useState(initialPortal);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (values: LoginFormValues) => {
    try {
      const user = await login(values, { branchPortal });
      toast.success(`Welcome back, ${user.name}!`);
      const redirect = searchParams.get("redirect");
      if (redirect && redirect.startsWith("/")) {
        router.replace(redirect);
      } else {
        router.replace(getDashboardPath(user.role));
      }
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Invalid email or password"));
    }
  };

  return (
    <Card className="shadow-sm">
      <CardHeader className="space-y-3 pb-4">
        <div className="grid grid-cols-2 rounded-xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setBranchPortal(false)}
            className={cn(
              "flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-all cursor-pointer",
              !branchPortal
                ? "bg-white text-slate-900 shadow-xs"
                : "text-slate-500 hover:text-slate-800",
            )}
          >
            <User className="h-3.5 w-3.5" />
            Customer / Admin
          </button>
          <button
            type="button"
            onClick={() => setBranchPortal(true)}
            className={cn(
              "flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-all cursor-pointer",
              branchPortal
                ? "bg-white text-slate-900 shadow-xs"
                : "text-slate-500 hover:text-slate-800",
            )}
          >
            <Building2 className="h-3.5 w-3.5" />
            Branch Portal
          </button>
        </div>

        <div>
          <CardTitle className="text-2xl">
            {branchPortal ? "Branch Partner Sign In" : "Sign in to SparkWash"}
          </CardTitle>
          <CardDescription className="mt-1">
            {branchPortal
              ? "Access your branch bookings, services, availability, and payouts."
              : "Manage bookings, vehicles, and payments from your dashboard."}
          </CardDescription>
        </div>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            label="Email address"
            htmlFor="email"
            error={errors.email?.message}
            required
          >
            <Input
              id="email"
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              {...register("email")}
            />
          </FormField>

          <FormField
            label="Password"
            htmlFor="password"
            error={errors.password?.message}
            required
          >
            <PasswordInput
              id="password"
              placeholder="Enter your password"
              autoComplete="current-password"
              {...register("password")}
            />
          </FormField>

          <Button type="submit" className="w-full" isLoading={isSubmitting}>
            <LogIn className="h-4 w-4" />
            {branchPortal ? "Sign In to Branch" : "Sign In"}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">
          Don&apos;t have a customer account?{" "}
          <Link
            href="/register"
            className="font-semibold text-sky-600 hover:text-sky-700"
          >
            Create account
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <LoginFormContent />
    </Suspense>
  );
}
