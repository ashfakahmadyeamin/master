import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = "https://streecha.example.com";

  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin', '/api', '/checkout'],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
