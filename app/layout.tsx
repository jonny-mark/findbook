import type { Metadata, Viewport } from 'next';
import './globals.css';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { BackToTop } from '@/components/BackToTop';
import { ScrollProgress } from '@/components/ScrollProgress';
import { site } from '@/data/site';

export const metadata: Metadata = {
  title: {
    default: `${site.name} · ${site.tagline}`,
    template: `%s · ${site.name}`,
  },
  description:
    '灯下寻书：说出书名、书号或一点线索，先在馆里做一次免费的初步搜索；确认之后打赏，猎户放出一只动物去把它找回来。找到即得 24 小时有效的下载，找不到全额退赏。',
  keywords: ['找电子书', '代找书', 'ISBN 查书', '寻书服务', '书目检索'],
  openGraph: {
    title: `${site.name} · ${site.tagline}`,
    description: '初步搜索免费，确认后再打赏。猎户和他的动物家族替你把书找回来。',
    type: 'website',
    locale: 'zh_CN',
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: '#f7f2e7',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body className="min-h-screen antialiased">
        <div className="relative min-h-screen grain">
          <ScrollProgress />
          <SiteHeader />
          <main>{children}</main>
          <SiteFooter />
          <BackToTop />
        </div>
      </body>
    </html>
  );
}
