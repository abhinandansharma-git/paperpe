import { NextResponse } from 'next/server';
import { ROUTE_SEO, canonicalUrlFor } from '@/lib/seo/catalog';
import { allPosts } from '@/app/blog/posts';

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function GET() {
  // Omit lastmod until an editorial modification date is available.
  const paths = [
    ...Object.values(ROUTE_SEO).filter(entry => !entry.noindex).map(entry => entry.path),
    ...allPosts.map(post => `/blog/${post.slug}`),
  ];
  const nodes = paths.map(path => `  <url><loc>${escapeXml(canonicalUrlFor(path))}</loc></url>`);
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${nodes.join('\n')}\n</urlset>`;

  return new NextResponse(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
