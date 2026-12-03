import { NextResponse } from 'next/server';
import { CALCULATOR_SUBDOMAINS, ROOT_DOMAIN } from '@/lib/seo/catalog';

export const dynamic = 'force-dynamic';

export async function GET() {
  const today = new Date().toISOString().slice(0, 10);
  const sitemaps = [
    `https://${ROOT_DOMAIN}/sitemap.xml`,
    ...CALCULATOR_SUBDOMAINS.map((s) => `https://${s.subdomain}.${ROOT_DOMAIN}/sitemap.xml`),
  ];

  const entries = sitemaps
    .map(
      (loc) =>
        `  <sitemap>\n    <loc>${loc}</loc>\n    <lastmod>${today}</lastmod>\n  </sitemap>`
    )
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</sitemapindex>`;

  return new NextResponse(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
