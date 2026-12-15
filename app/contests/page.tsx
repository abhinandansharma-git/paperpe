'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Trophy, Users, Shield, Flame, Zap, Award } from 'lucide-react';
import type { BattleContender } from '@/app/api/battles/route';

const WEEKLY_BATTLES = [
  {
    id: 'weekly-risk-adjusted',
    name: 'Weekly Risk-Adjusted Battle',
    rule: '₹10L equal capital · Ranked by Return / Drawdown + Discipline Score (not reckless leverage)',
    metricLabel: 'Scoring: Calmar + SL Discipline',
    type: 'All NSE & MCX',
    icon: '🛡️',
  },
  {
    id: 'lowest-drawdown-sprint',
    name: 'Lowest Drawdown Survivor Cup',
    rule: 'Minimum 5 closed trades · Strict ≤ 1% risk per order · Zero naked SL positions',
    metricLabel: 'Winner: Lowest Max Drawdown %',
    type: 'Discipline Cup',
    icon: '⚖️',
  },
  {
    id: 'replay-mastery',
    name: 'Morning Replay Consistency Challenge',
    rule: 'Daily AI Challenge streaks + NIFTY & BANKNIFTY historical replay drills',
    metricLabel: 'Winner: Consistency & Win Rate',
    type: 'Skill League',
    icon: '🎯',
  },
];

export default function ContestsPage() {
  const [contenders, setContenders] = useState<BattleContender[]>([]);
  const [realCount, setRealCount] = useState(0);

  useEffect(() => {
    fetch('/api/battles', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.contenders) {
          setContenders(data.contenders);
          setRealCount(Number(data.realParticipantCount || 0));
        }
      })
      .catch(() => {
        // non-blocking
      });
  }, []);

  return (
    <div className="min-h-screen bg-theme-soft text-theme-ink">
      <section className="border-b border-theme-border bg-theme-bg px-6 py-14 text-center">
        <div className="mx-auto max-w-7xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#0d0f0d] px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-[#CCFF00] dark:border dark:border-[#CCFF00]/30 dark:bg-[#CCFF00]/15">
            <Trophy className="h-3.5 w-3.5" /> Community Battles · Risk-First Scoring
          </div>
          <h1 className="rh-serif mt-4 text-4xl font-normal md:text-5xl">
            Everyone starts at ₹10L. Lowest drawdown wins.
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-theme-muted">
            Unlike gambling contests that reward lucky all-ins, PaperPe Community Battles rank traders by risk-adjusted return, lowest max drawdown, and Stop-Loss discipline.
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-6 py-10">
        <div className="mb-10 grid grid-cols-2 gap-4 md:grid-cols-4">
          {[
            { icon: Trophy, label: 'Equal Capital', value: '₹10,00,000' },
            { icon: Shield, label: 'Entry Cost', value: '₹0 Free' },
            { icon: Users, label: 'Live Active Contenders', value: `${realCount}` },
            { icon: Award, label: 'Top Metric', value: 'Risk-Adjusted' },
          ].map((stat) => (
            <div key={stat.label} className="rh-surface-panel p-6">
              <stat.icon className="mb-3 h-5 w-5 text-[#009E04] dark:text-[#CCFF00]" />
              <p className="rh-mono text-2xl font-semibold">{stat.value}</p>
              <p className="mt-1 text-xs text-theme-muted">{stat.label}</p>
            </div>
          ))}
        </div>

        <h2 className="rh-serif mb-6 flex items-center gap-2 text-3xl font-normal">
          <Zap className="h-6 w-6 text-[#009E04] dark:text-[#CCFF00]" /> Weekly Battle Formats
        </h2>
        <div className="mb-12 grid gap-6 md:grid-cols-3">
          {WEEKLY_BATTLES.map((battle) => (
            <div key={battle.id} className="rh-card-light overflow-hidden">
              <div className="flex h-28 items-center justify-center bg-[#0d0f0d] text-5xl dark:bg-[#1a1e1a]">
                {battle.icon}
              </div>
              <div className="p-6">
                <span className="rounded-full bg-[#0d0f0d] px-2.5 py-0.5 text-[11px] font-semibold text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black">
                  {battle.type}
                </span>
                <h3 className="mt-3 text-lg font-semibold">{battle.name}</h3>
                <p className="mt-2 text-xs leading-relaxed text-theme-muted">{battle.rule}</p>
                <div className="mt-5 flex items-center justify-between border-t border-theme-border pt-4">
                  <span className="text-[11px] font-semibold text-[#008f04] dark:text-[#CCFF00]">
                    {battle.metricLabel}
                  </span>
                  <Link href="/trade" className="rh-pill-dark px-4 py-2 text-xs">
                    Trade Now
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="rh-surface-panel p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="rh-serif flex items-center gap-2 text-2xl font-normal">
                <Flame className="h-5 w-5 text-[#FF5000]" /> Live Community Standings
              </h2>
              <p className="text-xs text-theme-muted">
                Place and close trades on /trade while signed in to appear automatically on the risk-adjusted standings.
              </p>
            </div>
            <Link href="/leaderboard" className="text-xs font-semibold text-[#008f04] hover:underline dark:text-[#CCFF00]">
              Full Risk Leaderboard →
            </Link>
          </div>

          {contenders.length === 0 ? (
            <div className="rounded-2xl bg-theme-soft p-6 text-center text-sm text-theme-muted">
              No closed weekly battle trades recorded yet this cycle — sign in and square off your first disciplined trade on <Link href="/trade" className="font-semibold text-[#008f04] underline dark:text-[#CCFF00]">/trade</Link> to claim #1!
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-theme-border text-xs uppercase text-theme-muted">
                    <th className="py-3">Rank</th>
                    <th className="py-3">Trader</th>
                    <th className="py-3 text-right">Risk Score</th>
                    <th className="py-3 text-right">Max DD</th>
                    <th className="py-3 text-right">Discipline</th>
                    <th className="py-3 text-right">Return</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-theme-border">
                  {contenders.slice(0, 10).map((c, idx) => (
                    <tr key={c.id}>
                      <td className="rh-mono py-3 font-semibold">#{idx + 1}</td>
                      <td className="py-3 font-medium">{c.name}</td>
                      <td className="rh-mono py-3 text-right font-semibold text-[#008f04] dark:text-[#CCFF00]">{c.riskAdjustedScore}</td>
                      <td className="rh-mono py-3 text-right text-[#FF5000]">{c.maxDrawdownPct}%</td>
                      <td className="rh-mono py-3 text-right">{c.disciplineScore}/100</td>
                      <td className={`rh-mono py-3 text-right font-semibold ${c.returnPct >= 0 ? 'text-[#00C805]' : 'text-[#FF5000]'}`}>
                        {c.returnPct >= 0 ? '+' : ''}{c.returnPct}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
