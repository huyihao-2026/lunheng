import Link from "next/link";

export default function NotFound() {
  return (
    <div className="page-enter mx-auto flex min-h-[70vh] w-full max-w-[600px] flex-col justify-center px-4 py-16 text-center">
      <p className="label-caps text-muted">404 / 没有这一页</p>
      <h1 className="mt-3 font-serif text-[32px] leading-tight text-ink">这个地址不存在。</h1>
      <p className="mt-3 text-[15px] leading-7 text-muted">
        可能是链接过期了，或者这条记录已经被移除。你可以直接回到今日练习，或者先回首页看看。
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/practice" className="btn-primary">
          回到今日
        </Link>
        <Link href="/" className="btn-secondary">
          回到首页
        </Link>
      </div>
    </div>
  );
}
