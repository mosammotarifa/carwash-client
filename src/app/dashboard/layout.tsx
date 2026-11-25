"use client";
import DashboardSidbar from "@/components/dashboard/DashboardSidbar";
import { useSession } from "@/lib/auth-client";
import { usePathname, useRouter } from "next/navigation";
import { ReactNode, useEffect } from "react";

const LayoutPage = ({ children }: { children: ReactNode }) => {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session } = useSession();
  const role = session?.user?.role;
  const currentRole=role||'User'
  const dashboardRouters = {
    Admin: "/dashboard/admin",
    "Branch-manager": "/dashboard/branch-manager",
    User: "/dashboard/user",
  };
  const dashboardRouter =
    dashboardRouters[currentRole as keyof typeof dashboardRouters];
  useEffect(() => {
    if (pathname === "/dashboard") {
      router.replace(dashboardRouter);
    }
  },[pathname,dashboardRouter,router]);
  return (
    <div className="flex min-h-screen bg-slate-50">
      <DashboardSidbar role={role} />

      <main className="min-w-0 flex-1 p-6">{children}</main>
    </div>
  );
};

export default LayoutPage;
