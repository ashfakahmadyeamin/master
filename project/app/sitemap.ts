import type { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://streecha.example.com";

  const staticRoutes = [
    { url: '/', priority: 1.0, changeFrequency: 'weekly' as const },
    { url: '/menu', priority: 0.9, changeFrequency: 'weekly' as const },
    { url: '/story', priority: 0.7, changeFrequency: 'monthly' as const },
    { url: '/gallery', priority: 0.6, changeFrequency: 'monthly' as const },
    { url: '/reviews', priority: 0.7, changeFrequency: 'weekly' as const },
    { url: '/visit', priority: 0.8, changeFrequency: 'monthly' as const },
    { url: '/blog', priority: 0.8, changeFrequency: 'weekly' as const },
    { url: '/legal/privacy-policy', priority: 0.3, changeFrequency: 'yearly' as const },
    { url: '/legal/terms-of-service', priority: 0.3, changeFrequency: 'yearly' as const },
    { url: '/legal/refund-policy', priority: 0.3, changeFrequency: 'yearly' as const },
    { url: '/legal/cookie-policy', priority: 0.3, changeFrequency: 'yearly' as const },
  ];

  return staticRoutes.map((route) => ({
    url: `${baseUrl}${route.url}`,
    lastModified: new Date(),
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
