
const AuthSkeleton = () => {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <div className="w-full max-w-md animate-pulse rounded-2xl border border-slate-200 bg-white p-8 shadow-lg">

        {/* Logo */}
        <div className="mx-auto mb-6 h-12 w-12 rounded-xl bg-slate-200" />

        {/* Heading */}
        <div className="mx-auto mb-3 h-7 w-48 rounded bg-slate-200" />
        <div className="mx-auto mb-8 h-4 w-64 rounded bg-slate-200" />

        {/* Input Fields */}
        <div className="mb-5 space-y-2">
          <div className="h-4 w-20 rounded bg-slate-200" />
          <div className="h-12 w-full rounded-lg bg-slate-200" />
        </div>

        <div className="mb-5 space-y-2">
          <div className="h-4 w-20 rounded bg-slate-200" />
          <div className="h-12 w-full rounded-lg bg-slate-200" />
        </div>

        {/* Forgot Password */}
        <div className="mb-6 ml-auto h-4 w-28 rounded bg-slate-200" />

        {/* Submit Button */}
        <div className="mb-6 h-12 w-full rounded-lg bg-slate-300" />

        {/* Divider */}
        <div className="mb-6 flex items-center gap-3">
          <div className="h-px flex-1 bg-slate-200" />
          <div className="h-4 w-10 rounded bg-slate-200" />
          <div className="h-px flex-1 bg-slate-200" />
        </div>

        {/* Social Login */}
        <div className="grid grid-cols-2 gap-4">
          <div className="h-11 rounded-lg bg-slate-200" />
          <div className="h-11 rounded-lg bg-slate-200" />
        </div>

        {/* Footer */}
        <div className="mx-auto mt-8 h-4 w-52 rounded bg-slate-200" />
      </div>
    </div>
  );
};

export default AuthSkeleton;
