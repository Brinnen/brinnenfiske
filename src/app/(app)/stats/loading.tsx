export default function StatsLoading() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="h-10 w-40 rounded-full bg-brand-soft" />
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="surface h-24 rounded-3xl" />
        <div className="surface h-24 rounded-3xl" />
        <div className="surface h-24 rounded-3xl" />
      </div>
      <div className="surface h-64 rounded-3xl" />
    </div>
  );
}
