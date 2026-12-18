import Link from "next/link";
import { CarFront, Home, Search } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-100 text-sky-600">
        <CarFront className="h-7 w-7" />
      </div>
      <p className="text-sm font-semibold uppercase tracking-widest text-sky-600">
        404 — Page Not Found
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
        We couldn&apos;t find that route
      </h1>
      <p className="mt-2 max-w-md text-sm text-slate-600">
        The page you are looking for may have been moved or does not exist.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link href="/">
          <Button>
            <Home className="h-4 w-4" />
            Go Home
          </Button>
        </Link>
        <Link href="/branches">
          <Button variant="outline">
            <Search className="h-4 w-4" />
            Browse Branches
          </Button>
        </Link>
      </div>
    </div>
  );
}
