
const Skeleton = () => {
  return (
    <div className="min-h-screen animate-pulse bg-white">

      {/* Navbar Skeleton */}
      <header className="border-b border-slate-200">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <div className="h-9 w-36 rounded-lg bg-slate-200" />

          <div className="hidden items-center gap-8 md:flex">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-4 w-16 rounded bg-slate-200" />
            ))}
          </div>

          <div className="h-10 w-28 rounded-lg bg-slate-200" />
        </div>
      </header>

      {/* Hero Section */}
      <section className="mx-auto max-w-7xl px-6 py-16">
        <div className="grid items-center gap-12 md:grid-cols-2">
          <div className="space-y-5">
            <div className="h-8 w-40 rounded bg-slate-200" />
            <div className="h-12 w-full rounded bg-slate-200" />
            <div className="h-12 w-4/5 rounded bg-slate-200" />
            <div className="h-4 w-full rounded bg-slate-200" />
            <div className="h-4 w-3/4 rounded bg-slate-200" />
            <div className="h-12 w-36 rounded-lg bg-slate-300" />
          </div>

          <div className="h-72 rounded-2xl bg-slate-200 md:h-96" />
        </div>
      </section>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-6 py-12">
        <div className="mx-auto mb-10 max-w-md space-y-3">
          <div className="mx-auto h-8 w-52 rounded bg-slate-200" />
          <div className="mx-auto h-4 w-full rounded bg-slate-200" />
        </div>

        {/* Cards */}
        <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="rounded-2xl border border-slate-200 p-4"
            >
              <div className="h-48 rounded-xl bg-slate-200" />

              <div className="mt-5 space-y-3">
                <div className="h-5 w-3/4 rounded bg-slate-200" />
                <div className="h-4 w-full rounded bg-slate-200" />
                <div className="h-4 w-1/2 rounded bg-slate-200" />
                <div className="h-10 w-32 rounded-lg bg-slate-200" />
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* Footer Skeleton */}
      <footer className="mt-16 bg-slate-100 px-6 py-12">
        <div className="mx-auto grid max-w-7xl gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="space-y-4">
              <div className="h-6 w-32 rounded bg-slate-200" />
              <div className="h-4 w-full rounded bg-slate-200" />
              <div className="h-4 w-3/4 rounded bg-slate-200" />
              <div className="h-4 w-1/2 rounded bg-slate-200" />
            </div>
          ))}
        </div>
      </footer>

    </div>
  );
};

export default Skeleton;
