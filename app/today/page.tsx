'use client';

import Link from 'next/link';
import { Calendar, Sun, Zap, CheckCircle, XCircle, TrendingUp, BarChart2, Shield, ArrowUpRight } from 'lucide-react';

const todayScore = 78;
const todayVerdict = 'Good';

const factors = [
  { name: 'Day of Week', value: 'Monday', score: 65, icon: Calendar, note: 'Mondays can be choppy after weekend global cues' },
  { name: 'Volatility (VIX)', value: '14.2 (Low)', score: 85, icon: BarChart2, note: 'Low VIX favors clean directional trend legs' },
  { name: 'Global Cues', value: 'Positive', score: 90, icon: TrendingUp, note: 'US and Asian futures holding constructive bid' },
  { name: 'FII Activity', value: 'Net Buyers', score: 80, icon: Zap, note: 'Foreign institutional cash inflows supportive' },
  { name: 'Major Events', value: 'None Today', score: 95, icon: Shield, note: 'No RBI policy, FOMC, or index monthly expiry' },
  { name: 'Gap Opening', value: '+0.30%', score: 75, icon: Sun, note: 'Moderate gap — cleanly tradeable without wild whipsaw' },
];

const weekOutlook = [
  { day: 'Mon', date: '2 Mar', score: 78, verdict: 'Good', events: [] },
  { day: 'Tue', date: '3 Mar', score: 82, verdict: 'Good', events: [] },
  { day: 'Wed', date: '4 Mar', score: 60, verdict: 'Okay', events: ['RBI Minutes'] },
  { day: 'Thu', date: '5 Mar', score: 45, verdict: 'Risky', events: ['Weekly Expiry'] },
  { day: 'Fri', date: '6 Mar', score: 70, verdict: 'Good', events: [] },
];

const tips = [
  { type: 'do', text: 'Trade with the prevailing morning trend — breadth is supportive' },
  { type: 'do', text: 'Use structured stop losses — low VIX rewards disciplined risk' },
  { type: 'do', text: 'Watch BANKNIFTY relative strength on FII inflows' },
  { type: 'dont', text: 'Avoid oversized overnight exposure ahead of Wednesday RBI minutes' },
  { type: 'dont', text: 'Do not chase late-day expiry spikes without predefined invalidation' },
];

export default function TodayPage() {
  return (
    <div className="min-h-screen bg-theme-soft text-theme-ink">
      <section className="border-b border-theme-border bg-theme-bg px-6 py-14">
        <div className="mx-auto max-w-5xl text-center">
          <p className="rh-kicker">Practice example · Illustrative scores only</p>
          <h1 className="rh-serif mt-3 text-4xl font-normal md:text-5xl">Should You Trade Today?</h1>

          <div className="mx-auto mt-8 max-w-2xl rounded-[2rem] border border-theme-border bg-theme-soft p-8">
            <p className="rh-mono text-6xl font-semibold text-[#008f04] dark:text-[#CCFF00]">{todayScore}/100</p>
            <p className="rh-serif mt-2 text-3xl">{todayVerdict} Session to Trade</p>
            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-theme-muted">
              Controlled volatility, constructive global cues, and an event-free calendar favor disciplined directional setups.
            </p>
            <div className="mt-7 grid grid-cols-3 gap-4 border-t border-theme-border pt-6">
              <div>
                <p className="rh-mono text-lg font-semibold">09:15 IST</p>
                <p className="text-xs text-theme-muted">Market Open</p>
              </div>
              <div>
                <p className="rh-mono text-lg font-semibold text-[#009E04] dark:text-[#00C805]">Bullish</p>
                <p className="text-xs text-theme-muted">Expected Bias</p>
              </div>
              <div>
                <p className="rh-mono text-lg font-semibold">Low</p>
                <p className="text-xs text-theme-muted">Event Risk</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-5xl px-6 py-12">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {factors.map((factor) => {
            const Icon = factor.icon;
            return (
              <div key={factor.name} className="rh-surface-panel p-6">
                <div className="flex items-start justify-between">
                  <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-theme-muted">
                    <Icon className="h-4 w-4 text-[#009E04] dark:text-[#CCFF00]" /> {factor.name}
                  </span>
                  <span
                    className={`rh-mono text-sm font-semibold ${
                      factor.score >= 70 ? 'text-[#009E04] dark:text-[#00C805]' : factor.score >= 50 ? 'text-amber-600' : 'text-[#FF5000]'
                    }`}
                  >
                    {factor.score}
                  </span>
                </div>
                <p className="mt-3 text-xl font-semibold">{factor.value}</p>
                <p className="mt-1.5 text-xs leading-5 text-theme-muted">{factor.note}</p>
                <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-theme-soft">
                  <div
                    className={`h-full rounded-full ${
                      factor.score >= 70 ? 'bg-[#00C805]' : factor.score >= 50 ? 'bg-amber-500' : 'bg-[#FF5000]'
                    }`}
                    style={{ width: `${factor.score}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div className="rh-surface-panel mt-8 p-7">
          <h2 className="flex items-center gap-2 text-base font-semibold">
            <Calendar className="h-4 w-4 text-[#009E04] dark:text-[#CCFF00]" /> 5-Day Trading Outlook
          </h2>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-5">
            {weekOutlook.map((day, i) => (
              <div
                key={day.day}
                className={`rounded-2xl p-4 text-center ${
                  i === 0
                    ? 'bg-[#0d0f0d] text-white dark:bg-[#CCFF00] dark:text-black'
                    : 'border border-theme-border bg-theme-soft text-theme-ink'
                }`}
              >
                <p className={`text-xs font-semibold ${i === 0 ? 'text-[#CCFF00] dark:text-black' : 'text-theme-muted'}`}>
                  {day.day}
                </p>
                <p className="text-xs opacity-75">{day.date}</p>
                <p className="rh-mono mt-2 text-2xl font-semibold">{day.score}</p>
                <p className="mt-0.5 text-xs font-medium">{day.verdict}</p>
                {day.events.length > 0 && (
                  <p className="mt-2 rounded-full bg-[#FF5000]/15 px-2 py-0.5 text-[10px] font-semibold text-[#e04400] dark:text-[#FF5000]">
                    {day.events[0]}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <div className="rh-surface-panel p-7">
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#009E04] dark:text-[#00C805]">
              <CheckCircle className="h-4 w-4" /> Session Playbook — Do
            </p>
            <ul className="mt-4 space-y-3">
              {tips.filter((t) => t.type === 'do').map((tip, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm text-theme-muted">
                  <span className="mt-0.5 font-semibold text-[#009E04] dark:text-[#00C805]">✓</span>
                  {tip.text}
                </li>
              ))}
            </ul>
          </div>
          <div className="rh-surface-panel p-7">
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#e04400] dark:text-[#FF5000]">
              <XCircle className="h-4 w-4" /> Session Guardrails — Avoid
            </p>
            <ul className="mt-4 space-y-3">
              {tips.filter((t) => t.type === 'dont').map((tip, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm text-theme-muted">
                  <span className="mt-0.5 font-semibold text-[#e04400] dark:text-[#FF5000]">✕</span>
                  {tip.text}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-8 flex justify-center">
          <Link href="/events" className="rh-pill-dark">
            View Full F&amp;O Events Calendar <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </main>
    </div>
  );
}
