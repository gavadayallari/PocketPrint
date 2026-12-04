export function SkeletonCard() {
  return (
    <div
      aria-hidden="true"
      className="overflow-hidden rounded-3xl border border-border-subtle bg-warm-white p-4 animate-pulse"
    >
      <div className="aspect-[4/4.2] w-full rounded-2xl bg-soft-beige" />
      <div className="mt-4 space-y-2.5 px-1">
        <div className="h-3 w-24 rounded-full bg-soft-beige" />
        <div className="h-5 w-3/4 rounded-full bg-soft-beige" />
        <div className="h-4 w-1/2 rounded-full bg-soft-beige" />
        <div className="pt-2 flex items-center justify-between">
          <div className="h-5 w-16 rounded-full bg-soft-beige" />
          <div className="h-9 w-28 rounded-full bg-soft-beige" />
        </div>
      </div>
    </div>
  );
}

