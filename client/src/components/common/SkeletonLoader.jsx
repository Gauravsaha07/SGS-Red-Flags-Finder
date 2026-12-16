export function ReportSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="grid gap-4 md:grid-cols-3">
        <div className="h-36 rounded-2xl bg-blue-50/70 md:col-span-2" />
        <div className="h-36 rounded-2xl bg-slate-100" />
      </div>
      <div className="h-12 w-full rounded-2xl bg-slate-100" />
      <div className="space-y-4">
        <div className="h-44 rounded-2xl bg-slate-100" />
        <div className="h-44 rounded-2xl bg-slate-100" />
      </div>
    </div>
  );
}
