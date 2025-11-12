// app/robots.ts
import type { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  const baseUrl = 'https://plusgpa.vercel.app';

  return {
    rules: {
      userAgent: '*', // Applies to all search engines
      allow: '/',      // Allow crawling of all pages
      // disallow: '/private/', // Add any pages to block here
    },
    sitemap: `${baseUrl}/sitemap.xml`, // Point to your sitemap
  }
}