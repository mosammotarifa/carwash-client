import Link from "next/link";
import { Building2, CarFront, ShieldCheck, Sparkles } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8 space-y-12">
      <div className="space-y-4 text-center">
        <p className="text-xs font-semibold uppercase tracking-widest text-sky-600">
          About SparkWash
        </p>
        <h1 className="text-4xl font-bold tracking-tight text-slate-900">
          Modernizing Multi-Branch Car Care
        </h1>
        <p className="mx-auto max-w-2xl text-base leading-relaxed text-slate-600">
          SparkWash connects drivers with verified local car wash branches,
          enabling transparent service pricing, live appointment slot booking,
          and Stripe-verified online checkout.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardContent className="p-6 space-y-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
              <CarFront className="h-5 w-5" />
            </div>
            <h2 className="text-lg font-semibold text-slate-900">For Drivers</h2>
            <p className="text-sm text-slate-600">
              Save vehicles, discover nearby branches, reserve open time slots,
              and track every appointment from payment to completion.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 space-y-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
              <Building2 className="h-5 w-5" />
            </div>
            <h2 className="text-lg font-semibold text-slate-900">For Branches</h2>
            <p className="text-sm text-slate-600">
              Operate independently with custom branch pricing, weekly slot
              schedules, holiday blocking, and revenue visibility.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 space-y-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <h2 className="text-lg font-semibold text-slate-900">
              Platform Trust
            </h2>
            <p className="text-sm text-slate-600">
              Authoritative server-side pricing, isolated branch data access,
              and webhook-verified Stripe payments protect every booking.
            </p>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-slate-900 text-white">
        <CardContent className="flex flex-col items-center justify-between gap-4 p-8 text-center sm:flex-row sm:text-left">
          <div className="space-y-1">
            <h3 className="flex items-center justify-center gap-2 text-xl font-bold sm:justify-start">
              <Sparkles className="h-5 w-5 text-sky-400" />
              Ready to book your next wash?
            </h3>
            <p className="text-sm text-slate-300">
              Browse active branches near you and reserve a bay today.
            </p>
          </div>
          <Link href="/branches">
            <Button size="lg">Browse Branches</Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
