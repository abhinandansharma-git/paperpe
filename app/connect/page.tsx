import Link from 'next/link';
import { ArrowUpRight, Rss } from 'lucide-react';
import { profiles } from '@/lib/social/profiles';
import { buildRouteMetadata, canonicalUrlFor } from '@/lib/seo/catalog';
import ShareResource from '@/components/ShareResource';
import JsonLd from '@/components/JsonLd';

export const metadata = buildRouteMetadata('/connect');

const resources = [
  ['/trade', 'Try a paper trade', 'Practice with ₹10 lakh in virtual funds'],
  ['/tools', 'Find a calculator', 'Check brokerage, payoff, SIP and more'],
  ['/learn', 'Start a free lesson', 'Step through examples in the Academy'],
  ['/blog/paper-trading-kya-hai', 'हिंदी में सीखें', 'पेपर ट्रेडिंग कैसे शुरू करें?'],
];

export default function ConnectPage() {
  return (
    <main className="mx-auto max-w-3xl px-5 py-12 text-theme-ink">
      <JsonLd data={{
        '@context': 'https://schema.org', '@type': 'CollectionPage',
        name: 'PaperPe social channels and practice tools', url: canonicalUrlFor('/connect'),
        about: { '@id': canonicalUrlFor('/#organization') },
        mainEntity: { '@type': 'ItemList', itemListElement: profiles.map((p, i) => ({
          '@type': 'ListItem', position: i + 1, name: p.name, url: p.url,
        })) },
      }} />
      <p className="rh-kicker">PaperPe · India</p>
      <h1 className="rh-serif mt-3 text-4xl sm:text-5xl">Follow PaperPe</h1>
      <p className="mt-3 leading-7 text-theme-muted">Find a lesson you saw on social media, try the numbers yourself, or follow the next one.</p>
      <div className="mt-7 grid gap-3 sm:grid-cols-2">
        {resources.map(([href, label, detail], i) => (
          <Link key={href} href={href} lang={i === 3 ? 'hi-IN' : 'en-IN'} className={`rounded-2xl border border-theme-border p-4 transition hover:border-theme-ink ${i === 0 ? 'bg-[#CCFF00] text-black' : 'bg-theme-soft'}`}>
            <span className="flex items-center justify-between font-semibold">{label}<ArrowUpRight size={18} /></span>
            <span className="mt-1 block text-sm opacity-80">{detail}</span>
          </Link>
        ))}
      </div>
      <h2 className="rh-serif mb-2 mt-10 text-3xl">Social channels</h2>
      <div className="divide-y divide-theme-border">
        {profiles.map(p => (
          <a key={p.id} href={p.url} target="_blank" rel="me noopener noreferrer" className="flex items-center justify-between gap-3 py-4 hover:underline">
            <div>
              <strong>{p.name}</strong> <span className="rh-mono ml-2 text-xs text-theme-muted">{p.handle}</span>
              <p className="mt-1 text-sm text-theme-muted">{p.note}</p>
            </div>
            <ArrowUpRight className="shrink-0" size={18} />
          </a>
        ))}
      </div>
      <div className="mb-7 flex flex-wrap gap-5 border-t border-theme-border py-5 text-sm">
        <a className="flex items-center gap-2" href="/feed.xml"><Rss size={16} /> Guide RSS</a>
        <a className="flex items-center gap-2" href="/api/social/rss"><Rss size={16} /> Social RSS</a>
        <Link href="/contact" className="underline">Contact the team</Link>
      </div>
      <ShareResource path="/connect" title="PaperPe guides, free tools and social channels" />
    </main>
  );
}
