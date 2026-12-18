"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  Building2,
  CalendarCheck2,
  Car,
  CarFront,
  ChevronDown,
  Clock,
  CreditCard,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  RotateCcw,
  Settings,
  Sparkles,
  User,
  Users,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useAuth } from "@/providers/auth-provider";
import { ROLES, ROLE_DASHBOARD_PATHS, type UserRole } from "@/constants";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { NotificationsPopover } from "@/components/shared/notifications-popover";
import { LoadingSpinner } from "@/components/shared/loading-spinner";
import { cn } from "@/lib/utils";

interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

const ROLE_NAV_ITEMS: Record<UserRole, NavItem[]> = {
  customer: [
    { label: "Dashboard", href: "/customer/dashboard", icon: LayoutDashboard },
    { label: "Book a Wash", href: "/customer/bookings/new", icon: Sparkles },
    { label: "My Bookings", href: "/customer/bookings", icon: CalendarCheck2 },
    { label: "My Vehicles", href: "/customer/vehicles", icon: Car },
    { label: "Payments", href: "/customer/payments", icon: CreditCard },
    { label: "Reviews", href: "/customer/reviews", icon: MessageSquare },
    { label: "Profile", href: "/customer/profile", icon: User },
  ],
  branch: [
    { label: "Dashboard", href: "/branch/dashboard", icon: LayoutDashboard },
    { label: "Bookings", href: "/branch/bookings", icon: CalendarCheck2 },
    { label: "Services", href: "/branch/services", icon: Sparkles },
    { label: "Availability", href: "/branch/availability", icon: Clock },
    { label: "Payments", href: "/branch/payments", icon: CreditCard },
    { label: "Branch Profile", href: "/branch/profile", icon: Building2 },
  ],
  admin: [
    { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
    { label: "Customers", href: "/admin/customers", icon: Users },
    { label: "Branches", href: "/admin/branches", icon: Building2 },
    { label: "Services", href: "/admin/services", icon: Sparkles },
    { label: "Bookings", href: "/admin/bookings", icon: CalendarCheck2 },
    { label: "Payments", href: "/admin/payments", icon: CreditCard },
    { label: "Refunds", href: "/admin/refunds", icon: RotateCcw },
    { label: "Reviews", href: "/admin/reviews", icon: MessageSquare },
    { label: "Analytics", href: "/admin/analytics", icon: BarChart3 },
    { label: "Settings", href: "/admin/settings", icon: Settings },
  ],
};

interface DashboardShellProps {
  allowedRole: UserRole;
  children: React.ReactNode;
}

export function DashboardShell({ allowedRole, children }: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isLoading, isAuthenticated, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (isLoading) return;
    if (!isAuthenticated || !user) {
      router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
      return;
    }
    if (user.role !== allowedRole) {
      router.replace(ROLE_DASHBOARD_PATHS[user.role]);
    }
  }, [isLoading, isAuthenticated, user, allowedRole, pathname, router]);

  if (isLoading || !user || user.role !== allowedRole) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <LoadingSpinner label="Verifying session..." />
      </div>
    );
  }

  const navItems = ROLE_NAV_ITEMS[allowedRole];

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-slate-900 text-slate-300">
      <div>
        <div className="flex h-16 items-center justify-between border-b border-slate-800 px-5">
          <Link href="/" className="flex items-center gap-2.5 text-white">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-600 text-white">
              <CarFront className="h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-bold leading-none">SparkWash</p>
              <p className="mt-0.5 text-[10px] font-medium uppercase tracking-wider text-sky-400">
                {allowedRole} Portal
              </p>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden cursor-pointer"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="space-y-1 p-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isExactDashboard = item.href.endsWith("/dashboard");
            const active = isExactDashboard
              ? pathname === item.href
              : pathname === item.href ||
                (pathname.startsWith(`${item.href}/`) &&
                  item.href !== "/customer/bookings");

            const isBookingExact =
              item.href === "/customer/bookings" &&
              (pathname === "/customer/bookings" ||
                (pathname.startsWith("/customer/bookings/") &&
                  pathname !== "/customer/bookings/new"));

            const highlighted = active || isBookingExact;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                  highlighted
                    ? "bg-sky-600 text-white shadow-xs"
                    : "text-slate-400 hover:bg-slate-800/80 hover:text-white",
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-slate-800 p-3 space-y-1">
        <Link
          href="/"
          className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
        >
          <Home className="h-4 w-4" />
          <span>Public Website</span>
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-rose-400 hover:bg-rose-950/50 hover:text-rose-300 transition-colors cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-slate-50">
      <aside className="hidden w-64 shrink-0 lg:block">{sidebarContent}</aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-64 max-w-[80vw]">
            {sidebarContent}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="icon"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </Button>
            <div className="hidden sm:block">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                {allowedRole} Workspace
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <NotificationsPopover />

            <DropdownMenu
              align="right"
              trigger={
                <Button variant="outline" className="gap-2 rounded-xl">
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-sky-100 text-xs font-bold text-sky-700">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <span className="hidden max-w-32 truncate text-sm font-medium sm:inline">
                    {user.name}
                  </span>
                  <ChevronDown className="h-4 w-4 text-slate-400" />
                </Button>
              }
            >
              <div className="border-b border-slate-100 px-3 py-2">
                <p className="truncate text-xs font-semibold text-slate-900">
                  {user.name}
                </p>
                <p className="truncate text-[11px] text-slate-500">
                  {user.email}
                </p>
              </div>
              {allowedRole === ROLES.CUSTOMER && (
                <DropdownMenuItem
                  onClick={() => router.push("/customer/profile")}
                >
                  <User className="h-4 w-4 text-slate-500" />
                  Profile & Password
                </DropdownMenuItem>
              )}
              {allowedRole === ROLES.BRANCH && (
                <DropdownMenuItem onClick={() => router.push("/branch/profile")}>
                  <Building2 className="h-4 w-4 text-slate-500" />
                  Branch Profile
                </DropdownMenuItem>
              )}
              {allowedRole === ROLES.ADMIN && (
                <DropdownMenuItem
                  onClick={() => router.push("/admin/settings")}
                >
                  <Settings className="h-4 w-4 text-slate-500" />
                  Platform Settings
                </DropdownMenuItem>
              )}
              <DropdownMenuItem
                onClick={handleLogout}
                className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
              >
                <LogOut className="h-4 w-4" />
                Sign out
              </DropdownMenuItem>
            </DropdownMenu>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-7xl space-y-6">{children}</div>
        </main>
      </div>
    </div>
  );
}
