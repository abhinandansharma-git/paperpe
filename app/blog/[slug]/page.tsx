import ShareResource from '@/components/ShareResource';
import Link from 'next/link';
import { Clock, Tag, ArrowRight, ChevronRight, TrendingUp } from 'lucide-react';
import { getPostBySlug, allPosts } from '../posts';
import { notFound } from 'next/navigation';
import PaperPeProofBand, { type SeoFaqItem } from '@/components/seo/PaperPeProofBand';

const BLOG_RESOURCES: Record<
  string,
  { heading: string; summary: string; toolHref: string; toolLabel: string; faqs: SeoFaqItem[] }
> = {
  'mcx-gold-trading-guide': {
    heading: 'Practice MCX Gold & GOLDM Trading Risk-Free (₹0 Forever)',
    summary:
      'Test GOLD and GOLDM US-session volatility (5:00 PM–11:30 PM IST) with ₹10,00,000 virtual capital and exact MCX tick-size math—without paying monthly simulator fees.',
    toolHref: '/tools/mcx-tick',
    toolLabel: 'Open MCX Gold Tick & Margin Tool',
    faqs: [
      {
        q: 'Which is better for beginners on MCX: GOLD (1 kg) or GOLDM (100g)?',
        a: 'GOLDM (100 grams) is 10x smaller than the standard 1 kg GOLD contract, making margin requirements (~₹45,000–₹55,000 range depending on SEBI/MCX volatility) far safer for retail position sizing.',
      },
      {
        q: 'Where can I practice MCX Gold paper trading free in India?',
        a: 'PaperPe supports free MCX commodity simulation (GOLDM, CRUDEOILM, SILVERM) at ₹0 forever with ₹10,00,000 virtual capital and dedicated MCX Tick & SPAN margin calculators.',
      },
    ],
  },
  'mcx-trading-beginners': {
    heading: 'Simulate MCX Gold, Crude Oil & Silver Free Before Risking Real ₹',
    summary:
      'Compare PaperPe’s ₹0 Forever NSE + MCX virtual desk and tick calculators against recurring-fee Indian simulators before trading Wednesday US inventory spikes.',
    toolHref: '/tools/mcx-tick',
    toolLabel: 'Calculate MCX Gold & Crude P&L',
    faqs: [
      {
        q: 'Does PaperPe support MCX commodities in free paper trading?',
        a: 'Yes—PaperPe covers both NSE Index F&O (NIFTY, BANKNIFTY) and MCX evening commodities (GOLDM, CRUDEOILM, SILVERM) free at ₹0 with ₹10 lakh virtual capital.',
      },
      {
        q: 'What is the safest position size for MCX Crude Oil or GoldM beginners?',
        a: 'Cap max stop-loss risk at 1%–2% of trading capital per setup and calculate exact rupee-per-point exposure in PaperPe’s MCX Tick Calculator before entry.',
      },
    ],
  },
  'nifty-options-trading': {
    heading: 'Practice NIFTY 50 Options Trading Free (₹0 Simulator + Greeks)',
    summary:
      'Learn Calls, Puts, Theta decay, Live PCR, Max Pain, and 1% Lot Sizing in one place—₹0 forever vs paid trials.',
    toolHref: '/calculator',
    toolLabel: 'Open Free Option Greeks Calculator',
    faqs: [
      {
        q: 'How much money is needed to practice NIFTY options on PaperPe?',
        a: '₹0. PaperPe provides ₹10,00,000 in virtual capital for NIFTY, BANKNIFTY, and MCX practice without KYC, PAN, or trial expiration.',
      },
      {
        q: 'Why should beginners check India VIX and Theta before buying weekly CE/PE?',
        a: 'Time value collapses rapidly in the final 48 hours before expiry, and post-event IV drops can turn directional option buyers red unless the move beats VIX expectations.',
      },
    ],
  },
  'iron-condor-strategy-india': {
    heading: 'Test Defined-Risk NIFTY Iron Condors Free Without Unlimited Loss',
    summary:
      'Simulate 4-leg Iron Condor payoffs, check India VIX regimes (<15), and inspect live Max Pain OI walls on PaperPe at ₹0 forever.',
    toolHref: '/options-pl-calculator',
    toolLabel: 'Open Options Payoff Matrix',
    faqs: [
      {
        q: 'When should Indian options traders avoid setting up an Iron Condor?',
        a: 'Avoid short Iron Condors when India VIX spikes above 18 or right before high-volatility events such as RBI MPC, Union Budget, or US FOMC announcements.',
      },
      {
        q: 'What is the margin benefit of hedging Iron Condor wings on NSE?',
        a: 'Buying protective OTM Call and Put wings caps tail risk and cuts SEBI SPAN + Exposure margin substantially compared to naked short Strangles.',
      },
    ],
  },
};

interface PageProps {
  params: { slug: string };
}

function formatInline(text: string): string {
  return text
    .replace(
      /\[([^\]]+)\]\((https?:\/\/[^\s)]+|\/[^\s)]*)\)/g,
      '<a href="$2" style="color:var(--rh-accent);font-weight:600;text-decoration:underline">$1</a>'
    )
    .replace(/\*\*(.+?)\*\*/g, '<strong style="color:var(--rh-ink);font-weight:700">$1</strong>')
    .replace(/\*(.+?)\*/g, '<em style="color:var(--rh-muted)">$1</em>')
    .replace(
      /`(.+?)`/g,
      '<code style="background:var(--rh-bg-soft);color:var(--rh-ink);border:1px solid var(--rh-border);padding:2px 7px;border-radius:6px;font-size:0.88em;font-family:var(--font-mono),monospace">$1</code>'
    );
}

function renderContent(content: string) {
  const lines = content.trim().split('\n');
  const elements: JSX.Element[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i].trim();
    if (!line) {
      i++;
      continue;
    }

    if (line.startsWith('## ')) {
      elements.push(
        <h2
          key={i}
          id={line.slice(3).toLowerCase().replace(/[^a-z0-9\u0900-\u097f]+/g, '-').replace(/^-|-$/g, '')}
          className="rh-serif mb-4 mt-12 border-b border-theme-border pb-3 text-3xl font-normal text-theme-ink"
        >
          {line.replace('## ', '')}
        </h2>
      );
      i++;
      continue;
    }

    if (line.startsWith('### ')) {
      elements.push(
        <h3 key={i} className="mb-3 mt-8 text-xl font-semibold text-theme-ink">
          {line.replace('### ', '')}
        </h3>
      );
      i++;
      continue;
    }

    if (line.startsWith('**') && line.endsWith('**') && !line.slice(2, -2).includes('**')) {
      elements.push(
        <p key={i} className="mb-2 mt-6 text-sm font-semibold uppercase tracking-wider text-[#009E04] dark:text-[#CCFF00]">
          {line.slice(2, -2)}
        </p>
      );
      i++;
      continue;
    }

    if (line.startsWith('|')) {
      const tableLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        tableLines.push(lines[i].trim());
        i++;
      }
      const headers = tableLines[0]
        .split('|')
        .filter((c) => c.trim())
        .map((c) => c.trim());
      const rows = tableLines.slice(2).map((r) =>
        r
          .split('|')
          .filter((c) => c.trim())
          .map((c) => c.trim())
      );

      elements.push(
        <div key={`table-${i}`} className="my-7 overflow-x-auto rounded-2xl border border-theme-border bg-theme-card">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-theme-border bg-theme-soft">
                {headers.map((h, hi) => (
                  <th
                    scope="col"
                    key={hi}
                    className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-theme-ink"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-theme-border">
              {rows.map((row, ri) => (
                <tr key={ri}>
                  {row.map((cell, ci) => (
                    <td
                      key={ci}
                      className="px-4 py-3 text-theme-muted"
                      dangerouslySetInnerHTML={{ __html: formatInline(cell) }}
                    />
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    if (line.startsWith('- ')) {
      const listItems: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('- ')) {
        listItems.push(lines[i].trim().replace(/^- /, ''));
        i++;
      }
      elements.push(
        <ul key={`ul-${i}`} className="my-4 space-y-2.5">
          {listItems.map((item, li) => (
            <li key={li} className="flex items-start gap-3 text-[16px] leading-7 text-theme-muted">
              <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#00C805]" />
              <span dangerouslySetInnerHTML={{ __html: formatInline(item) }} />
            </li>
          ))}
        </ul>
      );
      continue;
    }

    if (/^\d+\./.test(line)) {
      const listItems: string[] = [];
      while (i < lines.length && /^\d+\./.test(lines[i].trim())) {
        listItems.push(lines[i].trim().replace(/^\d+\.\s*/, ''));
        i++;
      }
      elements.push(
        <ol key={`ol-${i}`} className="my-4 space-y-3">
          {listItems.map((item, li) => (
            <li key={li} className="flex items-start gap-3 text-[16px] leading-7 text-theme-muted">
              <span className="rh-mono mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0d0f0d] text-xs font-semibold text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black">
                {li + 1}
              </span>
              <span dangerouslySetInnerHTML={{ __html: formatInline(item) }} />
            </li>
          ))}
        </ol>
      );
      continue;
    }

    elements.push(
      <p
        key={i}
        className="my-4 text-[17px] leading-8 text-theme-muted"
        dangerouslySetInnerHTML={{ __html: formatInline(line) }}
      />
    );
    i++;
  }

  return elements;
}

export default function BlogPostPage({ params }: PageProps) {
  const post = getPostBySlug(params.slug);
  if (!post) notFound();

  const language = post.category === 'Hindi' ? 'hi-IN' : 'en-IN';
  const related = allPosts.filter((p) => p.slug !== post.slug && p.category === post.category).slice(0, 2);
  const others = allPosts.filter((p) => p.slug !== post.slug && p.category !== post.category).slice(0, 2 - related.length);
  const relatedPosts = [...related, ...others].slice(0, 2);
  const seoBand = BLOG_RESOURCES[post.slug];

  return (
    <div className="min-h-screen bg-theme-bg text-theme-ink transition-colors">
      <section className="border-b border-theme-border bg-theme-soft px-6 py-16 text-theme-ink md:py-20">
        <div className="mx-auto max-w-3xl">
          <div className="mb-6 flex flex-wrap items-center gap-2 text-xs text-theme-muted">
            <Link href="/" className="hover:text-theme-ink">
              Home
            </Link>
            <ChevronRight className="h-3 w-3" />
            <Link href="/blog" className="hover:text-theme-ink">
              Blog
            </Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-theme-ink">{post.category}</span>
          </div>

          <div className="mb-5 flex flex-wrap items-center gap-3 text-xs">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0d0f0d] px-3 py-1 font-semibold text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black">
              <Tag className="h-3 w-3" /> {post.category}
            </span>
            <span className="flex items-center gap-1 text-theme-muted">
              <Clock className="h-3.5 w-3.5" /> {post.readTime} read
            </span>
            <time className="text-theme-muted" dateTime={new Date(post.date + ' UTC').toISOString().slice(0, 10)}>{post.date}</time>
          </div>

          <h1 lang={language} className="rh-serif text-4xl font-normal leading-[1.06] text-theme-ink md:text-5xl">
            {post.title}
          </h1>
          <p className="mt-4 text-xs text-theme-muted">
            By{' '}
            <Link href="/about" className="font-semibold text-theme-ink underline decoration-theme-border underline-offset-4 hover:text-[#009E04] dark:hover:text-[#CCFF00]">
              Abhinandan Sharma
            </Link>{' '}
            · PaperPe Research Desk · Educational Simulator Guide (Not SEBI investment advice)
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-3xl px-6 py-12">
        <div lang={language} className="mb-8 rounded-2xl border border-theme-border bg-theme-card p-5">
          <p className="rh-kicker">{language === 'hi-IN' ? 'संक्षेप में' : 'Quick answer'}</p>
          <p className="mt-1.5 text-sm leading-6 text-theme-ink">{post.excerpt}</p>
        </div>

        <div className="mb-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-theme-border bg-theme-soft px-5 py-4">
          <div className="flex items-center gap-2.5 text-sm text-theme-muted">
            <TrendingUp className="h-4 w-4 text-[#009E04] dark:text-[#CCFF00]" />
            <span>
              Practice this concept with <strong className="text-theme-ink">₹10 Lakh virtual capital</strong>
            </span>
          </div>
          <Link href="/signup" className="rh-pill-dark px-4 py-2 text-xs">
            Start Free <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <article lang={language}>{renderContent(post.content)}</article>

        <div className="mt-10 border-y border-theme-border py-5">
          <ShareResource path={'/blog/' + post.slug} title={post.title} />
          <Link href="/connect" className="mt-4 inline-block text-sm underline underline-offset-4">Follow PaperPe for more lessons</Link>
        </div>

        {seoBand ? (
          <PaperPeProofBand
            focusHeading={seoBand.heading}
            focusSummary={seoBand.summary}
            primaryToolHref={seoBand.toolHref}
            primaryToolLabel={seoBand.toolLabel}
            faqs={seoBand.faqs}
          />
        ) : null}

        <div className="mt-14 rounded-[2rem] border border-theme-border bg-theme-soft p-10 text-center text-theme-ink">
          <span className="rh-kicker inline-block rounded-full bg-[#00C805]/10 px-3.5 py-1 dark:bg-[#CCFF00]/15">
            Apply What You Learned
          </span>
          <h2 className="rh-serif mt-4 text-3xl font-normal text-theme-ink md:text-4xl">
            Simulate these setups risk-free
          </h2>
          <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-theme-muted">
            PaperPe gives you ₹10 Lakh virtual capital for NIFTY, BANKNIFTY, and MCX with zero financial risk.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link href="/trade" className="rh-pill-dark">
              Open Free Paper Desk <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="https://t.me/paperpe_in"
              target="_blank"
              rel="noopener noreferrer"
              className="rh-pill-outline-light"
            >
              Join @paperpe_in Telegram
            </a>
            <Link href="/blog" className="rh-pill-outline-light">
              More Guides
            </Link>
          </div>
        </div>

        {relatedPosts.length > 0 && (
          <div className="mt-14">
            <h3 className="rh-serif mb-5 text-2xl font-normal text-theme-ink">Keep Reading</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              {relatedPosts.map((rel) => (
                <Link key={rel.slug} href={`/blog/${rel.slug}`} className="rh-card-light p-5">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#009E04] dark:text-[#CCFF00]">
                    {rel.category}
                  </span>
                  <h4 className="mt-1.5 font-semibold text-theme-ink">{rel.title}</h4>
                  <p className="mt-2 line-clamp-2 text-xs leading-5 text-theme-muted">{rel.excerpt}</p>
                </Link>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
