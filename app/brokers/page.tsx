'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Check, Star, Gift, ExternalLink, ChevronDown, TrendingUp } from 'lucide-react';

const brokers = [
  {
    name: 'Zerodha',
    logo: '🟢',
    tagline: "India's #1 Discount Broker",
    rating: 4.8,
    users: '1.5Cr+',
    equity: '₹0',
    fno: '₹20/order',
    accountFee: '₹200',
    features: ['Kite - Clean execution terminal', 'Varsity - Free market education', 'Console - Tax & P&L analytics', 'Coin - Direct Mutual Funds'],
    pros: ['Fast order execution', 'Reliable charts & UI', 'Huge ecosystem'],
    cons: ['No research tips', 'Ticket-based support'],
    best: 'Best Overall',
    link: 'https://zerodha.com/open-account?c=PAPERPE',
  },
  {
    name: 'Groww',
    logo: '🟠',
    tagline: 'Simplest Investment App',
    rating: 4.6,
    users: '8Cr+',
    equity: '₹0',
    fno: '₹20/order',
    accountFee: '₹0',
    features: ['Streamlined mobile UI', 'Stocks + MF + F&O', 'UPI instant funding', 'IPO applications'],
    pros: ['Zero account opening fee', 'Great for beginners', 'All-in-one app'],
    cons: ['Fewer pro F&O tools', 'Basic desktop layouts'],
    best: 'Best for Beginners',
    link: 'https://groww.in/open-demat-account?ref=PAPERPE',
  },
  {
    name: 'Angel One',
    logo: '🔵',
    tagline: 'Smart Money with APIs',
    rating: 4.5,
    users: '2Cr+',
    equity: '₹0',
    fno: '₹20/order',
    accountFee: '₹0',
    features: ['ARQ Prime insights', 'SmartAPI for algo trading', 'Free research reports', 'Margin pledge against shares'],
    pros: ['Strong algo API', 'Zero opening fee', 'Advisory tools'],
    cons: ['Busy mobile UI', 'Occasional latency'],
    best: 'Best for Algo',
    link: 'https://www.angelone.in/open-demat-account?ref=PAPERPE',
  },
  {
    name: 'Upstox',
    logo: '🟣',
    tagline: 'Trade with TradingView',
    rating: 4.4,
    users: '1Cr+',
    equity: '₹0',
    fno: '₹20/order',
    accountFee: '₹0',
    features: ['TradingView charts', 'Options chain view', 'Strategy builder', 'API access'],
    pros: ['TradingView integration', 'Clean option chain', 'Fast execution'],
    cons: ['Support delays at peak hours', 'Occasional mobile lag'],
    best: 'Best Charts',
    link: 'https://upstox.com/open-account/?ref=PAPERPE',
  },
  {
    name: 'Dhan',
    logo: '⚫',
    tagline: 'Built for Active F&O Traders',
    rating: 4.6,
    users: '30L+',
    equity: '₹0',
    fno: '₹20/order',
    accountFee: '₹0',
    features: ['Options Trader web & app', 'Lightning fast execution', 'Trade directly from charts', 'TradingView webhook alerts'],
    pros: ['Purpose-built for F&O', 'Great UX', 'Fast margin pledging'],
    cons: ['Newer brand', 'Smaller community'],
    best: 'Best for Options',
    link: 'https://dhan.co/open-account/?ref=PAPERPE',
  },
  {
    name: '5Paisa',
    logo: '🔴',
    tagline: 'Low Flat Brokerage',
    rating: 4.2,
    users: '50L+',
    equity: '₹0',
    fno: '₹10–₹20',
    accountFee: '₹0',
    features: ['Low flat brokerage tiers', 'Robo advisory', 'Basket orders', 'Margin funding'],
    pros: ['Low cost for high volume', 'Quick onboarding', 'Margin facility'],
    cons: ['Basic interface', 'Average charting'],
    best: 'Low Cost',
    link: 'https://www.5paisa.com/open-demat-account?ref=PAPERPE',
  },
];

export default function BrokersPage() {
  const [expanded, setExpanded] = useState<string | null>(null);

  return (
    <div className="min-h-screen bg-theme-soft text-theme-ink">
      <section className="border-b border-theme-border bg-theme-bg px-6 py-16">
        <div className="mx-auto max-w-4xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#0d0f0d] px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#CCFF00] dark:border dark:border-[#CCFF00]/30 dark:bg-[#CCFF00]/15 dark:text-[#CCFF00]">
            <TrendingUp className="h-3.5 w-3.5" /> Ready for Live Markets?
          </div>
          <h1 className="rh-serif mt-5 text-4xl font-normal md:text-5xl">Compare India’s Top Brokers</h1>
          <p className="mx-auto mt-4 max-w-2xl text-[17px] leading-7 text-theme-muted">
            Once your paper trading journal proves consistency, compare transparent equity &amp; F&amp;O charges across major SEBI-registered brokers.
          </p>
        </div>
      </section>

      <section className="border-b border-theme-border bg-theme-bg px-6 py-14">
        <div className="mx-auto max-w-6xl">
          <h2 className="rh-serif mb-8 text-center text-3xl font-normal">Quick Comparison</h2>
          <div className="rh-surface-panel overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-theme-border bg-theme-soft text-xs uppercase tracking-wider text-theme-muted">
                  <th className="px-4 py-4 text-left">Broker</th>
                  <th className="px-4 py-4 text-center">Rating</th>
                  <th className="px-4 py-4 text-center">Users</th>
                  <th className="px-4 py-4 text-center">Equity</th>
                  <th className="px-4 py-4 text-center">F&amp;O</th>
                  <th className="px-4 py-4 text-center">Account Fee</th>
                  <th className="px-4 py-4 text-center">Highlight</th>
                  <th className="px-4 py-4 text-right" />
                </tr>
              </thead>
              <tbody className="divide-y divide-theme-border">
                {brokers.map((broker) => (
                  <tr key={broker.name} className="hover:bg-theme-soft">
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <span className="text-xl">{broker.logo}</span>
                        <div>
                          <p className="font-semibold">{broker.name}</p>
                          <p className="text-xs text-theme-muted">{broker.tagline}</p>
                        </div>
                      </div>
                    </td>
                    <td className="rh-mono px-4 py-4 text-center font-semibold">
                      <span className="inline-flex items-center gap-1">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> {broker.rating}
                      </span>
                    </td>
                    <td className="rh-mono px-4 py-4 text-center text-theme-muted">{broker.users}</td>
                    <td className="rh-mono px-4 py-4 text-center font-semibold text-[#009E04] dark:text-[#00C805]">{broker.equity}</td>
                    <td className="rh-mono px-4 py-4 text-center">{broker.fno}</td>
                    <td className="rh-mono px-4 py-4 text-center">{broker.accountFee}</td>
                    <td className="px-4 py-4 text-center">
                      <span className="rounded-full bg-[#0d0f0d] px-3 py-1 text-[11px] font-semibold text-[#CCFF00] dark:bg-[#CCFF00]/15">
                        {broker.best}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-right">
                      <a
                        href={broker.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rh-pill-dark px-4 py-2 text-xs"
                      >
                        Visit <ExternalLink className="h-3 w-3" />
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="px-6 py-14">
        <div className="mx-auto max-w-6xl space-y-4">
          <h2 className="rh-serif mb-6 text-3xl font-normal">Detailed Breakdowns</h2>
          {brokers.map((broker) => (
            <div key={broker.name} className="rh-surface-panel overflow-hidden p-6">
              <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                <div className="flex items-center gap-4">
                  <span className="text-3xl">{broker.logo}</span>
                  <div>
                    <div className="flex items-center gap-3">
                      <h3 className="text-xl font-semibold">{broker.name}</h3>
                      <span className="rounded-full bg-theme-soft px-3 py-0.5 text-xs font-semibold text-[#008f04] dark:text-[#CCFF00]">
                        {broker.best}
                      </span>
                    </div>
                    <p className="text-sm text-theme-muted">{broker.tagline}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="rh-mono flex items-center justify-end gap-1 font-semibold">
                      <Star className="h-4 w-4 fill-amber-400 text-amber-400" /> {broker.rating}
                    </p>
                    <p className="text-xs text-theme-muted">{broker.users} users</p>
                  </div>
                  <a href={broker.link} target="_blank" rel="noopener noreferrer" className="rh-pill-dark px-5 py-2.5 text-xs">
                    Open Account <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>

              <button
                onClick={() => setExpanded(expanded === broker.name ? null : broker.name)}
                className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#008f04] dark:text-[#CCFF00]"
              >
                {expanded === broker.name ? 'Hide details' : 'Show pros, cons & features'}
                <ChevronDown className={`h-4 w-4 transition-transform ${expanded === broker.name ? 'rotate-180' : ''}`} />
              </button>

              {expanded === broker.name && (
                <div className="mt-5 grid gap-6 border-t border-theme-border pt-5 md:grid-cols-3">
                  <div>
                    <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-theme-muted">Key Features</h4>
                    <ul className="space-y-2 text-sm">
                      {broker.features.map((f) => (
                        <li key={f} className="flex items-start gap-2">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#009E04] dark:text-[#00C805]" /> {f}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-theme-muted">Pros</h4>
                    <ul className="space-y-2 text-sm">
                      {broker.pros.map((p) => (
                        <li key={p} className="flex items-start gap-2">
                          <span className="font-semibold text-[#009E04] dark:text-[#00C805]">+</span> {p}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-theme-muted">Cons</h4>
                    <ul className="space-y-2 text-sm">
                      {broker.cons.map((c) => (
                        <li key={c} className="flex items-start gap-2">
                          <span className="font-semibold text-[#e04400] dark:text-[#FF5000]">−</span> {c}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      <section className="px-6 pb-16">
        <div className="rh-surface-panel mx-auto max-w-3xl p-8 text-center">
          <Gift className="mx-auto mb-3 h-10 w-10 text-[#009E04] dark:text-[#CCFF00]" />
          <h2 className="rh-serif text-3xl font-normal">Not ready to fund a real account?</h2>
          <p className="mt-2 text-sm text-theme-muted">
            Stay on PaperPe until your practice win rate is proven. Affiliate links do not affect our comparisons.
          </p>
          <Link href="/dashboard" className="rh-pill-dark mt-6">
            Continue Practicing <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
