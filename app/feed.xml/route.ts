import { allPosts } from '@/app/blog/posts';
import { canonicalUrlFor } from '@/lib/seo/catalog';

function xml(value: string) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

export function GET() {
  const items = [...allPosts].sort((a, b) => Date.parse(b.date) - Date.parse(a.date)).map(post => {
    const url = canonicalUrlFor('/blog/' + post.slug);
    return `<item>
      <title>${xml(post.title)}</title>
      <link>${xml(url)}</link>
      <guid isPermaLink="true">${xml(url)}</guid>
      <category>${xml(post.category)}</category>
      <pubDate>${new Date(post.date + ' UTC').toUTCString()}</pubDate>
      <description>${xml(post.excerpt)}</description>
    </item>`;
  });
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>PaperPe trading guides</title>
    <link>${canonicalUrlFor('/blog')}</link>
    <description>English and Hindi guides to Indian markets and paper trading.</description>
    <atom:link href="${canonicalUrlFor('/feed.xml')}" rel="self" type="application/rss+xml" />
    ${items.join('\n')}
  </channel>
</rss>`, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}
