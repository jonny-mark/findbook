import type { MetadataRoute } from 'next';
import { absoluteUrl } from '@/lib/util';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        // 搜索编号即凭证，后台与支付页不该被收录
        disallow: ['/admin=jonny', '/orders', '/pay', '/tip', '/api'],
      },
    ],
    sitemap: absoluteUrl('/sitemap.xml'),
  };
}
