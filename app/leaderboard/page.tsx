'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Trophy, Crown, ArrowUpRight, Shield } from 'lucide-react';
import type { BattleContender } from '@/app/api/battles/route';

const BENCHMARK_TRADERS: BattleContender[] = [
  {
    id: 'bench-1',
    name: 'RiskManager (Benchmark)',
    isRealUser: false,
    trades: 18,
    winRate: 72,
    returnPct: 14.8,
    totalPnl: 148000,
    maxDrawdownPct: 1.4,
    disciplineScore: 96,
    streakDays: 9,
    riskAdjustedScore: 144.1,
  },
  {
    id: 'bench-2',
    name: 'NiftyVWAP (Benchmark)',
    isRealUser: false,
    trades: 24,
    winRate: 67,
    returnPct: 19.2,
    totalPnl: 192000,
    maxDrawdownPct: 2.3,
    disciplineScore: 91,
    streakDays: 7,
    riskAdjustedScore: 119.9,
  },
  {
    id: 'bench-3',
    name: 'CalmTrader (Benchmark)',
    isRealUser: false,
    trades: 12,
    winRate: 75,
    returnPct: 9.6,
    totalPnl: 96000,
    maxDrawdownPct: 1.1,
    disciplineScore: 98,
    streakDays: 6,
    riskAdjustedScore: 126.5,
  },
];

const SORT_MODES = ['Risk-Adjusted', 'Lowest Drawdown', 'Consistency', 'Returns'] as const;

export default function LeaderboardPage() {
  const [sortBy, setSortBy] = useState<(typeof SORT_MODES)[number]>('Risk-Adjusted');
  const [realContenders, setRealContenders] = useState<BattleContender[]>([]);

  useEffect(() => {
    fetch('/api/battles', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (Array.isArray(data?.contenders)) {
          setRealContenders(data.contenders);
        }
      })
      .catch(() => {
        // non-blocking
      });
  }, []);

  const rows = useMemo(() => {
    const base = realContenders.length >= 3 ? realContenders : [...realContenders, ...BENCHMARK_TRADERS];
    return [...base].sort((a, b) => {
      if (sortBy === 'Lowest Drawdown') return a.maxDrawdownPct - b.maxDrawdownPct;
      if (sortBy === 'Consistency') return b.disciplineScore - a.disciplineScore;
      if (sortBy === 'Returns') return b.returnPct - a.returnPct;
      return b.riskAdjustedScore - a.riskAdjustedScore;
    });
  }, [realContenders, sortBy]);

  return (
    <div className="min-h-screen bg-theme-soft text-theme-ink">
      <section className="border-b border-theme-border bg-theme-bg px-6 py-14 text-center">
        <div className="mx-auto max-w-7xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#0d0f0d] px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-[#CCFF00] dark:border dark:border-[#CCFF00]/30 dark:bg-[#CCFF00]/15">
            <Trophy className="h-3.5 w-3.5" /> Community Battle Rankings
          </div>
          <h1 className="rh-serif mt-4 text-4xl font-normal md:text-5xl">Consistency Beats Lucky Streaks</h1>
          <p className="mt-2 text-sm text-theme-muted">
            Equal ₹10,00,000 capital · Ranked by risk-adjusted edge, lowest drawdown, and Stop-Loss discipline.
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-6 py-10">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {SORT_MODES.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setSortBy(m)}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition-all ${
                  sortBy === m
                    ? 'bg-[#0d0f0d] text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black'
                    : 'border border-theme-border bg-theme-card text-theme-muted'
                }`}
              >
                {m}
              </button>
            ))}
          </div>

          <span className="inline-flex items-center gap-1.5 text-xs text-theme-muted">
            <Shield className="h-3.5 w-3.5 text-[#00C805]" />
            {realContenders.length > 0
              ? `${realContenders.length} live trader(s) ranked + reference benchmarks`
              : 'Showing reference benchmarks until live contenders complete trades'}
          </span>
        </div>

        <div className="mb-8 grid gap-6 lg:grid-cols-3">
          {rows.slice(0, 3).map((trader, i) => (
            <div
              key={trader.id}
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
              <span className="rounded-full bg-[#CCFF00]/15 px-2.5 py-1 text-[10px] font-bold uppercase text-[#CCFF00]">
                {trader.isRealUser ? 'Live Trader' : 'Benchmark'}
              </span>
              <h3 className="rh-serif mt-3 text-2xl font-normal">{trader.name}</h3>
              <div className="mt-5 grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="rh-mono text-2xl font-semibold text-[#00C805]">{trader.riskAdjustedScore}</p>
                  <p className="text-xs opacity-70">Risk Score</p>
                </div>
                <div>
                  <p className="rh-mono text-2xl font-semibold">{trader.maxDrawdownPct}%</p>
                  <p className="text-xs opacity-70">Max Drawdown</p>
                </div>
                <div>
                  <p className="rh-mono text-base font-semibold">{trader.disciplineScore}/100</p>
                  <p className="text-xs opacity-70">Discipline</p>
                </div>
                <div>
                  <p className="rh-mono text-base font-semibold">
                    {trader.returnPct >= 0 ? '+' : ''}{trader.returnPct}%
                  </p>
                  <p className="text-xs opacity-70">Net Return ({trader.trades} trades)</p>
                </div>
              </div>
              <a
                href={`/api/trade/scorecard?name=${encodeURIComponent(trader.name)}&score=${trader.disciplineScore}&winRate=${trader.winRate}&dd=${trader.maxDrawdownPct}&pnl=${trader.totalPnl}&trades=${trader.trades}&period=${encodeURIComponent('Community Battle Rank #' + (i + 1))}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#008f04] hover:underline dark:text-[#CCFF00]"
              >
                Download Discipline Card (PNG) →
              </a>
            </div>
          ))}
        </div>

        <div className="rh-surface-panel overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-theme-border text-xs uppercase tracking-wider text-theme-muted">
                <th className="px-6 py-4">Rank</th>
                <th className="px-6 py-4">Trader</th>
                <th className="px-6 py-4 text-right">Risk Score</th>
                <th className="px-6 py-4 text-right">Max Drawdown</th>
                <th className="px-6 py-4 text-right">Discipline</th>
                <th className="px-6 py-4 text-right">Win Rate</th>
                <th className="px-6 py-4 text-right">Net Return</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-theme-border">
              {rows.map((r, idx) => (
                <tr key={r.id}>
                  <td className="rh-mono px-6 py-4 font-semibold">#{idx + 1}</td>
                  <td className="px-6 py-4 font-medium">{r.name}</td>
                  <td className="rh-mono px-6 py-4 text-right font-semibold text-[#008f04] dark:text-[#CCFF00]">
                    {r.riskAdjustedScore}
                  </td>
                  <td className="rh-mono px-6 py-4 text-right text-[#FF5000]">{r.maxDrawdownPct}%</td>
                  <td className="rh-mono px-6 py-4 text-right">{r.disciplineScore}/100</td>
                  <td className="rh-mono px-6 py-4 text-right">{r.winRate}%</td>
                  <td className={`rh-mono px-6 py-4 text-right font-semibold ${r.returnPct >= 0 ? 'text-[#00C805]' : 'text-[#FF5000]'}`}>
                    {r.returnPct >= 0 ? '+' : ''}{r.returnPct}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-10 text-center">
          <Link href="/trade" className="rh-pill-dark">
            Enter This Week&apos;s Battle on /trade <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </main>
    </div>
  );
}
