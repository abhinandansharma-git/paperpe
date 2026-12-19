'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { BarChart3, TrendingUp, Target, Clock, PieChart, Activity, Award, Zap, Sparkles, ShieldCheck, CheckCircle2, AlertTriangle, Flame } from 'lucide-react';
import { READINESS_CHECKS } from '@/lib/learn/curriculum';
import { subscribeAuthState, syncFirebaseSession } from '@/lib/firebase/client';
import { analyzeTraderBehavior, type PaperTradeLike } from '@/lib/trading/coach';
import { DEFAULT_VIRTUAL_CAPITAL } from '@/lib/trading/instruments';

const LOCAL_STORAGE_KEY = 'paperpe_demo_trades_v1';

const FALLBACK_WINDOWS = [
  { window: '09:15–09:30', trades: 12, winRate: 33, pnl: -6400 },
  { window: '09:30–11:30', trades: 28, winRate: 71, pnl: 22400 },
  { window: '11:30–14:00', trades: 15, winRate: 53, pnl: 3200 },
  { window: '14:00–15:30', trades: 22, winRate: 68, pnl: 18500 },
];

export default function AnalyticsPage() {
  const [trades, setTrades] = useState<PaperTradeLike[]>([]);
  const [sourceMode, setSourceMode] = useState<'cloud' | 'local' | 'sample'>('sample');
  const [checklistPct, setChecklistPct] = useState<number>(0);
  const [premium, setPremium] = useState(false);

  useEffect(() => {
    try {
      const academyRaw = localStorage.getItem('paperpe_academy_progress_v1');
      if (academyRaw) {
        const parsed = JSON.parse(academyRaw);
        if (Array.isArray(parsed.checkedReadiness)) {
          setChecklistPct(Math.round((parsed.checkedReadiness.length / READINESS_CHECKS.length) * 100));
        }
      }
    } catch {
      // ignore
    }

    const loadLocal = () => {
      try {
        const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setTrades(parsed);
            setSourceMode('local');
            return;
          }
        }
      } catch {
        // ignore
      }
      setSourceMode('sample');
    };

    const unsub = subscribeAuthState(async (user) => {
      if (!user) {
        setPremium(false);
        loadLocal();
        return;
      }
      try {
        const token = await syncFirebaseSession(user);
        const meRes = await fetch('/api/account/me', { headers: { Authorization: `Bearer ${token}` } });
        if (meRes.ok) {
          const me = await meRes.json();
          setPremium(Boolean(me.premium));
        }
        const res = await fetch('/api/trade', { headers: { Authorization: `Bearer ${token}` } });
        if (!res.ok) {
          loadLocal();
          return;
        }
        const data = await res.json();
        if (Array.isArray(data.trades) && data.trades.length > 0) {
          setTrades(data.trades);
          setSourceMode('cloud');
        } else {
          loadLocal();
        }
      } catch {
        loadLocal();
      }
    });
    return () => unsub();
  }, []);

  const report = useMemo(
    () => analyzeTraderBehavior(trades, DEFAULT_VIRTUAL_CAPITAL, checklistPct),
    [trades, checklistPct]
  );
  const windows = report.timeWindowStats.length > 0 ? report.timeWindowStats : FALLBACK_WINDOWS;

  const instrumentMap = useMemo(() => {
    const map = new Map<string, { name: string; trades: number; wins: number; pnl: number }>();
    for (const t of trades.filter((x) => x.status === 'CLOSED')) {
      const prev = map.get(t.symbol) || { name: t.symbol, trades: 0, wins: 0, pnl: 0 };
      const pnl = Number(t.pnl || 0);
      map.set(t.symbol, {
        name: t.symbol,
        trades: prev.trades + 1,
        wins: prev.wins + (pnl > 0 ? 1 : 0),
        pnl: prev.pnl + pnl,
      });
    }
    const list = Array.from(map.values()).map((i) => ({
      ...i,
      winRate: Math.round((i.wins / i.trades) * 100),
      pnl: Math.round(i.pnl),
    }));
    return list.length > 0
      ? list
      : [
          { name: 'NIFTY FUT', trades: 24, winRate: 67, pnl: 18400 },
          { name: 'BANKNIFTY FUT', trades: 18, winRate: 72, pnl: 14500 },
          { name: 'GOLDM MCX FUT', trades: 9, winRate: 56, pnl: 4200 },
        ];
  }, [trades]);

  const milestones = [
    { name: 'First Trade', icon: '🎯', earned: report.totalTrades >= 1 },
    { name: '100% SL Rule', icon: '🛡️', earned: report.totalTrades >= 3 && report.noSlCount === 0 },
    { name: '0 Revenge Day', icon: '🧘', earned: report.totalTrades >= 3 && report.revengeTradesCount === 0 },
    { name: '55%+ Win Rate', icon: '⚖️', earned: report.closedTrades >= 4 && report.winRate >= 55 },
    { name: '10 Trades', icon: '📊', earned: report.closedTrades >= 10 },
    { name: 'Score ≥ 85', icon: '⚡', earned: report.totalTrades >= 3 && report.disciplineScore >= 85 },
    { name: '₹25K Net P&L', icon: '💰', earned: report.totalPnl >= 25000 },
    { name: '25 Trades', icon: '🏆', earned: report.closedTrades >= 25 },
  ];

  return (
    <div className="min-h-screen bg-theme-soft text-theme-ink">
      <section className="border-b border-theme-border bg-theme-bg px-6 py-11">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="rh-kicker">Performance &amp; Behavioral Breakdown</p>
            <h1 className="rh-serif mt-2 text-4xl font-normal">Trading Edge Analytics</h1>
            <p className="mt-1 text-sm text-theme-muted">
              {sourceMode === 'sample'
                ? 'Showing sample edge metrics — trade on /trade to measure your live session windows & emotions.'
                : `Computed directly from your ${report.totalTrades} recorded paper trades (${sourceMode === 'cloud' ? 'Cloud Synced' : 'Browser Demo'}).`}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-theme-border bg-theme-soft px-3.5 py-2 text-xs font-semibold">
              <Flame className="h-3.5 w-3.5 text-[#FF5000]" /> {report.consistencyStreakDays} Day Discipline Streak
            </span>
            <Link href="/trade" className="rh-pill-dark text-xs">
              Open Practice &amp; Replay Desk →
            </Link>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-6 py-10">
        <div className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
          {[
            {
              icon: TrendingUp,
              label: 'Realized Net P&L',
              value: `${report.totalPnl >= 0 ? '+' : '-'}₹${Math.abs(Math.round(report.totalPnl)).toLocaleString('en-IN')}`,
              accent: report.totalPnl >= 0 ? 'text-[#009E04] dark:text-[#00C805]' : 'text-[#FF5000]',
            },
            { icon: Target, label: 'Win Rate', value: `${report.winRate}%`, accent: 'text-theme-ink' },
            { icon: Activity, label: 'Discipline Score', value: `${report.disciplineScore}/100`, accent: 'text-[#008f04] dark:text-[#CCFF00]' },
            {
              icon: ShieldCheck,
              label: 'Ready to Go Live',
              value: `${report.goLiveReadiness.score}/100`,
              accent:
                report.goLiveReadiness.verdict === 'READY_TO_GO_LIVE'
                  ? 'text-[#009E04] dark:text-[#00C805]'
                  : report.goLiveReadiness.verdict === 'BUILDING_EDGE'
                    ? 'text-amber-500'
                    : 'text-[#FF5000]',
            },
            {
              icon: BarChart3,
              label: 'Avg Risk / Trade',
              value: report.avgRiskPerTradePct > 0 ? `${report.avgRiskPerTradePct}%` : '—',
              accent: report.avgRiskPerTradePct <= 2 ? 'text-theme-ink' : 'text-[#FF5000]',
            },
            { icon: Zap, label: 'Max Drawdown', value: `${report.maxDrawdownPct}%`, accent: 'text-[#FF5000]' },
          ].map((stat) => (
            <div key={stat.label} className="rh-surface-panel p-5">
              <stat.icon className="mb-3 h-5 w-5 text-[#009E04] dark:text-[#CCFF00]" />
              <p className={`rh-mono text-xl font-semibold ${stat.accent}`}>{stat.value}</p>
              <p className="mt-1 text-xs text-theme-muted">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Ready to Go Live Score & Quantitative Gate Meter */}
        {!premium ? (
          <div className="mb-8 rounded-3xl border border-theme-border bg-theme-card p-6">
            <p className="rh-kicker">Graduation Gate · Premium</p>
            <h2 className="rh-serif mt-1.5 text-2xl font-normal">Go-live readiness is a Coach diagnosis.</h2>
            <p className="mt-2 text-sm text-theme-muted">
              Free keeps P&amp;L, win rate, and drawdown. Premium scores whether this book is ready for a live broker.
            </p>
            <Link href="/pricing" className="rh-pill-dark mt-4 inline-flex text-xs">
              Unlock Premium · ₹399/month
            </Link>
          </div>
        ) : (
        <div className="mb-8 rounded-3xl border border-theme-border bg-theme-card p-6">
          <div className="mb-5 flex flex-col justify-between gap-4 border-b border-theme-border pb-4 md:flex-row md:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <p className="rh-kicker">Graduation Gate · Profit Factor {report.profitFactor}</p>
                <span
                  className={`rounded-full px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider ${
                    report.goLiveReadiness.verdict === 'READY_TO_GO_LIVE'
                      ? 'bg-[#00C805]/20 text-[#009E04] dark:text-[#00C805]'
                      : report.goLiveReadiness.verdict === 'BUILDING_EDGE'
                        ? 'bg-amber-400/20 text-amber-600 dark:text-amber-400'
                        : 'bg-[#FF5000]/15 text-[#e04400] dark:text-[#FF5000]'
                  }`}
                >
                  {report.goLiveReadiness.verdict.replace(/_/g, ' ')}
                </span>
              </div>
              <h2 className="rh-serif mt-1.5 text-2xl font-normal">
                Ready to Go Live Score: {report.goLiveReadiness.score}/100
              </h2>
              <p className="mt-1 text-xs text-theme-muted">{report.goLiveReadiness.summary}</p>
            </div>
            <Link href="/learn#readiness" className="rh-pill-outline-light shrink-0 text-xs">
              Open Pre-Live Checklist →
            </Link>
          </div>
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {report.goLiveReadiness.criteria.map((c) => (
              <div
                key={c.id}
                className={`rounded-2xl border p-4 ${
                  c.passed
                    ? 'border-[#009E04]/35 bg-[#00C805]/8 dark:border-[#CCFF00]/35 dark:bg-[#CCFF00]/8'
                    : 'border-theme-border bg-theme-soft'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-theme-ink">{c.label}</p>
                    <p className="mt-0.5 text-[11px] text-theme-muted">Target: {c.target}</p>
                  </div>
                  {c.passed ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#009E04] dark:text-[#CCFF00]" />
                  ) : (
                    <AlertTriangle className="h-4 w-4 shrink-0 text-amber-500" />
                  )}
                </div>
                <div className="mt-3 flex items-center justify-between text-xs">
                  <span className="rh-mono font-semibold text-theme-ink">{c.current}</span>
                  <span className="rh-mono text-[11px] text-theme-muted">
                    {c.points}/{c.maxPoints} pts
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
        )}

        <div className="mb-8 grid gap-6 lg:grid-cols-2">
          <div className="rh-surface-panel p-6">
            <h2 className="mb-5 flex items-center gap-2 font-semibold">
              <Clock className="h-4 w-4 text-[#009E04] dark:text-[#CCFF00]" /> Performance by IST Session Window
            </h2>
            <div className="space-y-3">
              {windows.map((item) => (
                <div key={item.window} className="flex items-center gap-4">
                  <span className="rh-mono w-28 text-xs text-theme-muted">{item.window}</span>
                  <div className="relative h-7 flex-1 overflow-hidden rounded-full bg-theme-soft">
                    <div
                      className={`h-full rounded-full ${
                        item.winRate >= 60 ? 'bg-[#00C805]/30' : item.winRate >= 50 ? 'bg-amber-400/40' : 'bg-[#FF5000]/30'
                      }`}
                      style={{ width: `${Math.max(8, item.winRate)}%` }}
                    />
                    <span className="rh-mono absolute inset-0 flex items-center justify-between px-3 text-xs font-medium">
                      <span>{item.winRate}% ({item.trades} trades)</span>
                      <span>{item.pnl >= 0 ? '+' : '-'}₹{Math.abs(item.pnl).toLocaleString('en-IN')}</span>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rh-surface-panel p-6">
            <h2 className="mb-5 flex items-center gap-2 font-semibold">
              <PieChart className="h-4 w-4 text-[#009E04] dark:text-[#CCFF00]" /> By Contract
            </h2>
            <div className="space-y-4">
              {instrumentMap.map((item) => (
                <div key={item.name}>
                  <div className="mb-1.5 flex items-center justify-between text-sm">
                    <span className="font-semibold">{item.name}</span>
                    <span className={`rh-mono font-semibold ${item.pnl >= 0 ? 'text-[#009E04] dark:text-[#00C805]' : 'text-[#FF5000]'}`}>
                      {item.pnl >= 0 ? '+' : '-'}₹{Math.abs(item.pnl).toLocaleString('en-IN')}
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
            <h2 className="mb-4 flex items-center gap-2 font-semibold">
              <BarChart3 className="h-4 w-4 text-[#009E04] dark:text-[#CCFF00]" /> Emotion &amp; AI Coach Readout
            </h2>
            <div className="space-y-2.5 text-xs">
              {!premium ? (
                <div className="rounded-xl bg-theme-soft p-3">
                  <p className="font-semibold text-theme-ink">AI Coach readout is Premium.</p>
                  <p className="mt-1 text-theme-muted">Upgrade to ₹399/month for emotion, weekday, and go-live diagnosis.</p>
                  <Link href="/pricing" className="mt-2 inline-flex font-semibold text-[#008f04] hover:underline dark:text-[#CCFF00]">
                    See Premium →
                  </Link>
                </div>
              ) : report.personalizedInsights.length > 0 ? (
                report.personalizedInsights.map((line, i) => (
                  <div key={i} className="flex items-start gap-2 rounded-xl bg-theme-soft p-3">
                    <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#008f04] dark:text-[#CCFF00]" />
                    <span>{line}</span>
                  </div>
                ))
              ) : (
                <p className="text-theme-muted">
                  Complete trades on /trade and tag your post-trade emotion to correlate Calm vs FOMO P&amp;L.
                </p>
              )}
            </div>
          </div>

          <div className="rh-surface-panel p-6">
            <h2 className="mb-4 flex items-center gap-2 font-semibold">
              <Award className="h-4 w-4 text-[#009E04] dark:text-[#CCFF00]" /> Discipline Milestones ({milestones.filter((m) => m.earned).length}/8)
            </h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {milestones.map((ach) => (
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
