export default function TrainingLoading() {
  return (
    <div className="pb-16" aria-busy="true" aria-live="polite">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div className="h-9 w-64 animate-pulse rounded-full bg-line/60 md:h-12 md:w-80" />
        <div className="h-10 w-44 animate-pulse rounded-pill bg-line/50" />
      </div>
      <div className="mt-6 grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-5">
          <div className="card h-56 animate-pulse bg-line/15" />
          <div className="card space-y-3 p-6">
            <div className="h-4 w-32 animate-pulse rounded-full bg-line/60" />
            <div className="h-7 w-72 animate-pulse rounded-full bg-line/50" />
            <div className="mt-4 flex flex-wrap gap-2">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-8 w-20 animate-pulse rounded-pill bg-line/40" />
              ))}
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-36 animate-pulse rounded-inner bg-line/15" />
              ))}
            </div>
          </div>
        </div>
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="card h-36 animate-pulse bg-line/15" />
          ))}
        </div>
      </div>
      <span className="sr-only">正在加载训练内容</span>
    </div>
  );
}
