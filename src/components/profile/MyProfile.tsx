"use client";
import { useSession } from "@/lib/auth-client";
import { Avatar, Label } from "@heroui/react";
import { Camera, Mail, ShieldCheck, UserRound } from "lucide-react";

const MyProfile = () => {
  const { data: session } = useSession();
  const name = session?.user?.name || "";
  const email = session?.user?.email || "";
  const image = session?.user?.image || "";
  const subname = name
    .split(" ")
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        {/* Heading */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">My Profile</h1>
          <p className="mt-2 text-sm text-slate-500">
            Manage your personal information and account settings.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Profile Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-1">
            <div className="flex flex-col items-center text-center">
              <div className="relative">
                <Avatar className="size-28 text-3xl">
                  {image && <Avatar.Image src={image} alt={name} />}
                  <Avatar.Fallback delayMs={0}>{subname}</Avatar.Fallback>
                </Avatar>

                <button
                  type="button"
                  className="absolute bottom-0 right-0 rounded-full bg-blue-600 p-2 text-white shadow-md transition hover:bg-blue-700"
                  aria-label="Change profile photo"
                >
                  <Camera size={16} />
                </button>
              </div>

              <h2 className="mt-5 text-xl font-bold text-slate-900">{name}</h2>

              <p className="mt-1 text-sm text-slate-500">{email}</p>

              <span className="mt-4 inline-flex items-center gap-2 rounded-full bg-green-50 px-4 py-2 text-xs font-semibold text-green-700">
                <ShieldCheck size={15} />
                Account Active
              </span>
            </div>

            <div className="mt-7 border-t border-slate-100 pt-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Account Overview
              </p>

              <div className="mt-4 flex items-center gap-3">
                <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
                  <Mail size={18} />
                </div>
                <div>
                  <p className="text-xs text-slate-400">Email Address</p>
                  <p className="text-sm font-medium text-slate-700">{email}</p>
                </div>
              </div>

              <div className="mt-4 flex items-center gap-3">
                <div className="rounded-lg bg-purple-50 p-2 text-purple-600">
                  <UserRound size={18} />
                </div>
                <div>
                  <p className="text-xs text-slate-400">Full Name</p>
                  <p className="text-sm font-medium text-slate-700">{name}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Personal Information */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
            <div className="mb-6 border-b border-slate-100 pb-5">
              <h2 className="text-xl font-bold text-slate-900">
                Personal Information
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Your account details and personal information.
              </p>
            </div>

            <div className="space-y-5">
              <div>
                <Label className="mb-2 block font-semibold text-slate-700">
                  Full Name
                </Label>
                <div className="relative">
                  <UserRound className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={name}
                    readOnly
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-12 pr-4 text-sm text-slate-600 outline-none"
                  />
                </div>
              </div>

              <div>
                <Label className="mb-2 block font-semibold text-slate-700">
                  Email Address
                </Label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    value={email}
                    readOnly
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-12 pr-4 text-sm text-slate-600 outline-none"
                  />
                </div>
              </div>

              {/* <div>
                <Label className="mb-2 block font-semibold text-slate-700">
                  Account ID
                </Label>
                <div className="relative">
                  <ShieldCheck className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={session?.user?.id || ""}
                    readOnly
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-12 pr-4 text-sm text-slate-600 outline-none"
                  />
                </div>
              </div> */}

              <div className="rounded-xl bg-blue-50 p-4">
                <div className="flex gap-3">
                  <ShieldCheck className="mt-0.5 size-5 shrink-0 text-blue-600" />
                  <p className="text-sm leading-6 text-blue-800">
                    Your account information is securely managed through Admin.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};

export default MyProfile;
