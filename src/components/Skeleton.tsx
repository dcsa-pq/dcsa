export function Skeleton({
  className = "",
  tone = "light",
}: {
  className?: string;
  tone?: "light" | "dark";
}) {
  const toneClass = tone === "dark" ? "dcsa-skeleton-dark" : "dcsa-skeleton";
  return <div aria-hidden="true" className={`${toneClass} ${className}`.trim()} />;
}

export function PublicPageSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-label="Loading campus page content">
      <span className="sr-only">Loading campus page content...</span>

      {/* Top Dark Header / Hero Placeholder */}
      <section className="border-b-[3px] border-brand-maroon bg-[#131D20] py-14 lg:py-20">
        <div className="mx-auto max-w-[1328px] space-y-4 px-4 lg:px-8">
          <Skeleton tone="dark" className="h-3.5 w-44" />
          <Skeleton tone="dark" className="h-10 w-full max-w-2xl" />
          <Skeleton tone="dark" className="h-4 w-full max-w-xl" />
        </div>
      </section>

      {/* Primary Content Cards Grid Placeholder */}
      <section className="bg-surface-white py-14 lg:py-16">
        <div className="mx-auto max-w-[1328px] px-4 lg:px-8">
          <div className="mx-auto max-w-md space-y-2 text-center">
            <Skeleton className="mx-auto h-6 w-56" />
            <Skeleton className="mx-auto h-4 w-72" />
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {[0, 1, 2].map((idx) => (
              <div
                key={idx}
                className="space-y-4 border border-border-hairline bg-surface-white p-7"
              >
                <Skeleton className="h-3.5 w-28" />
                <Skeleton className="h-7 w-4/5" />
                <div className="space-y-2 pt-1">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-11/12" />
                  <Skeleton className="h-4 w-3/4" />
                </div>
                <div className="space-y-2 border-t border-border-hairline pt-4">
                  <Skeleton className="h-3.5 w-4/5" />
                  <Skeleton className="h-3.5 w-2/3" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

export function ArticleDetailSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading news article"
      className="bg-surface-white py-12 lg:py-16"
    >
      <span className="sr-only">Loading news article...</span>
      <div className="mx-auto max-w-[920px] space-y-6 px-4 lg:px-8">
        <Skeleton className="h-3.5 w-40" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-4 w-56" />
        <Skeleton className="aspect-[16/9] w-full" />
        <div className="space-y-3 pt-4">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-11/12" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-4/5" />
        </div>
      </div>
    </div>
  );
}

export function AdminWorkspaceSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-label="Loading admin workspace">
      <span className="sr-only">Loading admin workspace...</span>

      <div className="border-b border-border-hairline bg-surface-white px-6 py-5">
        <Skeleton className="h-3 w-36" />
        <Skeleton className="mt-2 h-8 w-64" />
        <Skeleton className="mt-2 h-4 w-full max-w-xl" />
      </div>

      <div className="space-y-6 p-6">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((idx) => (
            <div key={idx} className="space-y-2 border border-border-hairline bg-surface-white p-5">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-8 w-14" />
              <Skeleton className="h-3.5 w-32" />
            </div>
          ))}
        </div>

        <div className="space-y-3 border border-border-hairline bg-surface-white p-6">
          <Skeleton className="h-5 w-48" />
          {[0, 1, 2].map((row) => (
            <div key={row} className="border border-border-hairline bg-surface-stone p-4">
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="mt-2 h-3.5 w-1/2" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
