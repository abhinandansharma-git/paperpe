'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Clock, TrendingUp, TrendingDown, Zap, Globe, BarChart2 } from 'lucide-react';

const marketBrief = [
  { label: 'NIFTY 50', value: '24,352', change: 0.85 },
  { label: 'BANKNIFTY', value: '52,180', change: -0.32 },
  { label: 'SENSEX', value: '80,140', change: 0.72 },
  { label: 'INDIA VIX', value: '14.2', change: -5.2 },
];

const topNews = [
  { id: 1, time: '2 min ago', title: 'RBI keeps repo rate unchanged at 6.5% with neutral policy stance', source: 'ET', impact: 'positive', sector: 'Banking', summary: 'The central bank maintained status quo on rates while noting steady domestic growth. Private banks rallied post announcement.' },
  { id: 2, time: '15 min ago', title: 'Reliance Industries schedules quarterly earnings release', source: 'CNBC', impact: 'neutral', sector: 'Energy', summary: 'Desk analysts monitor retail and telecom ARPU trajectory alongside refining margins.' },
  { id: 3, time: '32 min ago', title: 'US equity benchmarks hold near highs on softer inflation print', source: 'Bloomberg', impact: 'positive', sector: 'Global', summary: 'S&P 500 and Nasdaq gains provide constructive overnight cues for GIFT NIFTY.' },
  { id: 4, time: '1 hr ago', title: 'IT heavyweights consolidate as USD/INR eases from weekly peak', source: 'Mint', impact: 'negative', sector: 'IT', summary: 'TCS, Infosys, and Wipro trade 1–1.8% lower on currency headwinds.' },
  { id: 5, time: '2 hr ago', title: 'Auto wholesale dispatches beat street estimates by 12% YoY', source: 'BS', impact: 'positive', sector: 'Auto', summary: 'SUV volume expansion lifts auto index leadership into afternoon trade.' },
];

const sectorMovers = [
  { name: 'Banking', change: 1.8, top: 'HDFCBANK +2.3%' },
  { name: 'Auto', change: 1.2, top: 'MARUTI +3.1%' },
  { name: 'Metals', change: 0.9, top: 'TATASTEEL +2.8%' },
  { name: 'IT', change: -1.4, top: 'TCS -1.8%' },
  { name: 'Pharma', change: -0.6, top: 'SUNPHARMA -1.2%' },
];

const upcomingEvents = [
  { date: 'Today', event: 'RBI Policy Decision', time: '10:00 AM' },
  { date: 'Mar 5', event: 'NIFTY Monthly Expiry', time: '3:30 PM' },
  { date: 'Mar 8', event: 'US Payrolls Report', time: '7:00 PM' },
  { date: 'Mar 12', event: 'CPI Inflation Print', time: '5:30 PM' },
];

export default function NewsPage() {
  const [filter, setFilter] = useState('All');

  const visibleNews =
    filter === 'All'
      ? topNews
      : filter === 'Global'
        ? topNews.filter((n) => n.sector === 'Global')
        : topNews.filter((n) => n.sector !== 'Global');

  return (
    <div className="min-h-screen bg-theme-soft text-theme-ink">
      <section className="border-b border-theme-border bg-theme-bg px-6 py-12">
        <div className="mx-auto max-w-7xl">
          <p className="rh-kicker">Market Pulse</p>
          <h1 className="rh-serif mt-2 text-3xl font-normal md:text-5xl">Market News &amp; Brief</h1>
          <p className="mt-2 text-sm text-theme-muted">
            Track macro catalysts, RBI commentary, and sector rotation shaping Indian derivatives.
          </p>

          <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
            {marketBrief.map((item) => (
              <div key={item.label} className="rounded-2xl border border-theme-border bg-theme-soft p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-theme-muted">{item.label}</p>
                <div className="mt-2 flex items-end justify-between">
                  <span className="rh-mono text-2xl font-semibold">{item.value}</span>
                  <span
                    className={`rh-mono flex items-center gap-0.5 text-xs font-semibold ${
                      item.change >= 0 ? 'text-[#009E04] dark:text-[#00C805]' : 'text-[#e04400] dark:text-[#FF5000]'
                    }`}
                  >
                    {item.change >= 0 ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
                    {item.change >= 0 ? '+' : ''}
                    {item.change}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-6 py-10">
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 text-lg font-semibold">
                <Zap className="h-4 w-4 text-[#009E04] dark:text-[#CCFF00]" /> Latest Wire
              </h2>
              <div className="flex gap-2">
                {['All', 'India', 'Global'].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setFilter(tab)}
                    className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                      filter === tab
                        ? 'bg-[#0d0f0d] text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black'
                        : 'border border-theme-border bg-theme-card text-theme-muted'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            {visibleNews.map((news) => (
              <article key={news.id} className="rh-surface-panel p-6">
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`h-2 w-2 rounded-full ${
                        news.impact === 'positive'
                          ? 'bg-[#00C805]'
                          : news.impact === 'negative'
                            ? 'bg-[#FF5000]'
                            : 'bg-neutral-400'
                      }`}
                    />
                    <span className="rounded-full bg-theme-soft px-2.5 py-0.5 text-xs font-semibold">
                      {news.sector}
                    </span>
                    <span className="flex items-center gap-1 text-xs text-theme-muted">
                      <Clock className="h-3 w-3" /> {news.time}
                    </span>
                  </div>
                  <span className="text-xs font-medium text-theme-muted">{news.source}</span>
                </div>
                <h3 className="text-lg font-semibold">{news.title}</h3>
                <p className="mt-2 text-sm leading-6 text-theme-muted">{news.summary}</p>
              </article>
            ))}
          </div>

          <div className="space-y-6">
            <div className="rh-surface-panel p-6">
              <h3 className="flex items-center gap-2 text-base font-semibold">
                <BarChart2 className="h-4 w-4 text-[#009E04] dark:text-[#CCFF00]" /> Sector Performance
              </h3>
              <div className="mt-4 space-y-3">
                {sectorMovers.map((sector) => (
                  <div key={sector.name} className="flex items-center justify-between border-b border-theme-border pb-2.5 last:border-none last:pb-0">
                    <span className="text-sm font-medium">{sector.name}</span>
                    <div className="text-right">
                      <p className={`rh-mono text-sm font-semibold ${sector.change >= 0 ? 'text-[#009E04] dark:text-[#00C805]' : 'text-[#e04400] dark:text-[#FF5000]'}`}>
                        {sector.change >= 0 ? '+' : ''}
                        {sector.change}%
                      </p>
                      <p className="rh-mono text-[11px] text-theme-muted">{sector.top}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rh-surface-panel p-6">
              <h3 className="flex items-center gap-2 text-base font-semibold">
                <Globe className="h-4 w-4 text-[#009E04] dark:text-[#CCFF00]" /> Upcoming Catalysts
              </h3>
              <div className="mt-4 space-y-3">
                {upcomingEvents.map((ev) => (
                  <div key={ev.event} className="flex items-start justify-between gap-3 text-sm">
                    <span className="rh-mono rounded-full bg-theme-soft px-2.5 py-0.5 text-xs font-semibold">
                      {ev.date}
                    </span>
                    <div className="flex-1 text-right">
                      <p className="font-medium">{ev.event}</p>
                      {ev.time !== '-' && <p className="text-xs text-theme-muted">{ev.time}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rh-surface-panel p-6">
              <p className="rh-kicker">Macro Calendar</p>
              <h3 className="rh-serif mt-2 text-2xl">Plan around RBI &amp; FOMC dates</h3>
              <p className="mt-2 text-xs leading-5 text-theme-muted">
                Inspect every high-impact event date before placing directional options trades.
              </p>
              <Link href="/events" className="rh-pill-dark mt-5 w-full text-xs">
                Open Events Calendar
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
