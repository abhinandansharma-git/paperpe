'use client';

import Link from 'next/link';
import { Trophy, Clock, Users, Gift, Zap, Calendar, Award, ArrowUpRight } from 'lucide-react';

const activeContests = [
  { id: 1, name: 'Weekly Options Challenge', prize: '10,000', participants: 234, endsIn: '2d 14h', type: 'Options', difficulty: 'All Levels', image: '🎯' },
  { id: 2, name: 'Intraday Scalping Battle', prize: '5,000', participants: 567, endsIn: '5h 30m', type: 'Intraday', difficulty: 'Advanced', image: '⚡' },
  { id: 3, name: 'Swing Trading Marathon', prize: '15,000', participants: 123, endsIn: '6d 8h', type: 'Swing', difficulty: 'Intermediate', image: '📈' },
];

const upcomingContests = [
  { id: 4, name: 'MCX Crude Challenge', prize: '8,000', startsIn: '3 days', type: 'MCX', difficulty: 'All Levels' },
  { id: 5, name: 'Bank Nifty Weekly', prize: '12,000', startsIn: '5 days', type: 'Index', difficulty: 'Intermediate' },
];

const pastWinners = [
  { contest: 'Options Master Feb', winner: 'TraderKing', prize: '10,000', returns: '+234%' },
  { contest: 'Intraday Sprint', winner: 'ScalpKing', prize: '5,000', returns: '+89%' },
  { contest: 'Monthly Challenge', winner: 'NiftyNinja', prize: '25,000', returns: '+456%' },
];

export default function ContestsPage() {
  return (
    <div className="min-h-screen bg-theme-soft text-theme-ink">
      <section className="border-b border-theme-border bg-theme-bg px-6 py-14 text-center">
        <div className="mx-auto max-w-7xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#0d0f0d] px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-[#CCFF00] dark:border dark:border-[#CCFF00]/30 dark:bg-[#CCFF00]/15 dark:text-[#CCFF00]">
            <Trophy className="h-3.5 w-3.5" /> Virtual Competitions
          </div>
          <h1 className="rh-serif mt-4 text-4xl font-normal md:text-5xl">Compete risk-free. Earn recognition.</h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-theme-muted">
            Test your edge in structured weekly options, intraday, and MCX challenges with virtual capital.
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-6 py-10">
        <div className="mb-12 grid grid-cols-2 gap-4 md:grid-cols-4">
          {[
            { icon: Trophy, label: 'Total Prizes', value: '₹2.5L+' },
            { icon: Users, label: 'Participants', value: '5,000+' },
            { icon: Award, label: 'Contests Held', value: '50+' },
            { icon: Gift, label: 'Winners', value: '500+' },
          ].map((stat) => (
            <div key={stat.label} className="rh-surface-panel p-6">
              <stat.icon className="mb-3 h-5 w-5 text-[#009E04] dark:text-[#CCFF00]" />
              <p className="rh-mono text-2xl font-semibold">{stat.value}</p>
              <p className="mt-1 text-xs text-theme-muted">{stat.label}</p>
            </div>
          ))}
        </div>

        <h2 className="rh-serif mb-6 flex items-center gap-2 text-3xl font-normal">
          <Zap className="h-6 w-6 text-[#009E04] dark:text-[#CCFF00]" /> Active Contests
        </h2>
        <div className="mb-12 grid gap-6 md:grid-cols-3">
          {activeContests.map((contest) => (
            <div key={contest.id} className="rh-card-light overflow-hidden">
              <div className="flex h-32 items-center justify-center bg-[#0d0f0d] text-5xl dark:bg-[#1a1e1a]">
                {contest.image}
              </div>
              <div className="p-6">
                <div className="mb-3 flex items-center gap-2">
                  <span className="rounded-full bg-[#0d0f0d] px-2.5 py-0.5 text-[11px] font-semibold text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black">
                    {contest.type}
                  </span>
                  <span className="rounded-full bg-theme-soft px-2.5 py-0.5 text-[11px] font-medium text-theme-muted">
                    {contest.difficulty}
                  </span>
                </div>
                <h3 className="text-lg font-semibold">{contest.name}</h3>
                <div className="mt-3 flex items-center justify-between text-xs text-theme-muted">
                  <span className="flex items-center gap-1">
                    <Users className="h-3.5 w-3.5" /> {contest.participants} traders
                  </span>
                  <span className="rh-mono flex items-center gap-1 font-semibold text-[#e04400] dark:text-[#FF5000]">
                    <Clock className="h-3.5 w-3.5" /> {contest.endsIn}
                  </span>
                </div>
                <div className="mt-6 flex items-center justify-between border-t border-theme-border pt-4">
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-theme-muted">Prize Pool</p>
                    <p className="rh-mono text-xl font-semibold text-[#009E04] dark:text-[#00C805]">₹{contest.prize}</p>
                  </div>
                  <Link href="/signup" className="rh-pill-dark px-4 py-2 text-xs">
                    Join Free
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>

        <h2 className="rh-serif mb-6 flex items-center gap-2 text-3xl font-normal">
          <Calendar className="h-6 w-6 text-[#009E04] dark:text-[#CCFF00]" /> Upcoming Contests
        </h2>
        <div className="mb-12 grid gap-4 md:grid-cols-2">
          {upcomingContests.map((contest) => (
            <div key={contest.id} className="rh-surface-panel flex items-center justify-between p-6">
              <div>
                <div className="mb-2 flex items-center gap-2">
                  <span className="rounded-full bg-[#00C805]/15 px-2.5 py-0.5 text-xs font-semibold text-[#009E04] dark:text-[#00C805]">
                    {contest.type}
                  </span>
                  <span className="rounded-full bg-theme-soft px-2.5 py-0.5 text-xs text-theme-muted">
                    {contest.difficulty}
                  </span>
                </div>
                <h3 className="text-lg font-semibold">{contest.name}</h3>
                <p className="mt-1 text-xs text-theme-muted">
                  <span className="rh-mono font-semibold text-[#009E04] dark:text-[#00C805]">₹{contest.prize}</span> · Starts in {contest.startsIn}
                </p>
              </div>
              <Link href="/signup" className="rh-pill-outline-light px-4 py-2 text-xs">
                Notify me
              </Link>
            </div>
          ))}
        </div>

        <h2 className="rh-serif mb-6 flex items-center gap-2 text-3xl font-normal">
          <Award className="h-6 w-6 text-[#009E04] dark:text-[#CCFF00]" /> Recent Winners
        </h2>
        <div className="rh-surface-panel overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-theme-border bg-theme-soft text-left text-xs uppercase text-theme-muted">
                <th className="px-6 py-4">Contest</th>
                <th className="px-6 py-4">Winner</th>
                <th className="px-6 py-4 text-right">Prize</th>
                <th className="px-6 py-4 text-right">Returns</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-theme-border">
              {pastWinners.map((w) => (
                <tr key={w.contest}>
                  <td className="px-6 py-4 font-medium">{w.contest}</td>
                  <td className="px-6 py-4 font-semibold">🏆 {w.winner}</td>
                  <td className="rh-mono px-6 py-4 text-right font-semibold text-[#009E04] dark:text-[#00C805]">₹{w.prize}</td>
                  <td className="rh-mono px-6 py-4 text-right font-semibold text-[#009E04] dark:text-[#00C805]">{w.returns}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="rh-surface-panel mt-10 p-8 text-center">
          <h3 className="rh-serif text-3xl font-normal">Want pro indicators for your next contest?</h3>
          <p className="mt-2 text-sm text-theme-muted">Pair paper contests with ARIA SUPREME and OI Pulse.</p>
          <Link href="/indicators" className="rh-pill-dark mt-6">
            Explore Indicators <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </main>
    </div>
  );
}
