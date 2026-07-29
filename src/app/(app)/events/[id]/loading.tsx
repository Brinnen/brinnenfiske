export default function EventLoading() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="h-4 w-32 rounded-full bg-brand-soft" />
      <div className="h-12 w-72 rounded-full bg-brand-soft" />
      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="surface h-56 rounded-3xl" />
        <div className="surface h-56 rounded-3xl" />
      </div>
    </div>
  );
}
