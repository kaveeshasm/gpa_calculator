// app/sitemap.ts
import { MetadataRoute } from 'next'

export default function sitemap(): MetadataRoute.Sitemap {
  // Use your production URL directly
  const baseUrl = 'https://plusgpa.vercel.app';

  // Your static pages
  const staticRoutes = [
    '/',
    '/community',
    '/login',
    '/signup',
  ];

  const staticUrls = staticRoutes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: 'monthly' as const,
    priority: route === '/' ? 1.0 : 0.8,
  }));

  // Add any dynamic URLs (like user profiles) here later

  return [
    ...staticUrls,
  ];
}