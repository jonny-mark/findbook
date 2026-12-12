import type { MetadataRoute } from 'next';
import { absoluteUrl } from '@/lib/util';

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: absoluteUrl('/'), lastModified: now, changeFrequency: 'weekly', priority: 1 },
    { url: absoluteUrl('/find'), lastModified: now, changeFrequency: 'monthly', priority: 0.9 },
    { url: absoluteUrl('/orders'), lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
  ];
}
