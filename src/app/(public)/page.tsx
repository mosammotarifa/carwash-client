"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CalendarCheck,
  CarFront,
  CheckCircle2,
  Clock,
  LocateFixed,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
} from "lucide-react";
import { toast } from "sonner";
import { ROLES, SERVICE_CATEGORIES } from "@/constants";
import { useAuth } from "@/providers/auth-provider";
import { useBranches, useNearbyBranches } from "@/features/branches/branches.hooks";
import { useServices } from "@/features/services/services.hooks";
import { cn, getApiErrorMessage } from "@/lib/utils";
import { BranchCard } from "@/features/branches/components/branch-card";
import { ServiceCard } from "@/features/services/components/service-card";
import { CardGridSkeleton } from "@/components/shared/loading-spinner";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";

const BOOKING_STEPS = [
  {
    step: "01",
    title: "Find a Branch",
    description:
      "Search by city or area, or share your location to discover nearby partner wash centers.",
    icon: MapPin,
  },
  {
    step: "02",
    title: "Pick Service & Vehicle",
    description:
      "Compare branch-specific pricing, duration, and choose your saved vehicle.",
    icon: CarFront,
  },
  {
    step: "03",
    title: "Reserve Live Slot",
    description:
      "View real-time date availability and lock in an open appointment time slot.",
    icon: CalendarCheck,
  },
  {
    step: "04",
    title: "Pay via Stripe",
    description:
      "Complete checkout securely online with automatic webhook booking confirmation.",
    icon: ShieldCheck,
  },
];

const WHY_CHOOSE_ITEMS = [
  {
    title: "Verified Branch Network",
    description:
      "Every car wash branch manages live operating hours, bay capacity, and transparent pricing.",
    icon: ShieldCheck,
  },
  {
    title: "Real-Time Slot Accuracy",
    description:
      "Concurrent bay capacity is checked live against active bookings before confirming.",
    icon: Clock,
  },
  {
    title: "Trusted Customer Ratings",
    description:
      "Reviews come exclusively from verified completed appointments at each branch.",
    icon: Star,
  },
];

const TESTIMONIALS = [
  {
    name: "Tanvir Hasan",
    vehicle: "Toyota Corolla Cross",
    quote:
      "Found a branch two kilometers away, picked an afternoon slot, and paid via Stripe in under two minutes.",
    rating: 5,
  },
  {
    name: "Nusrat Jahan",
    vehicle: "Honda Civic",
    quote:
      "Zero waiting in line. My interior detailing bay was ready right when I arrived.",
    rating: 5,
  },
  {
    name: "Rafiqul Islam",
    vehicle: "Hyundai Tucson",
    quote:
      "Having my family vehicles saved makes rebooking a monthly wash effortless.",
    rating: 5,
  },
];

export default function HomePage() {
  const router = useRouter();
  const { user } = useAuth();
  const [cityQuery, setCityQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [coords, setCoords] = useState<{ lng: number; lat: number } | null>(
    null,
  );
  const [locating, setLocating] = useState(false);

  const {
    data: branchesRes,
    isLoading: branchesLoading,
    isError: branchesError,
    error: branchesErrorObj,
    refetch: refetchBranches,
  } = useBranches({
    limit: 3,
  });
  const {
    data: nearbyRes,
    isLoading: nearbyLoading,
    isError: nearbyError,
    error: nearbyErrorObj,
    refetch: refetchNearby,
  } = useNearbyBranches(
    coords ? { lng: coords.lng, lat: coords.lat, maxDistance: 25000, limit: 3 } : null,
  );
  const {
    data: servicesRes,
    isLoading: servicesLoading,
    isError: servicesError,
    error: servicesErrorObj,
    refetch: refetchServices,
  } = useServices({
    limit: 6,
    category: selectedCategory || undefined,
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = cityQuery.trim();
    router.push(
      trimmed ? `/branches?search=${encodeURIComponent(trimmed)}` : "/branches",
    );
  };

  const handleLocateMe = () => {
    if (!navigator.geolocation) {
      toast.error("Geolocation is not supported by your browser");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lng: pos.coords.longitude, lat: pos.coords.latitude });
        setLocating(false);
        toast.success("Showing branches near your current location");
      },
      () => {
        setLocating(false);
        toast.error("Could not access your location. Try searching by city.");
      },
    );
  };

  const showingNearbyBranches = Boolean(coords);
  const displayedBranches =
    showingNearbyBranches && nearbyRes?.data
      ? nearbyRes.data
      : (branchesRes?.data ?? []);
  const branchesHasError = showingNearbyBranches ? nearbyError : branchesError;
  const branchesErr = showingNearbyBranches ? nearbyErrorObj : branchesErrorObj;

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-slate-900 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(14,165,233,0.22),transparent_55%)]" />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-sky-500/30 bg-sky-500/10 px-3.5 py-1.5 text-xs font-semibold text-sky-300">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Multi-Branch Car Care Booking Platform</span>
              </div>

              <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
                Showroom shine,{" "}
                <span className="text-sky-400">booked in seconds.</span>
              </h1>

              <p className="max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
                Discover nearby car wash branches, compare transparent service
                packages, reserve real-time time slots, and pay securely through
                Stripe Checkout.
              </p>

              {/* Branch Search Bar */}
              <form
                onSubmit={handleSearch}
                className="flex flex-col gap-2.5 rounded-2xl border border-white/10 bg-white/10 p-2 backdrop-blur-md sm:flex-row"
              >
                <div className="relative flex-1">
                  <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <Input
                    value={cityQuery}
                    onChange={(e) => setCityQuery(e.target.value)}
                    placeholder="Search branches by city, area, or name..."
                    className="h-11 border-0 bg-white pl-10 text-slate-900 placeholder:text-slate-400"
                  />
                </div>
                <Button type="submit" size="lg" className="h-11">
                  Find Branches
                </Button>
                <Button
                  type="button"
                  size="lg"
                  variant="secondary"
                  onClick={handleLocateMe}
                  isLoading={locating}
                  className="h-11 border border-slate-700 bg-slate-800 hover:bg-slate-700"
                >
                  <LocateFixed className="h-4 w-4 text-sky-400" />
                  Near Me
                </Button>
              </form>

              <div className="flex flex-wrap items-center gap-5 pt-2 text-xs font-medium text-slate-300">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-sky-400" />
                  Live slot availability
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-sky-400" />
                  Verified branch pricing
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-sky-400" />
                  Stripe-verified confirmation
                </span>
              </div>
            </div>

            <div className="lg:col-span-5">
              <Card className="border-slate-800 bg-slate-800/70 text-white backdrop-blur-sm">
                <CardContent className="space-y-5 p-6">
                  {user?.role === ROLES.ADMIN ? (
                    <>
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wider text-sky-400">
                            Admin Control
                          </p>
                          <h2 className="mt-1 text-xl font-bold">
                            Manage the SparkWash Platform
                          </h2>
                        </div>
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-600/20 text-sky-400">
                          <ShieldCheck className="h-6 w-6" />
                        </div>
                      </div>
                      <p className="text-sm text-slate-300">
                        Oversee partner branches, global wash packages, customer
                        accounts, bookings, and verified payments.
                      </p>
                      <div className="grid gap-3 pt-1">
                        <Link href="/admin/dashboard">
                          <Button size="lg" className="w-full justify-between">
                            Go to Admin Dashboard
                            <ArrowRight className="h-4 w-4" />
                          </Button>
                        </Link>
                        <Link href="/admin/services">
                          <Button
                            size="lg"
                            variant="outline"
                            className="w-full border-slate-600 bg-transparent text-white hover:bg-slate-700 hover:text-white"
                          >
                            Manage Global Services
                          </Button>
                        </Link>
                      </div>
                    </>
                  ) : user?.role === ROLES.BRANCH ? (
                    <>
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wider text-sky-400">
                            Branch Workspace
                          </p>
                          <h2 className="mt-1 text-xl font-bold">
                            Manage Your Branch Operations
                          </h2>
                        </div>
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-600/20 text-sky-400">
                          <CarFront className="h-6 w-6" />
                        </div>
                      </div>
                      <p className="text-sm text-slate-300">
                        Update branch services, configure live appointment slots,
                        and handle incoming customer bookings.
                      </p>
                      <div className="grid gap-3 pt-1">
                        <Link href="/branch/dashboard">
                          <Button size="lg" className="w-full justify-between">
                            Go to Branch Dashboard
                            <ArrowRight className="h-4 w-4" />
                          </Button>
                        </Link>
                        <Link href="/branch/availability">
                          <Button
                            size="lg"
                            variant="outline"
                            className="w-full border-slate-600 bg-transparent text-white hover:bg-slate-700 hover:text-white"
                          >
                            Manage Availability
                          </Button>
                        </Link>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wider text-sky-400">
                            Quick Booking
                          </p>
                          <h2 className="mt-1 text-xl font-bold">
                            Ready for your next wash?
                          </h2>
                        </div>
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-600/20 text-sky-400">
                          <CarFront className="h-6 w-6" />
                        </div>
                      </div>
                      <p className="text-sm text-slate-300">
                        Choose a branch near you, select your vehicle and
                        preferred time slot, and complete checkout online.
                      </p>
                      <div className="grid gap-3 pt-1">
                        <Link href="/customer/bookings/new">
                          <Button size="lg" className="w-full justify-between">
                            Book a Car Wash
                            <ArrowRight className="h-4 w-4" />
                          </Button>
                        </Link>
                        <Link href="/services">
                          <Button
                            size="lg"
                            variant="outline"
                            className="w-full border-slate-600 bg-transparent text-white hover:bg-slate-700 hover:text-white"
                          >
                            Explore All Services
                          </Button>
                        </Link>
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Nearby / Featured Branches */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-sky-600">
              {coords ? "Near Your Location" : "Partner Locations"}
            </p>
            <h2 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
              {coords ? "Nearby Car Wash Branches" : "Featured Car Wash Branches"}
            </h2>
          </div>
          <Link href="/branches">
            <Button variant="outline" className="gap-1.5">
              View All Branches
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        {branchesLoading || (coords && nearbyLoading) ? (
          <CardGridSkeleton count={3} />
        ) : branchesHasError ? (
          <ErrorState
            title="Could not load branches"
            message={getApiErrorMessage(branchesErr)}
            onRetry={() =>
              showingNearbyBranches ? refetchNearby() : refetchBranches()
            }
          />
        ) : displayedBranches.length === 0 ? (
          <EmptyState
            icon={MapPin}
            title="No branches found"
            description="No active branches matched right now. Explore all branches or adjust your search."
            action={
              <Link href="/branches">
                <Button variant="outline">Browse All Branches</Button>
              </Link>
            }
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {displayedBranches.map((branch) => (
              <BranchCard key={branch._id} branch={branch} />
            ))}
          </div>
        )}
      </section>

      {/* Popular Services */}
      <section className="border-y border-slate-200/80 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-sky-600">
                Care Packages
              </p>
              <h2 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
                Popular Car Wash Services
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Transparent starting prices and estimated durations across our
                verified partner branches.
              </p>
            </div>
            <Link href="/services">
              <Button variant="outline" className="gap-1.5">
                Explore All Services
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>

          <div className="mb-8 flex flex-wrap items-center gap-2">
            {["", ...SERVICE_CATEGORIES].map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat || "all"}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={cn(
                    "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer",
                    active
                      ? "border-sky-600 bg-sky-600 text-white shadow-xs"
                      : "border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 hover:bg-white",
                  )}
                >
                  {cat || "All Packages"}
                </button>
              );
            })}
          </div>

          {servicesLoading ? (
            <CardGridSkeleton count={3} />
          ) : servicesError ? (
            <ErrorState
              title="Could not load services"
              message={getApiErrorMessage(servicesErrorObj)}
              onRetry={() => refetchServices()}
            />
          ) : (servicesRes?.data ?? []).length === 0 ? (
            <EmptyState
              icon={Sparkles}
              title={
                selectedCategory
                  ? `No ${selectedCategory} services yet`
                  : "Services coming soon"
              }
              description="Try another category or view the full service catalog."
              action={
                selectedCategory ? (
                  <Button
                    variant="outline"
                    onClick={() => setSelectedCategory("")}
                  >
                    Show All Services
                  </Button>
                ) : undefined
              }
            />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {(servicesRes?.data ?? []).map((service) => (
                <ServiceCard key={service._id} service={service} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* How Booking Works */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-sky-600">
            Simple Workflow
          </p>
          <h2 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
            How the Booking Process Works
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            From discovering a branch to Stripe-verified confirmation in four
            clear steps.
          </p>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {BOOKING_STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.step} className="relative">
                <CardContent className="p-6 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="font-mono text-xs font-bold text-slate-300">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="text-base font-semibold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-slate-600">
                    {item.description}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Why Choose Our Platform */}
      <section className="bg-slate-900 text-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-3">
            {WHY_CHOOSE_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-slate-800 bg-slate-800/50 p-6 space-y-3"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-600/20 text-sky-400">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-lg font-semibold">{item.title}</h3>
                  <p className="text-sm leading-relaxed text-slate-400">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Customer Reviews */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-sky-600">
            Driver Feedback
          </p>
          <h2 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
            Trusted by Everyday Drivers
          </h2>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((review) => (
            <Card key={review.name}>
              <CardContent className="flex h-full flex-col justify-between p-6 space-y-4">
                <div className="space-y-3">
                  <div className="flex gap-1">
                    {Array.from({ length: review.rating }).map((_, idx) => (
                      <Star
                        key={idx}
                        className="h-4 w-4 fill-amber-400 text-amber-400"
                      />
                    ))}
                  </div>
                  <p className="text-sm leading-relaxed text-slate-700">
                    &ldquo;{review.quote}&rdquo;
                  </p>
                </div>
                <div className="border-t border-slate-100 pt-3">
                  <p className="text-sm font-semibold text-slate-900">
                    {review.name}
                  </p>
                  <p className="text-xs text-slate-500">{review.vehicle}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
