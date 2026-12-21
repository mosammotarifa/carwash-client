"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useAuth } from "@/providers/auth-provider";
import { ROLES } from "@/constants";
import { Button, type ButtonProps } from "@/components/ui/button";

interface BookLinkButtonProps extends Omit<ButtonProps, "onClick"> {
  href: string;
}

export function BookLinkButton({
  href,
  children,
  ...props
}: BookLinkButtonProps) {
  const router = useRouter();
  const { user } = useAuth();

  const handleClick = () => {
    if (user && user.role !== ROLES.CUSTOMER) {
      toast.error(
        "Only customer accounts can book an appointment. Please sign in with a customer account.",
      );
      return;
    }
    router.push(href);
  };

  return (
    <Button type="button" onClick={handleClick} {...props}>
      {children}
    </Button>
  );
}
