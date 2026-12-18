import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { ROLES } from "@/constants";

export default function CustomerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DashboardShell allowedRole={ROLES.CUSTOMER}>{children}</DashboardShell>;
}
