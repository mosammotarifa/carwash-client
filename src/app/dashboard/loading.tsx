
const DashboardSkeleton = () => {
  return (
    <div className="min-h-screen animate-pulse space-y-6 bg-slate-50 p-6">

      {/* Header */}
      <div className="space-y-2">
        <div className="h-8 w-52 rounded-lg bg-slate-200" />
        <div className="h-4 w-72 rounded-md bg-slate-200" />
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="mb-4 h-10 w-10 rounded-lg bg-slate-200" />
            <div className="mb-3 h-4 w-28 rounded bg-slate-200" />
            <div className="h-8 w-20 rounded bg-slate-200" />
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-2">
          <div className="mb-6 h-6 w-40 rounded bg-slate-200" />
          <div className="h-64 rounded-lg bg-slate-100" />
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="mb-6 h-6 w-36 rounded bg-slate-200" />
          <div className="mx-auto h-48 w-48 rounded-full bg-slate-200" />
        </div>
      </div>

      {/* Recent Bookings Table */}
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="mb-6 h-6 w-44 rounded bg-slate-200" />

        <div className="space-y-5">
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="flex items-center gap-4">
              <div className="h-10 w-10 rounded-full bg-slate-200" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-32 rounded bg-slate-200" />
                <div className="h-3 w-48 rounded bg-slate-200" />
              </div>
              <div className="h-7 w-20 rounded-full bg-slate-200" />
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};

export default DashboardSkeleton;
