import { Badge, type BadgeProps } from "@/components/ui/badge";

const STATUS_CONFIG: Record<
  string,
  { label: string; variant: BadgeProps["variant"] }
> = {
  pending_payment: { label: "Pending Payment", variant: "warning" },
  pending: { label: "Pending", variant: "warning" },
  confirmed: { label: "Confirmed", variant: "default" },
  in_progress: { label: "In Progress", variant: "default" },
  completed: { label: "Completed", variant: "success" },
  cancelled: { label: "Cancelled", variant: "destructive" },
  paid: { label: "Paid", variant: "success" },
  failed: { label: "Failed", variant: "destructive" },
  refunded: { label: "Refunded", variant: "secondary" },
  active: { label: "Active", variant: "success" },
  inactive: { label: "Inactive", variant: "destructive" },
  visible: { label: "Visible", variant: "success" },
  hidden: { label: "Hidden", variant: "secondary" },
};

export function StatusBadge({
  status,
  className,
}: {
  status?: string | null;
  className?: string;
}) {
  const key = (status || "pending").toLowerCase();
  const config = STATUS_CONFIG[key] || {
    label: status || "Unknown",
    variant: "secondary" as const,
  };

  return (
    <Badge variant={config.variant} className={className}>
      {config.label}
    </Badge>
  );
}
