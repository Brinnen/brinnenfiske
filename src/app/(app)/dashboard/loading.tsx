export default function DashboardLoading() {
  return (
    <div className="animate-pulse space-y-8">
      <div className="h-10 w-56 rounded-full bg-brand-soft" />
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="surface h-36 rounded-3xl" />
        <div className="surface h-36 rounded-3xl" />
      </div>
    </div>
  );
}
