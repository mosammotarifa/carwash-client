"use client";
import { Imenu, ISidebar, UserRole } from "@/app/type";

import {
  Building2,
  CalendarDays,
  CarFront,
  LayoutDashboard,
  PlusCircle,
  Settings,
  UserRound,
  Users,
  Wrench,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const items: Record<UserRole, Imenu[]> = {
  Admin: [
    { name: "Dashboard", href: "/dashboard/admin", icon: LayoutDashboard },
    { name: "Manage Users", href: "/dashboard/admin/users", icon: Users },
    { name: "Branches", href: "/dashboard/admin/branches", icon: Building2 },
    {
      name: "All Bookings",
      href: "/dashboard/admin/bookings",
      icon: CalendarDays,
    },
  ],

  "Branch-manager": [
    {
      name: "Dashboard",
      href: "/dashboard/branch-manager",
      icon: LayoutDashboard,
    },
    {
      name: "Bookings",
      href: "/dashboard/branch-manager/bookings",
      icon: CalendarDays,
    },
    {
      name: "Services",
      href: "/dashboard/branch-manager/services",
      icon: Wrench,
    },
  ],

  User: [
    { name: "Dashboard", href: "/dashboard/user", icon: LayoutDashboard },
    {
      name: "My Bookings",
      href: "/dashboard/user/bookings",
      icon: CalendarDays,
    },
    {
      name: "Book a Wash",
      href: "/dashboard/user/book-wash",
      icon: PlusCircle,
    },
    { name: "My Profile", href: "/profile", icon: UserRound },
  ],
};
const DashboardSidbar = ({ role }: ISidebar) => {
  const pathname = usePathname();
const currentRole =role || 'User'
  const menuItems = items[currentRole];
  return (
    <div>
      <aside className="flex min-h-screen w-64 shrink-0 flex-col border-r border-slate-200 bg-white">
        {/* Logo */}
        <div className="flex h-20 items-center gap-3 border-b border-slate-100 px-6">
          <div className="rounded-xl bg-blue-600 p-2 text-white">
            <CarFront size={25} />
          </div>

          <div>
            <h2 className="text-lg font-bold text-slate-900">CarWash</h2>
            <p className="text-xs text-slate-500">Management System</p>
          </div>
        </div>

        {/* Role */}
        <div className="mx-4 mt-6 rounded-xl bg-blue-50 p-3">
          <p className="text-xs font-medium uppercase tracking-wider text-blue-500">
            Your Role
          </p>
          <p className="mt-1 font-semibold capitalize text-blue-800">
            {currentRole.replace("-", " ")}
          </p>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-2 px-4 py-6">
          <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Menu
          </p>

          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                  isActive
                    ? "bg-blue-600 text-white shadow-md shadow-blue-200"
                    : "text-slate-600 hover:bg-blue-50 hover:text-blue-600"
                }`}
              >
                <Icon size={19} />
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* Bottom */}
        <div className="border-t border-slate-100 p-4">
          <Link
            href="/"
            className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-slate-600 transition hover:bg-slate-100"
          >
            <Settings size={19} />
            Back to Website
          </Link>
        </div>
      </aside>
    </div>
  );
};

export default DashboardSidbar;
