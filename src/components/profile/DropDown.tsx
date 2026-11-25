import { signOut, useSession } from "@/lib/auth-client";
import { Avatar, Dropdown, Label } from "@heroui/react";
import { LayoutDashboard, LogOut, UserRound } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const DropDown = () => {
    const router= useRouter()
  const { data: session } = useSession();
  const image = session?.user?.image;
  const name = session?.user?.name;
  const email = session?.user?.email;
  const surname = name
    ?.split(" ")
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  const handleSignOut = async () => {
    await signOut();
    router.push("/sign-in")
    
  };
  return (
    <Dropdown>
      <Dropdown.Trigger className="cursor-pointer rounded-full outline-none ring-offset-2 transition hover:ring-2 hover:ring-blue-500">
        <Avatar size="md">
          {image && <Avatar.Image src={image} alt={name} />}
          <Avatar.Fallback delayMs={0}>{surname || "U"}</Avatar.Fallback>
        </Avatar>
      </Dropdown.Trigger>

      <Dropdown.Popover className="w-64 rounded-xl border border-slate-200 bg-white shadow-xl">
        {/* Profile Information */}
        <div className="border-b border-slate-100 px-4 py-4">
          <div className="flex items-center gap-3">
            <Avatar size="lg">
              {image && <Avatar.Image src={image} alt={name} />}
              <Avatar.Fallback delayMs={0}>{surname || "U"}</Avatar.Fallback>
            </Avatar>

            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-slate-800">
                {name}
              </p>
              <p className="truncate text-xs text-slate-500">{email}</p>
            </div>
          </div>
        </div>

        {/* Dropdown Menu */}
        <Dropdown.Menu>
          <Dropdown.Item id="dashboard" textValue="Dashboard">
            <Link
              href="/dashboard"
              className="flex w-full items-center gap-3 py-1"
            >
              <LayoutDashboard className="size-4 text-slate-500" />
              <Label className="font-medium text-slate-700">Dashboard</Label>
            </Link>
          </Dropdown.Item>

          <Dropdown.Item id="profile" textValue="My Profile">
            <Link
              href="/profile"
              className="flex w-full items-center gap-3 py-1"
            >
              <UserRound className="size-4 text-slate-500" />
              <Label className="font-medium text-slate-700">My Profile</Label>
            </Link>
          </Dropdown.Item>

          <Dropdown.Item
            id="logout"
            textValue="Sign Out"
            variant="danger"
            onAction={handleSignOut}
          >
            <div className="flex w-full items-center gap-3 py-1">
              <LogOut className="size-4 text-danger" />
              <Label className="font-medium text-danger">Sign Out</Label>
            </div>
          </Dropdown.Item>
        </Dropdown.Menu>
      </Dropdown.Popover>
    </Dropdown>
  );
};

export default DropDown;
