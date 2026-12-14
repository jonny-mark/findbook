import Link from 'next/link';
import { OpenBook } from '@/components/Icons';

export default function NotFound() {
  return (
    <div className="shell flex min-h-[62vh] flex-col items-center justify-center py-24 text-center">
      <OpenBook className="h-9 w-9 text-brass/60" />
      <div className="kicker mt-8">404 · not on this shelf</div>
      <h1 className="display mt-5 text-[clamp(1.7rem,1.3rem+1.6vw,2.4rem)] text-ink">
        这一格是空的。
      </h1>
      <p className="lede mt-4 max-w-[26rem]">
        你要找的页面不在这排书架上。也许它在别的书架 —— 或者根本还没被写出来。
      </p>
      <div className="mt-9 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn btn-primary">
          回书阁
        </Link>
        <Link href="/find" className="btn btn-ghost">
          开始搜索
        </Link>
      </div>
    </div>
  );
}
