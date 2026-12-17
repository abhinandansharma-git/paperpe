import { NextResponse } from 'next/server';
import { canonicalUrlFor } from '@/lib/seo/catalog';

export function GET() {
  const entries = `  <sitemap><loc>${canonicalUrlFor('/sitemap.xml')}</loc></sitemap>`;
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</sitemapindex>`;

  return new NextResponse(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
