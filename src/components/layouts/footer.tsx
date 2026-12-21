"use client";

import Link from "next/link";
import { CarFront, Mail, MapPin, Phone } from "lucide-react";
import { useAuth } from "@/providers/auth-provider";
import { ROLES } from "@/constants";

export function Footer() {
  const { user, isAuthenticated } = useAuth();

  const portalLinks =
    isAuthenticated && user?.role === ROLES.ADMIN
      ? [
          { href: "/admin/dashboard", label: "Admin Dashboard" },
          { href: "/admin/branches", label: "Manage Branches" },
          { href: "/admin/services", label: "Global Services" },
          { href: "/admin/bookings", label: "Platform Bookings" },
        ]
      : isAuthenticated && user?.role === ROLES.BRANCH
        ? [
            { href: "/branch/dashboard", label: "Branch Dashboard" },
            { href: "/branch/bookings", label: "Branch Bookings" },
            { href: "/branch/services", label: "Branch Services" },
            { href: "/branch/availability", label: "Operating Hours" },
          ]
        : isAuthenticated && user?.role === ROLES.CUSTOMER
          ? [
              { href: "/customer/dashboard", label: "Customer Dashboard" },
              { href: "/customer/bookings/new", label: "Book a Wash" },
              { href: "/customer/bookings", label: "My Bookings" },
              { href: "/customer/vehicles", label: "My Vehicles" },
            ]
          : [
              { href: "/login", label: "Sign In" },
              { href: "/register", label: "Create Customer Account" },
              { href: "/login?portal=branch", label: "Branch Partner Login" },
              { href: "/branches", label: "Discover Branches" },
            ];

  return (
    <footer className="border-t border-slate-200 bg-slate-900 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-2.5 text-white">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-600 text-white">
                <CarFront className="h-5 w-5" />
              </div>
              <span className="text-lg font-bold tracking-tight">SparkWash</span>
            </Link>
            <p className="text-sm leading-relaxed text-slate-400">
              Location-based car wash booking across verified partner branches
              with transparent pricing, real-time time slots, and secure online
              checkout.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white">
              Explore
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link
                  href="/services"
                  className="hover:text-sky-400 transition-colors"
                >
                  All Services
                </Link>
              </li>
              <li>
                <Link
                  href="/branches"
                  className="hover:text-sky-400 transition-colors"
                >
                  Find Branches
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className="hover:text-sky-400 transition-colors"
                >
                  About Us
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="hover:text-sky-400 transition-colors"
                >
                  Contact Support
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white">
              {isAuthenticated ? "Workspace" : "Account & Portals"}
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              {portalLinks.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="hover:text-sky-400 transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white">
              Contact
            </h4>
            <ul className="mt-4 space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
                <span>Multi-branch service network across major cities</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-sky-400" />
                <span>+880 1700-000000</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-sky-400" />
                <span>support@sparkwash.app</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-800 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} SparkWash. All rights reserved.</p>
          <p>
            Multi-branch car care booking, scheduling &amp; verified online
            checkout
          </p>
        </div>
      </div>
    </footer>
  );
}
