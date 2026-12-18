import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { ROLES } from "@/constants";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DashboardShell allowedRole={ROLES.ADMIN}>{children}</DashboardShell>;
}
