"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { UserPlus } from "lucide-react";
import { registerSchema, type RegisterFormValues } from "@/validators";
import { useAuth } from "@/providers/auth-provider";
import { getApiErrorMessage } from "@/lib/utils";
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

export default function RegisterPage() {
  const router = useRouter();
  const { register: registerCustomer, login, getDashboardPath } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      password: "",
      confirmPassword: "",
    },
  });

  const onSubmit = async (values: RegisterFormValues) => {
    try {
      await registerCustomer({
        name: values.name,
        email: values.email,
        password: values.password,
        phone: values.phone || undefined,
      });

      const loggedIn = await login({
        email: values.email,
        password: values.password,
      });

      toast.success("Account created! Welcome to SparkWash.");
      router.replace(getDashboardPath(loggedIn.role));
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Registration failed"));
    }
  };

  return (
    <Card className="shadow-sm">
      <CardHeader>
        <CardTitle className="text-2xl">Create Customer Account</CardTitle>
        <CardDescription>
          Register to save vehicles, book nearby washes, and track orders.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            label="Full name"
            htmlFor="name"
            error={errors.name?.message}
            required
          >
            <Input id="name" placeholder="Arif Ahmed" {...register("name")} />
          </FormField>

          <FormField
            label="Email address"
            htmlFor="email"
            error={errors.email?.message}
            required
          >
            <Input
              id="email"
              type="email"
              placeholder="arif@example.com"
              {...register("email")}
            />
          </FormField>

          <FormField
            label="Phone number"
            htmlFor="phone"
            hint="Optional — e.g. 01712345678"
            error={errors.phone?.message}
          >
            <Input
              id="phone"
              type="tel"
              placeholder="01712345678"
              {...register("phone")}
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
              placeholder="At least 6 characters"
              autoComplete="new-password"
              {...register("password")}
            />
          </FormField>

          <FormField
            label="Confirm password"
            htmlFor="confirmPassword"
            error={errors.confirmPassword?.message}
            required
          >
            <PasswordInput
              id="confirmPassword"
              placeholder="Re-enter password"
              autoComplete="new-password"
              {...register("confirmPassword")}
            />
          </FormField>

          <Button type="submit" className="w-full" isLoading={isSubmitting}>
            <UserPlus className="h-4 w-4" />
            Create Account
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-sky-600 hover:text-sky-700"
          >
            Sign in
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
