import { allPosts } from '@/app/blog/posts';
import { ROUTE_SEO, canonicalUrlFor } from './catalog';
import { HOME_FAQS, PAPERPE_FOUNDER, getRouteFaqs } from './schemas';

function link(label: string, path: string) {
  return `- [${label}](${canonicalUrlFor(path)})`;
}

export function buildReference(extended: boolean) {
  const paths = ['/', '/trade', '/pricing', '/learn', '/tools', '/blog', '/options', '/charts', '/indicators', '/about', '/connect', '/contact'];
  const lines = [
    '# PaperPe',
    '',
    `> PaperPe is an educational paper trading simulator for Indian markets, founded by ${PAPERPE_FOUNDER.name}. Orders are simulated and virtual funds have no cash value.`,
    '',
    '## Public resources',
    '',
    ...paths.map(path => {
      const entry = ROUTE_SEO[path];
      return `${link(entry.title.split(' | ')[0], path)} — ${entry.description}`;
    }),
    link('Sitemap', '/sitemap.xml'),
    link('Detailed reference', '/llms-full.txt'),
    '',
    '## Paper trading questions',
    '',
    ...HOME_FAQS.flatMap(({ q, a }) => [`### ${q}`, '', a, '']),
  ];

  if (extended) {
    for (const path of ['/trade', '/options', '/charts', '/learn']) {
      lines.push(`## [${ROUTE_SEO[path].title.split(' | ')[0]}](${canonicalUrlFor(path)})`, '');
      for (const { q, a } of getRouteFaqs(path)) lines.push(`### ${q}`, '', a, '');
    }

    lines.push('## Calculator directory', '', 'Calculator results are estimates based on inputs and assumptions. Check current contract specifications, taxes and broker charges at the source.', '');
    for (const entry of Object.values(ROUTE_SEO)) {
      if (entry.isCalculator && !entry.noindex) lines.push(link(entry.title.split(' | ')[0], entry.path));
    }
    lines.push('', '## Educational articles', '');
    for (const post of allPosts) lines.push(link(post.title, `/blog/${post.slug}`));
  }

  return new Response(lines.join('\n') + '\n', {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
