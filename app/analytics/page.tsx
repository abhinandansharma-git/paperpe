'use client';

import { BarChart3, TrendingUp, Target, Clock, PieChart, Activity, Award, Zap } from 'lucide-react';

const monthlyData = [12, 8, -5, 15, 22, -3, 18, 25, 10, -8, 30, 28];
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const tradesByInstrument = [
  { name: 'NIFTY', trades: 45, winRate: 67, pnl: 23400 },
  { name: 'BANKNIFTY', trades: 32, winRate: 72, pnl: 18500 },
  { name: 'FINNIFTY', trades: 18, winRate: 55, pnl: 5200 },
  { name: 'Stocks', trades: 23, winRate: 61, pnl: 8900 },
];

const tradesByTime = [
  { time: '09:15–10:00', trades: 34, winRate: 58 },
  { time: '10:00–11:00', trades: 28, winRate: 71 },
  { time: '11:00–12:00', trades: 15, winRate: 60 },
  { time: '12:00–14:00', trades: 12, winRate: 50 },
  { time: '14:00–15:00', trades: 22, winRate: 68 },
  { time: '15:00–15:30', trades: 7, winRate: 43 },
];

const achievements = [
  { name: 'First Trade', icon: '🎯', earned: true },
  { name: '10 Trades', icon: '📊', earned: true },
  { name: '50% Win Rate', icon: '⚖️', earned: true },
  { name: '5 Day Streak', icon: '🔥', earned: true },
  { name: '100 Trades', icon: '💯', earned: false },
  { name: '70% Win Rate', icon: '🏆', earned: false },
  { name: '₹50K Profit', icon: '💰', earned: false },
  { name: '30 Day Streak', icon: '⭐', earned: false },
];

export default function AnalyticsPage() {
  const maxPnl = Math.max(...monthlyData.map(Math.abs));

  return (
    <div className="min-h-screen bg-theme-soft text-theme-ink">
      <section className="border-b border-theme-border bg-theme-bg px-6 py-12">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="rh-kicker">Performance Breakdown</p>
            <h1 className="rh-serif mt-2 text-4xl font-normal">Trading Analytics</h1>
            <p className="mt-1 text-sm text-theme-muted">
              Audit win rate by instrument, session window, and monthly equity variance.
            </p>
          </div>
          <select className="rounded-full border border-theme-border bg-theme-soft px-5 py-2.5 text-sm font-medium text-theme-ink focus:border-theme-ink focus:outline-none">
            <option>Last 30 Days</option>
            <option>Last 90 Days</option>
            <option>This Year</option>
            <option>All Time</option>
          </select>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-6 py-10">
        <div className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-4">
          {[
            { icon: TrendingUp, label: 'Total P&L', value: '+₹56,000', accent: 'text-[#009E04] dark:text-[#00C805]' },
            { icon: Target, label: 'Win Rate', value: '64.5%', accent: 'text-theme-ink' },
            { icon: Activity, label: 'Total Trades', value: '118', accent: 'text-theme-ink' },
            { icon: Zap, label: 'Best Streak', value: '12 days', accent: 'text-[#009E04] dark:text-[#00C805]' },
          ].map((stat) => (
            <div key={stat.label} className="rh-surface-panel p-6">
              <stat.icon className="mb-3 h-5 w-5 text-[#009E04] dark:text-[#CCFF00]" />
              <p className={`rh-mono text-2xl font-semibold ${stat.accent}`}>{stat.value}</p>
              <p className="mt-1 text-xs text-theme-muted">{stat.label}</p>
            </div>
          ))}
        </div>

        <div className="mb-8 grid gap-6 lg:grid-cols-3">
          <div className="rh-surface-panel p-6 lg:col-span-2">
            <h2 className="mb-6 flex items-center gap-2 font-semibold">
              <BarChart3 className="h-4 w-4 text-[#009E04] dark:text-[#CCFF00]" /> Monthly P&amp;L Variance
            </h2>
            <div className="flex h-48 items-end justify-between gap-2">
              {monthlyData.map((pnl, i) => (
                <div key={months[i]} className="flex flex-1 flex-col items-center">
                  <div className="flex h-40 w-full flex-col justify-end">
                    <div
                      className={`w-full rounded-t-xl ${pnl >= 0 ? 'bg-[#00C805]' : 'bg-[#FF5000]'}`}
                      style={{ height: `${(Math.abs(pnl) / maxPnl) * 100}%` }}
                    />
                  </div>
                  <span className="mt-2 text-xs text-theme-muted">{months[i]}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rh-surface-panel p-6">
            <h2 className="mb-5 flex items-center gap-2 font-semibold">
              <PieChart className="h-4 w-4 text-[#009E04] dark:text-[#CCFF00]" /> By Instrument
            </h2>
            <div className="space-y-4">
              {tradesByInstrument.map((item) => (
                <div key={item.name}>
                  <div className="mb-1.5 flex items-center justify-between text-sm">
                    <span className="font-semibold">{item.name}</span>
                    <span className="rh-mono font-semibold text-[#009E04] dark:text-[#00C805]">
                      +₹{item.pnl.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-theme-soft">
                      <div className="h-full rounded-full bg-[#0d0f0d] dark:bg-[#CCFF00]" style={{ width: `${item.winRate}%` }} />
                    </div>
                    <span className="rh-mono text-xs text-theme-muted">{item.winRate}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rh-surface-panel p-6">
            <h2 className="mb-5 flex items-center gap-2 font-semibold">
              <Clock className="h-4 w-4 text-[#009E04] dark:text-[#CCFF00]" /> Performance by Session Hour
            </h2>
            <div className="space-y-3">
              {tradesByTime.map((item) => (
                <div key={item.time} className="flex items-center gap-4">
                  <span className="rh-mono w-28 text-xs text-theme-muted">{item.time}</span>
                  <div className="relative h-7 flex-1 overflow-hidden rounded-full bg-theme-soft">
                    <div
                      className={`h-full rounded-full ${
                        item.winRate >= 60 ? 'bg-[#00C805]/30' : item.winRate >= 50 ? 'bg-amber-400/40' : 'bg-[#FF5000]/30'
                      }`}
                      style={{ width: `${item.winRate}%` }}
                    />
                    <span className="rh-mono absolute inset-0 flex items-center px-3 text-xs font-medium">
                      {item.winRate}% ({item.trades} trades)
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rh-surface-panel p-6">
            <h2 className="mb-5 flex items-center gap-2 font-semibold">
              <Award className="h-4 w-4 text-[#009E04] dark:text-[#CCFF00]" /> Milestones (4/8)
            </h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {achievements.map((ach) => (
                <div
                  key={ach.name}
                  className={`rounded-2xl border p-4 text-center ${
                    ach.earned
                      ? 'border-[#0d0f0d] bg-[#0d0f0d] text-white dark:border-[#CCFF00]/45 dark:bg-[#1a1e1a]'
                      : 'border-theme-border bg-theme-soft text-theme-muted opacity-60'
                  }`}
                >
                  <div className="text-2xl">{ach.icon}</div>
                  <div className="mt-1.5 text-xs font-medium">{ach.name}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
