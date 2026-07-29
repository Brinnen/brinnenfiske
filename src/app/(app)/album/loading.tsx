export default function AlbumLoading() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="h-10 w-48 rounded-full bg-brand-soft" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="surface aspect-[4/3] rounded-3xl" />
        <div className="surface aspect-[4/3] rounded-3xl" />
        <div className="surface aspect-[4/3] rounded-3xl" />
      </div>
    </div>
  );
}
