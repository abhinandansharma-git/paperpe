import { NextRequest, NextResponse } from 'next/server';
import { ROOT_DOMAIN, getSubdomainByHost } from '@/lib/seo/catalog';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const rawHost = (req.headers.get('x-forwarded-host') || req.headers.get('host') || ROOT_DOMAIN)
    .split(',')[0]
    .split(':')[0]
    .trim()
    .toLowerCase();

  const isLocal = rawHost.includes('localhost') || rawHost.startsWith('127.');
  const cleanHost = isLocal ? ROOT_DOMAIN : rawHost === `www.${ROOT_DOMAIN}` ? ROOT_DOMAIN : rawHost;
  const sub = getSubdomainByHost(cleanHost);

  const lines = [
    'User-agent: *',
    'Allow: /',
    'Disallow: /api/',
    'Disallow: /admin/',
    'Disallow: /dashboard/',
    'Disallow: /auth/',
    'Disallow: /alerts/',
    'Disallow: /analytics/',
    'Disallow: /journal/',
    'Disallow: /.well-known/',
    '',
    'User-agent: OAI-SearchBot',
    'Allow: /',
    'Disallow: /api/',
    'Disallow: /admin/',
    'Disallow: /dashboard/',
    '',
    'User-agent: ChatGPT-User',
    'Allow: /',
    'Disallow: /api/',
    'Disallow: /admin/',
    'Disallow: /dashboard/',
    '',
    'User-agent: PerplexityBot',
    'Allow: /',
    'Disallow: /api/',
    'Disallow: /admin/',
    'Disallow: /dashboard/',
    '',
    'User-agent: Google-Extended',
    'Allow: /',
    '',
    'User-agent: ClaudeBot',
    'Allow: /',
    'Disallow: /api/',
    'Disallow: /admin/',
    'Disallow: /dashboard/',
    '',
    'User-agent: Applebot-Extended',
    'Allow: /',
    '',
  ];

  if (sub) {
    lines.push(`Sitemap: https://${cleanHost}/sitemap.xml`);
  } else {
    lines.push(`Sitemap: https://${ROOT_DOMAIN}/sitemap-index.xml`);
    lines.push(`Sitemap: https://${ROOT_DOMAIN}/sitemap.xml`);
    lines.push(`# AI / LLM Context Files`);
    lines.push(`# https://${ROOT_DOMAIN}/llms.txt`);
    lines.push(`# https://${ROOT_DOMAIN}/llms-full.txt`);
  }

  return new NextResponse(lines.join('\n'), {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
