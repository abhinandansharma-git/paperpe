import Link from 'next/link';
import { ArrowUpRight, CheckCircle2, ShieldCheck, Camera, MessageSquareQuote, HelpCircle } from 'lucide-react';

export interface SeoFaqItem {
  q: string;
  a: string;
}

interface PaperPeProofBandProps {
  focusHeading: string;
  focusSummary: string;
  primaryToolHref?: string;
  primaryToolLabel?: string;
  faqs?: SeoFaqItem[];
}

const PRICING_ROWS = [
  {
    item: 'PaperPe Virtual Trading Desk (NSE F&O + MCX)',
    paperpe: '₹0 Free Forever (₹10L virtual capital)',
    competitors: 'Neostox: 3-day trial then ₹308+/mo · BullishBrush: ₹199/mo',
  },
  {
    item: 'Option Chain Tools (PCR, Max Pain, Greeks BSM, VIX, Sizing)',
    paperpe: '₹0 Free Forever (22 tools · zero login)',
    competitors: 'Sensibull: partner broker required · TradingView NSE live: ₹995+/mo',
  },
  {
    item: 'MCX Tick, SPAN Margin, Brokerage & F&O Tax Calculators',
    paperpe: '₹0 Free Forever (NSE + MCX + Income Tax)',
    competitors: 'AlgoTest backtests: limited weekly credits / ₹499+/mo',
  },
  {
    item: 'Optional TradingView Indicators (Works on Free TradingView)',
    paperpe: 'Fear & Greed ₹499 · OI Pulse ₹999 · Smart S/R ₹999 · ARIA SUPREME ₹2,999 · Bundle ₹3,999 (One-time)',
    competitors: 'Most Indian indicator suites charge recurring monthly/yearly fees',
  },
];

const PRODUCT_PHOTOS = [
  {
    src: '/screenshots/branded/branded_aria-1.jpg',
    alt: 'PaperPe ARIA SUPREME TradingView indicator chart on Indian NSE index setup',
    caption: 'ARIA SUPREME & Smart S/R TradingView Signals (₹2,999 one-time)',
  },
  {
    src: '/screenshots/branded/branded_aria-2.jpg',
    alt: 'PaperPe intraday Smart Money and Open Interest chart analysis screenshot',
    caption: 'Live Intraday Structure, Support/Resistance & Trend Filter',
  },
  {
    src: '/infographics/nse-mcx-support.png',
    alt: 'PaperPe free NSE NIFTY BANKNIFTY F&O and MCX Gold Crude paper trading coverage',
    caption: 'Full NSE F&O & MCX Evening Practice (₹0 Forever)',
  },
  {
    src: '/infographics/why-paper-trade.png',
    alt: 'Why Indian retail traders practice with ₹10,00,000 virtual capital before risking real money',
    caption: 'Risk-Free Practice & 1% Position Sizing Discipline',
  },
];

export default function PaperPeProofBand({
  focusHeading,
  focusSummary,
  primaryToolHref = '/trade',
  primaryToolLabel = 'Practice Free with ₹10L Virtual Capital',
  faqs = [],
}: PaperPeProofBandProps) {
  const faqSchema =
    faqs.length > 0
      ? {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: faqs.map((f) => ({
            '@type': 'Question',
            name: f.q,
            acceptedAnswer: {
              '@type': 'Answer',
              text: f.a,
            },
          })),
        }
      : null;

  return (
    <section className="mt-12 space-y-8 border-t border-theme-border pt-10">
      {faqSchema ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      ) : null}

      {/* 1. Topic Context + Real Pricing Comparison */}
      <div className="rh-surface-panel p-6 md:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <p className="rh-kicker">Transparent Pricing &amp; Methodology</p>
            <h2 className="rh-serif mt-2 text-2xl font-normal text-theme-ink md:text-3xl">
              {focusHeading}
            </h2>
            <p className="mt-2 text-sm leading-6 text-theme-muted">{focusSummary}</p>
          </div>
          <Link href={primaryToolHref} className="rh-pill-dark shrink-0 text-xs">
            <span>{primaryToolLabel}</span>
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 overflow-x-auto rounded-2xl border border-theme-border">
          <table className="w-full min-w-[640px] text-left text-xs">
            <thead>
              <tr className="border-b border-theme-border bg-theme-elevated text-[11px] font-semibold uppercase tracking-wider text-theme-muted">
                <th className="px-4 py-3">PaperPe Feature</th>
                <th className="px-4 py-3">Our Price</th>
                <th className="px-4 py-3">Typical India Alternatives</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-theme-border bg-theme-card">
              {PRICING_ROWS.map((row) => (
                <tr key={row.item}>
                  <td className="px-4 py-3.5 font-semibold text-theme-ink">{row.item}</td>
                  <td className="rh-mono px-4 py-3.5 font-semibold text-[#009E04] dark:text-[#CCFF00]">
                    {row.paperpe}
                  </td>
                  <td className="px-4 py-3.5 text-theme-muted">{row.competitors}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-theme-border bg-theme-elevated px-4 py-3 text-xs text-theme-muted">
          <span className="inline-flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#009E04] dark:text-[#CCFF00]" />
            Educational simulator only (₹10,00,000 virtual capital — zero real-money deposits or SEBI-registered advisory claims).
          </span>
          <Link href="/indicators" className="font-semibold text-[#009E04] hover:underline dark:text-[#CCFF00]">
            View All Indicator Prices (₹499–₹3,999) →
          </Link>
        </div>
      </div>

      {/* 2. Real Product Screenshots & Infographics */}
      <div className="rh-surface-panel p-6 md:p-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="rh-kicker inline-flex items-center gap-1.5">
              <Camera className="h-3.5 w-3.5" /> Real Platform &amp; Chart Visuals
            </p>
            <h3 className="rh-serif mt-1 text-2xl font-normal text-theme-ink">
              Built for NIFTY, BANKNIFTY &amp; MCX India Sessions
            </h3>
          </div>
          <Link href="/indicators" className="text-xs font-semibold text-[#009E04] hover:underline dark:text-[#CCFF00]">
            Explore ARIA SUPREME →
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PRODUCT_PHOTOS.map((photo) => (
            <figure
              key={photo.src}
              className="overflow-hidden rounded-2xl border border-theme-border bg-theme-elevated"
            >
              <img
                src={photo.src}
                alt={photo.alt}
                loading="lazy"
                className="h-44 w-full object-cover"
              />
              <figcaption className="p-3 text-xs leading-5 text-theme-muted">
                {photo.caption}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>

      {/* 3. Verified Community & Feedback Invitation (Zero Fake Reviews) */}
      <div className="rh-surface-panel grid gap-6 p-6 md:grid-cols-12 md:p-8">
        <div className="space-y-3 md:col-span-7">
          <p className="rh-kicker inline-flex items-center gap-1.5">
            <MessageSquareQuote className="h-3.5 w-3.5" /> Verified Platform Footprint &amp; Reviews
          </p>
          <h3 className="rh-serif text-2xl font-normal text-theme-ink">
            Independent, transparent tools with zero paywalled basics.
          </h3>
          <p className="text-sm leading-6 text-theme-muted">
            PaperPe keeps 100% of core learning, the ₹10L virtual trading practice desk, and 22 Indian market calculators free so beginners test setups honestly before opening a demat broker account. We never publish synthetic star ratings or paid reviews.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <a
              href="https://t.me/paperpe_in"
              target="_blank"
              rel="noopener noreferrer"
              className="rh-pill-dark px-4 py-2 text-xs"
            >
              Join @paperpe_in Telegram →
            </a>
            <Link href="/contact" className="rh-pill-outline-light px-4 py-2 text-xs">
              Share Your Verified Trader Review →
            </Link>
            <Link href="/learn" className="rh-pill-outline-light px-4 py-2 text-xs">
              Open PaperPe Academy (18 Lessons) →
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 md:col-span-5">
          {[
            { label: 'Free Tools & Calculators', value: '22', icon: CheckCircle2 },
            { label: 'Virtual Practice Capital', value: '₹10L', icon: ShieldCheck },
            { label: 'Core Tool Pricing', value: '₹0', icon: CheckCircle2 },
            { label: 'SEBI Cash-Contest Risk', value: 'Zero', icon: ShieldCheck },
          ].map((stat) => (
            <div key={stat.label} className="rounded-2xl border border-theme-border bg-theme-elevated p-4">
              <stat.icon className="h-4 w-4 text-[#009E04] dark:text-[#CCFF00]" />
              <p className="rh-mono mt-2 text-xl font-bold text-theme-ink">{stat.value}</p>
              <p className="mt-0.5 text-[11px] text-theme-muted">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* 4. Page-Specific FAQ Accordion */}
      {faqs.length > 0 ? (
        <div className="rh-surface-panel p-6 md:p-8">
          <p className="rh-kicker inline-flex items-center gap-1.5">
            <HelpCircle className="h-3.5 w-3.5" /> Frequently Asked Questions
          </p>
          <div className="mt-4 divide-y divide-theme-border">
            {faqs.map((faq) => (
              <div key={faq.q} className="py-4 first:pt-0 last:pb-0">
                <h4 className="text-sm font-semibold text-theme-ink">{faq.q}</h4>
                <p className="mt-1.5 text-sm leading-6 text-theme-muted">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}
