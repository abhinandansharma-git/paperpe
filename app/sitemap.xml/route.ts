import { NextRequest, NextResponse } from 'next/server';
import {
  CALCULATOR_SUBDOMAINS,
  ROOT_DOMAIN,
  ROUTE_SEO,
  getSubdomainByHost,
} from '@/lib/seo/catalog';
import { allPosts } from '@/app/blog/posts';

export const dynamic = 'force-dynamic';

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function urlNode(loc: string, lastmod: string, changefreq: string, priority: string): string {
  return `  <url>\n    <loc>${escapeXml(loc)}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>\n  </url>`;
}

function toIsoDate(raw: string | undefined, fallback: string): string {
  if (!raw) return fallback;
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return fallback;
  return parsed.toISOString().slice(0, 10);
}

export async function GET(req: NextRequest) {
  const rawHost = (req.headers.get('x-forwarded-host') || req.headers.get('host') || ROOT_DOMAIN)
    .split(',')[0]
    .split(':')[0]
    .trim()
    .toLowerCase();

  const isLocal = rawHost.includes('localhost') || rawHost.startsWith('127.');
  const cleanHost = isLocal ? ROOT_DOMAIN : rawHost === `www.${ROOT_DOMAIN}` ? ROOT_DOMAIN : rawHost;
  const sub = getSubdomainByHost(cleanHost);
  const today = new Date().toISOString().slice(0, 10);

  const nodes: string[] = [];

  if (sub && sub.subdomain !== 'calculators') {
    nodes.push(urlNode(`https://${cleanHost}/`, today, 'weekly', '1.0'));
  } else if (sub && sub.subdomain === 'calculators') {
    nodes.push(urlNode(`https://${cleanHost}/`, today, 'weekly', '1.0'));
    for (const entry of CALCULATOR_SUBDOMAINS) {
      if (entry.subdomain === 'calculators') continue;
      nodes.push(urlNode(`https://${cleanHost}${entry.targetPath}`, today, 'monthly', '0.9'));
    }
  } else {
    const publicPaths = Object.values(ROUTE_SEO).filter((r) => !r.noindex);
    for (const r of publicPaths) {
      const priority =
        r.path === '/'
          ? '1.0'
          : r.isCalculator || r.path === '/tools'
            ? '0.95'
            : ['/trade', '/indicators', '/brokers', '/blog', '/learn', '/options', '/charts'].includes(r.path)
              ? '0.85'
              : r.path.startsWith('/legal') || r.path === '/login' || r.path === '/signup'
                ? '0.3'
                : '0.75';
      const freq =
        r.path === '/' || r.path === '/max-pain' || r.path === '/pcr' || r.path === '/today' || r.path === '/news' || r.path === '/mood'
          ? 'daily'
          : r.isCalculator
            ? 'monthly'
            : 'weekly';
      nodes.push(urlNode(`https://${ROOT_DOMAIN}${r.path}`, today, freq, priority));
    }

    for (const post of allPosts) {
      nodes.push(urlNode(`https://${ROOT_DOMAIN}/blog/${post.slug}`, toIsoDate(post.date, today), 'monthly', '0.85'));
    }
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${nodes.join('\n')}\n</urlset>`;

  return new NextResponse(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
