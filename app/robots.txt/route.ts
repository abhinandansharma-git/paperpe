import { NextResponse } from 'next/server';
import { canonicalUrlFor } from '@/lib/seo/catalog';

export function GET() {
  // One policy for search and AI crawlers. Specific user-agent groups would
  // override the wildcard restrictions instead of inheriting them.
  const lines = [
    'User-agent: *',
    'Allow: /',
    'Disallow: /api/',
    'Allow: /api/social/rss',
    'Allow: /api/instagram/card',
    'Disallow: /auth/',
    'Disallow: /__/auth/',
    ...['admin', 'dashboard', 'alerts', 'analytics', 'journal'].flatMap(path => [
      `Disallow: /${path}$`,
      `Disallow: /${path}?`,
      `Disallow: /${path}/`,
    ]),
    '',
    `Sitemap: ${canonicalUrlFor('/sitemap-index.xml')}`,
    '',
  ];

  return new NextResponse(lines.join('\n'), {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
