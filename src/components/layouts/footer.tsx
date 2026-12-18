import Link from "next/link";
import { CarFront, Mail, MapPin, Phone } from "lucide-react";

export function Footer() {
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
              Location-based car wash booking across verified partner branches.
              Transparent pricing, instant slot availability, and secure Stripe
              Checkout.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white">
              Explore
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/services" className="hover:text-sky-400 transition-colors">
                  All Services
                </Link>
              </li>
              <li>
                <Link href="/branches" className="hover:text-sky-400 transition-colors">
                  Find Branches
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-sky-400 transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-sky-400 transition-colors">
                  Contact Support
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white">
              Portals
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/login" className="hover:text-sky-400 transition-colors">
                  Customer Login
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-sky-400 transition-colors">
                  Create Account
                </Link>
              </li>
              <li>
                <Link
                  href="/login?portal=branch"
                  className="hover:text-sky-400 transition-colors"
                >
                  Branch Partner Portal
                </Link>
              </li>
              <li>
                <Link
                  href="/customer/bookings"
                  className="hover:text-sky-400 transition-colors"
                >
                  Track Bookings
                </Link>
              </li>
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
          <p>© {new Date().getFullYear()} SparkWash Platform. All rights reserved.</p>
          <p>Powered by verified Stripe payments & real-time slot scheduling</p>
        </div>
      </div>
    </footer>
  );
}
