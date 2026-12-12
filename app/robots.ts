import type { MetadataRoute } from 'next';
import { absoluteUrl } from '@/lib/util';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        // 订单号即凭证，后台和支付页不该被收录
        disallow: ['/admin', '/orders', '/pay', '/api'],
      },
    ],
    sitemap: absoluteUrl('/sitemap.xml'),
  };
}
