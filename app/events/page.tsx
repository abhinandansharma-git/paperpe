'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Zap } from 'lucide-react';

interface CalEvent {
  date: string;
  label: string;
  type: 'rbi' | 'fomc' | 'expiry' | 'budget' | 'other';
  impact: 'high' | 'medium' | 'low';
  note?: string;
}

const EVENTS: CalEvent[] = [
  { date: '2026-04-09', label: 'RBI Monetary Policy', type: 'rbi', impact: 'high', note: 'Repo rate decision at 10:00 AM IST' },
  { date: '2026-06-06', label: 'RBI Monetary Policy', type: 'rbi', impact: 'high', note: 'Repo rate decision at 10:00 AM IST' },
  { date: '2026-08-08', label: 'RBI Monetary Policy', type: 'rbi', impact: 'high', note: 'Repo rate decision at 10:00 AM IST' },
  { date: '2026-10-08', label: 'RBI Monetary Policy', type: 'rbi', impact: 'high', note: 'Repo rate decision at 10:00 AM IST' },
  { date: '2026-12-05', label: 'RBI Monetary Policy', type: 'rbi', impact: 'high', note: 'Repo rate decision at 10:00 AM IST' },
  { date: '2026-03-19', label: 'US FOMC Meeting', type: 'fomc', impact: 'high', note: 'Fed rate decision ~2:00 AM IST next day' },
  { date: '2026-05-07', label: 'US FOMC Meeting', type: 'fomc', impact: 'high', note: 'Fed rate decision ~2:00 AM IST next day' },
  { date: '2026-06-18', label: 'US FOMC Meeting', type: 'fomc', impact: 'high', note: 'Fed rate decision ~2:00 AM IST next day' },
  { date: '2026-07-30', label: 'US FOMC Meeting', type: 'fomc', impact: 'high', note: 'Fed rate decision ~2:00 AM IST next day' },
  { date: '2026-09-17', label: 'US FOMC Meeting', type: 'fomc', impact: 'high', note: 'Fed rate decision ~2:00 AM IST next day' },
  { date: '2026-10-29', label: 'US FOMC Meeting', type: 'fomc', impact: 'high', note: 'Fed rate decision ~2:00 AM IST next day' },
  { date: '2026-12-17', label: 'US FOMC Meeting', type: 'fomc', impact: 'high', note: 'Fed rate decision ~2:00 AM IST next day' },
  { date: '2026-03-26', label: 'NIFTY Monthly Expiry', type: 'expiry', impact: 'medium', note: 'Max OI positions roll — expect higher volatility' },
  { date: '2026-04-30', label: 'NIFTY Monthly Expiry', type: 'expiry', impact: 'medium', note: 'Max OI positions roll — expect higher volatility' },
  { date: '2026-05-28', label: 'NIFTY Monthly Expiry', type: 'expiry', impact: 'medium', note: 'Max OI positions roll — expect higher volatility' },
  { date: '2026-06-25', label: 'NIFTY Monthly Expiry', type: 'expiry', impact: 'medium', note: 'Max OI positions roll — expect higher volatility' },
  { date: '2026-07-30', label: 'NIFTY Monthly Expiry', type: 'expiry', impact: 'medium', note: 'Max OI positions roll — expect higher volatility' },
  { date: '2026-08-27', label: 'NIFTY Monthly Expiry', type: 'expiry', impact: 'medium', note: 'Max OI positions roll — expect higher volatility' },
  { date: '2026-09-24', label: 'NIFTY Monthly Expiry', type: 'expiry', impact: 'medium', note: 'Max OI positions roll — expect higher volatility' },
  { date: '2026-10-29', label: 'NIFTY Monthly Expiry', type: 'expiry', impact: 'medium', note: 'Max OI positions roll — expect higher volatility' },
  { date: '2026-11-26', label: 'NIFTY Monthly Expiry', type: 'expiry', impact: 'medium', note: 'Max OI positions roll — expect higher volatility' },
  { date: '2026-12-31', label: 'NIFTY Monthly Expiry', type: 'expiry', impact: 'medium', note: 'Max OI positions roll — expect higher volatility' },
  { date: '2027-02-01', label: 'Union Budget 2027-28', type: 'budget', impact: 'high', note: 'Finance Minister speech starts ~11:00 AM IST' },
  { date: '2026-04-01', label: 'New Financial Year', type: 'other', impact: 'low', note: 'FII/DII repositioning, watch gap opens' },
];

const TYPE_STYLES: Record<CalEvent['type'], { label: string; badge: string }> = {
  rbi: { label: 'RBI', badge: 'bg-[#00C805]/15 text-[#009E04] dark:text-[#00C805]' },
  fomc: { label: 'FOMC', badge: 'bg-[#0d0f0d] text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black' },
  expiry: { label: 'Expiry', badge: 'bg-amber-500/15 text-amber-700 dark:text-amber-400' },
  budget: { label: 'Budget', badge: 'bg-[#FF5000]/15 text-[#e04400] dark:text-[#FF5000]' },
  other: { label: 'Calendar', badge: 'bg-theme-soft text-theme-muted' },
};

const today = new Date().toISOString().split('T')[0];

function daysFromNow(dateStr: string): number {
  const d = new Date(dateStr);
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return Math.ceil((d.getTime() - now.getTime()) / 86400000);
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export default function EventsCalendar() {
  const [filter, setFilter] = useState<'all' | 'rbi' | 'fomc' | 'expiry' | 'budget'>('all');

  const upcoming = EVENTS.filter((e) => e.date >= today)
    .filter((e) => filter === 'all' || e.type === filter)
    .sort((a, b) => a.date.localeCompare(b.date));

  const nextHigh = EVENTS.filter((e) => e.date >= today && e.impact === 'high')
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 3);

  return (
    <div className="min-h-screen bg-theme-soft text-theme-ink">
      <section className="border-b border-theme-border bg-theme-bg px-6 py-14">
        <div className="mx-auto max-w-5xl">
          <p className="rh-kicker">Macro &amp; Expiry Schedule</p>
          <h1 className="rh-serif mt-3 text-4xl font-normal md:text-5xl">F&amp;O Events Calendar 2026</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-theme-muted">
            RBI policy decisions, US FOMC meetings, NIFTY monthly expiries, and Union Budget sessions. Check this before sizing overnight option positions.
          </p>

          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {nextHigh.map((e) => {
              const days = daysFromNow(e.date);
              return (
                <div key={e.date + e.label} className="rounded-2xl border border-theme-border bg-theme-soft p-5">
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-[#0d0f0d] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black">
                      {TYPE_STYLES[e.type].label}
                    </span>
                    <span className={`rh-mono text-xs font-semibold ${days <= 7 ? 'text-[#e04400] dark:text-[#FF5000]' : 'text-theme-muted'}`}>
                      {days === 0 ? 'Today' : days === 1 ? 'Tomorrow' : `${days}d away`}
                    </span>
                  </div>
                  <p className="mt-3 font-semibold">{e.label}</p>
                  <p className="mt-1 text-xs text-theme-muted">{formatDate(e.date)}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-5xl px-6 py-10">
        <div className="mb-6 flex flex-wrap gap-2">
          {(['all', 'rbi', 'fomc', 'expiry', 'budget'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition-all ${
                filter === f
                  ? 'bg-[#0d0f0d] text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black'
                  : 'border border-theme-border bg-theme-card text-theme-muted'
              }`}
            >
              {f === 'all'
                ? 'All Events'
                : f === 'rbi'
                  ? 'RBI Policy'
                  : f === 'fomc'
                    ? 'FOMC'
                    : f === 'expiry'
                      ? 'Monthly Expiry'
                      : 'Union Budget'}
            </button>
          ))}
        </div>

        <div className="rh-surface-panel overflow-hidden">
          {upcoming.length === 0 ? (
            <div className="p-10 text-center text-sm text-theme-muted">No upcoming events in this category.</div>
          ) : (
            <div className="divide-y divide-theme-border">
              {upcoming.map((e) => {
                const days = daysFromNow(e.date);
                const cfg = TYPE_STYLES[e.type];
                const isSoon = days <= 7;
                return (
                  <div
                    key={e.date + e.label}
                    className={`flex flex-wrap items-center gap-4 px-6 py-4 ${isSoon ? 'bg-[#FF5000]/[0.05]' : ''}`}
                  >
                    <div className="w-16 text-center">
                      <p className={`rh-mono text-2xl font-semibold ${isSoon ? 'text-[#e04400] dark:text-[#FF5000]' : ''}`}>
                        {new Date(e.date).getDate()}
                      </p>
                      <p className="text-[11px] uppercase text-theme-muted">
                        {new Date(e.date).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}
                      </p>
                    </div>
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${cfg.badge}`}>{cfg.label}</span>
                    <div className="min-w-[200px] flex-1">
                      <p className="font-semibold">{e.label}</p>
                      {e.note && <p className="text-xs text-theme-muted">{e.note}</p>}
                    </div>
                    <div className="text-right">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase ${
                          e.impact === 'high' ? 'bg-[#FF5000]/15 text-[#e04400] dark:text-[#FF5000]' : 'bg-theme-soft text-theme-muted'
                        }`}
                      >
                        {e.impact} impact
                      </span>
                      <p className={`rh-mono mt-1 text-xs ${isSoon ? 'text-[#e04400] dark:text-[#FF5000]' : 'text-theme-muted'}`}>
                        {days === 0 ? 'Today' : days === 1 ? 'Tomorrow' : `${days}d away`}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="rh-surface-panel mt-8 p-7">
          <p className="rh-kicker flex items-center gap-2">
            <Zap className="h-4 w-4" /> Why event dates move option premiums
          </p>
          <p className="mt-3 text-sm leading-7 text-theme-muted">
            RBI and FOMC announcements trigger implied volatility (IV) expansion beforehand followed by rapid IV crush immediately after the release. Simulate event setups on{' '}
            <Link href="/trade" className="font-semibold text-[#008f04] underline dark:text-[#CCFF00]">
              PaperPe
            </Link>{' '}
            before deploying real capital.
          </p>
        </div>
      </main>
    </div>
  );
}
