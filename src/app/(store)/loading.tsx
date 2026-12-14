export default function StoreLoading() {
  return (
    <div className="container-x py-16 md:py-24" aria-busy="true" aria-label="Loading">
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-6">
          <div className="h-4 w-40 animate-pulse rounded-full bg-paper-deep" />
          <div className="h-16 w-4/5 animate-pulse rounded-2xl bg-paper-deep" />
          <div className="h-16 w-3/5 animate-pulse rounded-2xl bg-paper-deep" />
          <div className="h-6 w-2/3 animate-pulse rounded-xl bg-paper-deep" />
          <div className="flex gap-3 pt-2">
            <div className="h-14 w-44 animate-pulse rounded-full bg-paper-deep" />
            <div className="h-14 w-48 animate-pulse rounded-full bg-paper-deep" />
          </div>
        </div>
        <div className="aspect-square w-full animate-pulse rounded-3xl bg-paper-deep lg:col-span-6" />
      </div>
    </div>
  );
}
