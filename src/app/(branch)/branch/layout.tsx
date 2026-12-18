import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { ROLES } from "@/constants";

export default function BranchLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DashboardShell allowedRole={ROLES.BRANCH}>{children}</DashboardShell>;
}
