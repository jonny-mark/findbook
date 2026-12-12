import type { Metadata, Viewport } from 'next';
import './globals.css';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { site } from '@/data/site';

export const metadata: Metadata = {
  title: {
    default: `${site.name} · ${site.tagline}`,
    template: `%s · ${site.name}`,
  },
  description:
    '一座安静的私人书阁。你告诉我书名、书号或任何一点线索，我替你在书架之间把这本书找出来。按本数计价，找不到全额退。',
  keywords: ['找电子书', '代找书', 'ISBN 找书', '电子书检索', '寻书服务'],
  openGraph: {
    title: `${site.name} · ${site.tagline}`,
    description: '你告诉我书名或任何线索，我替你把那本书找出来。',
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
          <SiteHeader />
          <main>{children}</main>
          <SiteFooter />
        </div>
      </body>
    </html>
  );
}
