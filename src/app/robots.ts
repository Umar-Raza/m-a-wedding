import type { MetadataRoute } from 'next';

// Koi bhi page search engines mein na aaye (DD-09)
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', disallow: '/' } };
}
