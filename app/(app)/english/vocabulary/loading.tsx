export default function VocabularyLoading() {
  return (
    <div className="mx-auto max-w-[1200px] py-8" aria-busy="true" aria-label="正在加载词汇">
      <div className="h-4 w-36 animate-pulse rounded-full bg-line/60" />
      <div className="mt-4 h-10 w-72 animate-pulse rounded-inner bg-line/50" />
      <div className="mt-8 grid gap-5 xl:grid-cols-[minmax(0,1fr)_296px]">
        <div className="card h-[420px] animate-pulse bg-card/60" />
        <div className="card h-[280px] animate-pulse bg-card/60" />
      </div>
    </div>
  );
}
