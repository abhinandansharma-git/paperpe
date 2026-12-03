'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Trophy, Crown, Flame, ArrowUpRight } from 'lucide-react';

const leaderboardData = [
  { rank: 1, name: 'TraderKing', avatar: '👑', returns: 847.2, winRate: 78, trades: 156, streak: 12, badge: 'Diamond' },
  { rank: 2, name: 'NiftyNinja', avatar: '🥷', returns: 623.5, winRate: 72, trades: 203, streak: 8, badge: 'Platinum' },
  { rank: 3, name: 'OptionsMaster', avatar: '🎯', returns: 512.8, winRate: 69, trades: 89, streak: 5, badge: 'Gold' },
  { rank: 4, name: 'BullRunner', avatar: '🐂', returns: 445.3, winRate: 65, trades: 178, streak: 4, badge: 'Gold' },
  { rank: 5, name: 'SwingTrader99', avatar: '📊', returns: 398.7, winRate: 63, trades: 134, streak: 3, badge: 'Silver' },
  { rank: 6, name: 'ScalpKing', avatar: '⚡', returns: 356.2, winRate: 71, trades: 445, streak: 6, badge: 'Silver' },
  { rank: 7, name: 'TrendFollower', avatar: '📈', returns: 312.9, winRate: 58, trades: 98, streak: 2, badge: 'Silver' },
  { rank: 8, name: 'RiskManager', avatar: '🛡️', returns: 289.4, winRate: 67, trades: 67, streak: 4, badge: 'Bronze' },
  { rank: 9, name: 'MomentumPro', avatar: '🚀', returns: 267.1, winRate: 61, trades: 189, streak: 1, badge: 'Bronze' },
  { rank: 10, name: 'PatientTrader', avatar: '🧘', returns: 234.5, winRate: 74, trades: 34, streak: 7, badge: 'Bronze' },
];

const timeframes = ['Today', 'This Week', 'This Month', 'All Time'];
const categories = ['Returns', 'Win Rate', 'Streak', 'Most Trades'];

export default function LeaderboardPage() {
  const [timeframe, setTimeframe] = useState('This Week');
  const [category, setCategory] = useState('Returns');

  const sorted = [...leaderboardData].sort((a, b) => {
    if (category === 'Win Rate') return b.winRate - a.winRate;
    if (category === 'Streak') return b.streak - a.streak;
    if (category === 'Most Trades') return b.trades - a.trades;
    return b.returns - a.returns;
  });

  return (
    <div className="min-h-screen bg-theme-soft text-theme-ink">
      <section className="border-b border-theme-border bg-theme-bg px-6 py-14 text-center">
        <div className="mx-auto max-w-7xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#0d0f0d] px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-[#CCFF00] dark:border dark:border-[#CCFF00]/30 dark:bg-[#CCFF00]/15 dark:text-[#CCFF00]">
            <Trophy className="h-3.5 w-3.5" /> Community Rankings
          </div>
          <h1 className="rh-serif mt-4 text-4xl font-normal md:text-5xl">Top Paper Traders</h1>
          <p className="mt-2 text-sm text-theme-muted">
            Track consistency, win rate, and risk-adjusted virtual returns across India.
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-6 py-10">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {timeframes.map((t) => (
              <button
                key={t}
                onClick={() => setTimeframe(t)}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition-all ${
                  timeframe === t
                    ? 'bg-[#0d0f0d] text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black'
                    : 'border border-theme-border bg-theme-card text-theme-muted'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {categories.map((c) => (
              <button
                key={c}
                onClick={() => setCategory(c)}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition-all ${
                  category === c
                    ? 'bg-[#0d0f0d] text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black'
                    : 'border border-theme-border bg-theme-card text-theme-muted'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="mb-8 grid gap-6 lg:grid-cols-3">
          {sorted.slice(0, 3).map((trader, i) => (
            <div
              key={trader.name}
              className={`relative rounded-3xl border p-7 ${
                i === 0
                  ? 'border-[#0d0f0d] bg-[#0d0f0d] text-white dark:border-[#CCFF00]/45 dark:bg-[#141714]'
                  : 'border-theme-border bg-theme-card text-theme-ink'
              }`}
            >
              <div
                className={`rh-mono absolute right-6 top-6 flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold ${
                  i === 0 ? 'bg-[#CCFF00] text-black' : 'bg-theme-soft text-theme-ink'
                }`}
              >
                {i === 0 ? <Crown className="h-5 w-5" /> : `#${i + 1}`}
              </div>
              <div className="text-4xl">{trader.avatar}</div>
              <h3 className="rh-serif mt-4 text-2xl font-normal">{trader.name}</h3>
              <span
                className={`mt-1 inline-block rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                  i === 0 ? 'bg-white/10 text-[#CCFF00]' : 'bg-theme-soft text-theme-muted'
                }`}
              >
                {trader.badge}
              </span>
              <div className="mt-6 grid grid-cols-2 gap-4">
                <div>
                  <p className={`rh-mono text-2xl font-semibold ${i === 0 ? 'text-[#CCFF00]' : 'text-[#009E04] dark:text-[#00C805]'}`}>
                    +{trader.returns}%
                  </p>
                  <p className={`text-xs ${i === 0 ? 'text-neutral-300' : 'text-theme-muted'}`}>Returns</p>
                </div>
                <div>
                  <p className="rh-mono text-2xl font-semibold">{trader.winRate}%</p>
                  <p className={`text-xs ${i === 0 ? 'text-neutral-300' : 'text-theme-muted'}`}>Win Rate</p>
                </div>
                <div>
                  <p className="rh-mono text-base font-semibold">{trader.trades}</p>
                  <p className={`text-xs ${i === 0 ? 'text-neutral-300' : 'text-theme-muted'}`}>Trades</p>
                </div>
                <div>
                  <p className={`rh-mono flex items-center gap-1 text-base font-semibold ${i === 0 ? 'text-[#00C805]' : 'text-[#009E04] dark:text-[#00C805]'}`}>
                    <Flame className="h-4 w-4" /> {trader.streak}
                  </p>
                  <p className={`text-xs ${i === 0 ? 'text-neutral-300' : 'text-theme-muted'}`}>Streak</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="rh-surface-panel overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-theme-border bg-theme-soft text-left text-xs font-semibold uppercase tracking-wider text-theme-muted">
                <th className="px-6 py-4">Rank</th>
                <th className="px-6 py-4">Trader</th>
                <th className="px-6 py-4 text-right">Returns</th>
                <th className="hidden px-6 py-4 text-right md:table-cell">Win Rate</th>
                <th className="hidden px-6 py-4 text-right md:table-cell">Trades</th>
                <th className="px-6 py-4 text-right">Streak</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-theme-border">
              {sorted.map((trader, idx) => (
                <tr key={trader.name} className="transition-colors hover:bg-theme-soft">
                  <td className="px-6 py-4">
                    <span
                      className={`rh-mono inline-flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold ${
                        idx < 3
                          ? 'bg-[#0d0f0d] text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black'
                          : 'bg-theme-soft text-theme-muted'
                      }`}
                    >
                      {idx + 1}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <span className="text-xl">{trader.avatar}</span>
                      <div>
                        <p className="font-semibold">{trader.name}</p>
                        <span className="text-[11px] font-medium text-theme-muted">{trader.badge}</span>
                      </div>
                    </div>
                  </td>
                  <td className="rh-mono px-6 py-4 text-right font-semibold text-[#009E04] dark:text-[#00C805]">+{trader.returns}%</td>
                  <td className="rh-mono hidden px-6 py-4 text-right md:table-cell">{trader.winRate}%</td>
                  <td className="rh-mono hidden px-6 py-4 text-right text-theme-muted md:table-cell">{trader.trades}</td>
                  <td className="rh-mono px-6 py-4 text-right font-semibold text-[#009E04] dark:text-[#00C805]">
                    <span className="inline-flex items-center gap-1">
                      <Flame className="h-3.5 w-3.5" /> {trader.streak}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="rh-surface-panel mt-10 p-8 text-center">
          <h3 className="rh-serif text-3xl font-normal">Ready to climb the board?</h3>
          <p className="mt-2 text-sm text-theme-muted">Open your free ₹10L practice book and start logging sessions.</p>
          <Link href="/dashboard" className="rh-pill-dark mt-6">
            Open Dashboard <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </main>
    </div>
  );
}
