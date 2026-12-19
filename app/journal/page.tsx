'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  Brain,
  Calendar,
  Cloud,
  Download,
  Laptop,
  MessageSquare,
  Plus,
  Sparkles,
  Tag,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { subscribeAuthState, syncFirebaseSession } from '@/lib/firebase/client';
import {
  EMOTION_OPTIONS,
  analyzeTraderBehavior,
  coachSingleTrade,
  decodeTradeNotes,
  encodeTradeNotes,
  type PaperTradeLike,
  type TraderEmotion,
} from '@/lib/trading/coach';
import { DEFAULT_VIRTUAL_CAPITAL } from '@/lib/trading/instruments';

const LOCAL_STORAGE_KEY = 'paperpe_demo_trades_v1';

const SAMPLE_PREVIEW_TRADES: PaperTradeLike[] = [
  {
    id: 'sample-1',
    symbol: 'NIFTY FUT',
    instrument_type: 'FUTURES',
    direction: 'LONG',
    quantity: 65,
    lot_size: 65,
    entry_price: 25680,
    exit_price: 25765,
    stop_loss: 25630,
    target: 25765,
    status: 'CLOSED',
    pnl: 5412,
    created_at: '2026-12-10T04:45:00Z', // 10:15 IST Thu
    closed_at: '2026-12-10T05:35:00Z',
    notes: encodeTradeNotes({
      note: 'Liquidity sweep hammer above VWAP.',
      setup: 'Liquidity Sweep Reversal',
      candlePattern: 'Liquidity Sweep Wick',
      emotion: 'calm',
      simulatedTimeIst: '10:15',
    }),
  },
  {
    id: 'sample-2',
    symbol: 'BANKNIFTY FUT',
    instrument_type: 'FUTURES',
    direction: 'SHORT',
    quantity: 30,
    lot_size: 30,
    entry_price: 63920,
    exit_price: 63790,
    stop_loss: 63990,
    target: 63780,
    status: 'CLOSED',
    pnl: 3810,
    created_at: '2026-12-11T05:10:00Z', // 10:40 IST Fri
    closed_at: '2026-12-11T06:00:00Z',
    notes: encodeTradeNotes({
      note: 'Clean VWAP rejection below round number.',
      setup: 'VWAP Pullback',
      candlePattern: 'Shooting Star Rejection',
      emotion: 'confident',
      simulatedTimeIst: '10:40',
    }),
  },
  {
    id: 'sample-3',
    symbol: 'NIFTY FUT',
    instrument_type: 'FUTURES',
    direction: 'LONG',
    quantity: 65,
    lot_size: 65,
    entry_price: 25890,
    exit_price: 25835,
    stop_loss: null,
    target: 25920,
    status: 'CLOSED',
    pnl: -3680,
    created_at: '2026-12-14T03:48:00Z', // 09:18 IST Mon (early chop)
    closed_at: '2026-12-14T04:02:00Z',
    notes: encodeTradeNotes({
      note: 'Chased opening spike without stop loss.',
      setup: 'Impulse Scalp',
      candlePattern: 'Extended Chase Candle',
      emotion: 'fomo',
      simulatedTimeIst: '09:18',
    }),
  },
  {
    id: 'sample-4',
    symbol: 'NIFTY FUT',
    instrument_type: 'FUTURES',
    direction: 'SHORT',
    quantity: 130,
    lot_size: 65,
    entry_price: 25825,
    exit_price: 25860,
    stop_loss: 25905,
    target: 25805,
    status: 'CLOSED',
    pnl: -4690,
    created_at: '2026-12-14T04:10:00Z', // 8 min after loss -> revenge!
    closed_at: '2026-12-14T04:24:00Z',
    notes: encodeTradeNotes({
      note: 'Doubled size right after opening loss.',
      setup: 'Impulse Scalp',
      candlePattern: 'Extended Chase Candle',
      emotion: 'angry',
      simulatedTimeIst: '09:40',
    }),
  },
];

export default function JournalPage() {
  const [trades, setTrades] = useState<PaperTradeLike[]>(SAMPLE_PREVIEW_TRADES);
  const [sourceMode, setSourceMode] = useState<'cloud' | 'local' | 'sample'>('sample');
  const [filter, setFilter] = useState<'all' | 'winners' | 'losers' | 'mistakes'>('all');
  const [fbUserToken, setFbUserToken] = useState<string | null>(null);
  const [premium, setPremium] = useState(false);
  const [digestStatus, setDigestStatus] = useState<string | null>(null);

  const loadLocalOrSample = useCallback(() => {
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
      // ignore storage errors
    }
    setTrades(SAMPLE_PREVIEW_TRADES);
    setSourceMode('sample');
  }, []);

  useEffect(() => {
    const unsub = subscribeAuthState(async (user) => {
      if (!user) {
        setFbUserToken(null);
        setPremium(false);
        loadLocalOrSample();
        return;
      }
      try {
        const token = await syncFirebaseSession(user);
        setFbUserToken(token);
        const meRes = await fetch('/api/account/me', { headers: { Authorization: `Bearer ${token}` } });
        if (meRes.ok) {
          const me = await meRes.json();
          setPremium(Boolean(me.premium));
        }
        const res = await fetch('/api/trade', { headers: { Authorization: `Bearer ${token}` } });
        if (!res.ok) {
          loadLocalOrSample();
          return;
        }
        const data = await res.json();
        if (Array.isArray(data.trades) && data.trades.length > 0) {
          setTrades(data.trades);
          setSourceMode('cloud');
        } else {
          loadLocalOrSample();
        }
      } catch {
        loadLocalOrSample();
      }
    });
    return () => unsub();
  }, [loadLocalOrSample]);

  const report = useMemo(() => analyzeTraderBehavior(trades, DEFAULT_VIRTUAL_CAPITAL), [trades]);

  const scorecardUrl = useMemo(() => {
    const params = new URLSearchParams({
      name: sourceMode === 'cloud' ? 'Cloud Trader' : sourceMode === 'local' ? 'Practice Trader' : 'PaperPe Preview',
      score: String(report.disciplineScore),
      winRate: String(report.winRate),
      dd: String(report.maxDrawdownPct),
      pnl: String(Math.round(report.totalPnl)),
      trades: String(report.closedTrades),
      setup: report.setupStats[0]?.setup || 'VWAP Pullback',
    });
    return `/api/trade/scorecard?${params.toString()}`;
  }, [report, sourceMode]);

  const sendSelfDigest = async () => {
    if (!premium) {
      setDigestStatus('Weekly AI Coach digest is a Premium ₹399/month feature.');
      return;
    }
    if (!fbUserToken) return;
    setDigestStatus('Sending digest...');
    try {
      const res = await fetch('/api/trade/weekly-digest?self=1', {
        method: 'POST',
        headers: { Authorization: `Bearer ${fbUserToken}` },
      });
      setDigestStatus(res.ok ? 'Weekly AI Coach Digest sent to your email!' : 'Could not send digest email right now.');
    } catch {
      setDigestStatus('Network error sending digest.');
    }
  };

  const updateEmotion = async (trade: PaperTradeLike, emotion: TraderEmotion) => {
    if (sourceMode === 'sample') return;
    if (sourceMode === 'cloud' && fbUserToken) {
      const res = await fetch('/api/trade', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${fbUserToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ action: 'UPDATE_EMOTION', tradeId: trade.id, emotion }),
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data.trades)) {
        setTrades(data.trades);
      }
    } else if (sourceMode === 'local') {
      const updated = trades.map((t) => {
        if (t.id !== trade.id) return t;
        const meta = decodeTradeNotes(t.notes);
        return { ...t, notes: encodeTradeNotes({ ...meta, emotion }) };
      });
      setTrades(updated);
      try {
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // ignore
      }
    }
  };

  const visibleTrades = useMemo(() => {
    const closedOrOpen = trades;
    return closedOrOpen.filter((t) => {
      const pnl = Number(t.pnl || 0);
      const mistakes = coachSingleTrade(t, trades, DEFAULT_VIRTUAL_CAPITAL).mistakes;
      if (filter === 'winners') return t.status === 'CLOSED' && pnl > 0;
      if (filter === 'losers') return t.status === 'CLOSED' && pnl < 0;
      if (filter === 'mistakes') return mistakes.length > 0;
      return true;
    });
  }, [trades, filter]);

  const exportCsv = () => {
    const header = ['Date', 'Symbol', 'Side', 'Entry', 'Exit', 'Qty', 'Status', 'NetPnL', 'Setup', 'Pattern', 'Emotion', 'Notes'];
    const rows = trades.map((t) => {
      const m = decodeTradeNotes(t.notes);
      return [
        new Date(t.created_at).toLocaleDateString('en-IN'),
        t.symbol,
        t.direction,
        t.entry_price,
        t.exit_price ?? '',
        t.quantity,
        t.status,
        t.pnl ?? '',
        m.setup || '',
        m.candlePattern || '',
        m.emotion || '',
        `"${m.note.replace(/"/g, '""')}"`,
      ];
    });
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'paperpe-fitbit-journal.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-theme-soft text-theme-ink">
      <section className="border-b border-theme-border bg-theme-bg px-6 py-11">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="rh-kicker">Fitbit for Traders · AI Behavioral Ledger</p>
            <h1 className="rh-serif mt-2 text-4xl font-normal">Trade Journal That Teaches</h1>
            <p className="mt-2 max-w-2xl text-sm text-theme-muted">
              {sourceMode === 'cloud'
                ? 'Synced live with your PaperPe ₹10L cloud account — diagnosing weekdays, setups, candle leaks & emotions.'
                : sourceMode === 'local'
                  ? 'Loaded from your local browser practice desk — sign in to sync across devices.'
                  : 'Sample diagnostic preview below — place trades on /trade to unlock your personal AI behavior audit.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-theme-border bg-theme-card px-3.5 py-2 text-xs font-medium">
              {sourceMode === 'cloud' ? <Cloud className="h-3.5 w-3.5 text-[#00C805]" /> : <Laptop className="h-3.5 w-3.5" />}
              {sourceMode === 'cloud' ? 'Cloud Synced' : sourceMode === 'local' ? 'Browser Demo' : 'Sample Preview'}
            </span>
            {premium ? (
              <a
                href={scorecardUrl}
                download="paperpe-discipline-scorecard.png"
                className="rh-pill-outline-light text-xs"
              >
                Share Scorecard PNG
              </a>
            ) : (
              <Link href="/pricing" className="rh-pill-outline-light text-xs">
                Scorecard · Premium
              </Link>
            )}
            {fbUserToken && (
              <button type="button" onClick={sendSelfDigest} className="rh-pill-outline-light text-xs">
                Email Coach Digest
              </button>
            )}
            <button type="button" onClick={exportCsv} className="rh-pill-outline-light text-xs">
              <Download className="h-3.5 w-3.5" /> Export CSV
            </button>
            <Link href="/trade" className="rh-pill-dark text-xs">
              <Plus className="h-4 w-4" /> Trade &amp; Replay
            </Link>
          </div>
        </div>
        {digestStatus && (
          <p className="mx-auto mt-3 max-w-6xl text-xs font-medium text-[#008f04] dark:text-[#CCFF00]">
            {digestStatus}
          </p>
        )}
      </section>

      <main className="mx-auto max-w-6xl px-6 py-9">
        {/* Top Fitbit KPIs */}
        <div className="mb-7 grid grid-cols-2 gap-4 md:grid-cols-6">
          <div className="rh-surface-panel p-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-theme-muted">Net P&amp;L</p>
            <p className={`rh-mono mt-1.5 text-xl font-semibold ${report.totalPnl >= 0 ? 'text-[#009E04] dark:text-[#00C805]' : 'text-[#e04400] dark:text-[#FF5000]'}`}>
              {report.totalPnl >= 0 ? '+' : '-'}₹{Math.abs(Math.round(report.totalPnl)).toLocaleString('en-IN')}
            </p>
          </div>
          <div className="rh-surface-panel p-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-theme-muted">Win Rate</p>
            <p className="rh-mono mt-1.5 text-xl font-semibold">{report.winRate}%</p>
          </div>
          <div className="rh-surface-panel p-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-theme-muted">Discipline</p>
            <p className="rh-mono mt-1.5 text-xl font-semibold text-[#008f04] dark:text-[#CCFF00]">
              {report.disciplineScore}/100
            </p>
          </div>
          <div className="rh-surface-panel p-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-theme-muted">Max Drawdown</p>
            <p className="rh-mono mt-1.5 text-xl font-semibold text-[#FF5000]">
              {report.maxDrawdownPct}%
            </p>
          </div>
          <div className="rh-surface-panel p-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-theme-muted">Go-Live Ready</p>
            <Link href="/analytics" className="rh-mono mt-1.5 block text-xl font-semibold text-[#008f04] hover:underline dark:text-[#CCFF00]">
              {report.goLiveReadiness.score}/100
            </Link>
          </div>
          <div className="rh-surface-panel p-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-theme-muted">Risk / Trade</p>
            <p className="rh-mono mt-1.5 text-xl font-semibold">
              {report.avgRiskPerTradePct > 0 ? `${report.avgRiskPerTradePct}%` : '—'}
            </p>
          </div>
        </div>

        {/* AI Trading Coach Personalized Diagnosis */}
        <div className="mb-8 rounded-3xl border border-[#CCFF00]/30 bg-theme-card p-6">
          <div className="mb-3 flex items-center gap-2">
            <Brain className="h-5 w-5 text-[#008f04] dark:text-[#CCFF00]" />
            <h2 className="text-base font-semibold">AI Coach Pattern Diagnosis</h2>
          </div>
          {!premium ? (
            <div className="rounded-2xl bg-theme-soft p-4 text-sm">
              <p className="font-semibold text-theme-ink">Coach diagnosis is Premium.</p>
              <p className="mt-2 text-theme-muted">
                Premium reviews closed trades for weekday leaks, revenge entries, emotion vs P&amp;L, and go-live readiness.
              </p>
              <Link href="/pricing" className="mt-3 inline-flex rounded-full bg-[#CCFF00] px-4 py-1.5 text-xs font-semibold text-black">
                Unlock AI Coach · ₹399/month
              </Link>
            </div>
          ) : report.personalizedInsights.length === 0 ? (
            <p className="text-sm text-theme-muted">Close more trades and log emotions to unlock personalized edge discoveries.</p>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {report.personalizedInsights.map((ins, i) => (
                <div key={i} className="flex items-start gap-2.5 rounded-2xl border border-theme-border bg-theme-soft p-3.5 text-sm">
                  <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#008f04] dark:text-[#CCFF00]" />
                  <span>{ins}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Shareable Discipline Scorecard Preview */}
        <div className="mb-8 grid items-center gap-6 rounded-3xl border border-theme-border bg-theme-card p-6 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="rh-kicker">Shareable Report Card</p>
            <h2 className="rh-serif mt-1 text-2xl font-normal">Your Live Discipline Scorecard</h2>
            <p className="mt-2 text-xs leading-relaxed text-theme-muted">
              Generated dynamically from your trades, drawdown &amp; AI Coach score. Download the 1200×675 PNG or share on WhatsApp / X.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <a
                href={scorecardUrl}
                download="paperpe-discipline-scorecard.png"
                className="rh-pill-dark text-xs"
              >
                <Download className="h-3.5 w-3.5" /> Download PNG
              </a>
              <a
                href={`https://wa.me/?text=${encodeURIComponent(`My PaperPe Discipline Score: ${report.disciplineScore}/100 | Win Rate: ${report.winRate}% | Max DD: ${report.maxDrawdownPct}%. Practice free on https://paperpe.in/trade`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="rh-pill-outline-light text-xs"
              >
                Share on WhatsApp
              </a>
              <a
                href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(`My @paperpe_in AI Trading Coach Discipline Score is ${report.disciplineScore}/100 (${report.winRate}% win rate, ${report.maxDrawdownPct}% max DD). Practice free at https://paperpe.in/trade`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="rh-pill-outline-light text-xs"
              >
                Share on X
              </a>
            </div>
          </div>
          <div className="lg:col-span-7">
            <img
              src={scorecardUrl}
              alt="PaperPe Discipline Scorecard"
              className="w-full rounded-2xl border border-theme-border shadow-lg"
            />
          </div>
        </div>

        {/* 3 Diagnostic Grids: Weekday + Setup/Candle + Emotion */}
        <div className="mb-8 grid gap-6 lg:grid-cols-3">
          {/* Weekday Breakdown */}
          <div className="rh-surface-panel p-5">
            <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider">Weekday Edge</h3>
            <div className="space-y-2.5 text-xs">
              {report.weekdayStats.length === 0 ? (
                <p className="text-theme-muted">No closed trades yet.</p>
              ) : (
                report.weekdayStats.map((w) => (
                  <div key={w.day} className="flex items-center justify-between rounded-xl bg-theme-soft px-3 py-2">
                    <span className="font-semibold">{w.day} ({w.trades})</span>
                    <span className="rh-mono text-theme-muted">{w.winRate}% win</span>
                    <span className={`rh-mono font-semibold ${w.pnl >= 0 ? 'text-[#00C805]' : 'text-[#FF5000]'}`}>
                      {w.pnl >= 0 ? '+' : '-'}₹{Math.abs(w.pnl).toLocaleString('en-IN')}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Setup & Candle Performance */}
          <div className="rh-surface-panel p-5">
            <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider">Setup &amp; Candle Win Rates</h3>
            <div className="space-y-2.5 text-xs">
              {report.setupStats.slice(0, 3).map((s) => (
                <div key={s.setup} className="flex items-center justify-between rounded-xl bg-theme-soft px-3 py-2">
                  <span className="truncate font-semibold">{s.setup}</span>
                  <span className={`rh-mono font-semibold ${s.pnl >= 0 ? 'text-[#00C805]' : 'text-[#FF5000]'}`}>
                    {s.winRate}% ({s.trades})
                  </span>
                </div>
              ))}
              {report.candleStats.slice(0, 2).map((c) => (
                <div key={c.pattern} className="flex items-center justify-between rounded-xl border border-theme-border px-3 py-2">
                  <span className="truncate text-theme-muted">Candle: {c.pattern}</span>
                  <span className="rh-mono font-semibold">{c.winRate}%</span>
                </div>
              ))}
            </div>
          </div>

          {/* Emotion Correlation */}
          <div className="rh-surface-panel p-5">
            <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider">Emotion vs P&amp;L</h3>
            <div className="space-y-2 text-xs">
              {report.emotionStats.map((em) => (
                <div key={em.emotion} className="flex items-center justify-between rounded-xl bg-theme-soft px-3 py-2">
                  <span>
                    {em.emoji} <strong>{em.label}</strong> ({em.trades})
                  </span>
                  <span className="rh-mono text-theme-muted">{em.winRate}%</span>
                  <span className={`rh-mono font-semibold ${em.pnl >= 0 ? 'text-[#00C805]' : 'text-[#FF5000]'}`}>
                    {em.pnl >= 0 ? '+' : '-'}₹{Math.abs(em.pnl).toLocaleString('en-IN')}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="mb-5 flex flex-wrap gap-2">
          {(['all', 'winners', 'losers', 'mistakes'] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`rounded-full px-4 py-2 text-xs font-semibold capitalize transition ${
                filter === f
                  ? 'bg-[#0d0f0d] text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black'
                  : 'border border-theme-border bg-theme-card text-theme-muted'
              }`}
            >
              {f === 'mistakes' ? 'With Mistakes' : f}
            </button>
          ))}
        </div>

        {/* Trade Ledger Cards */}
        <div className="space-y-4">
          {visibleTrades.map((trade) => {
            const meta = decodeTradeNotes(trade.notes);
            const coach = coachSingleTrade(trade, trades, DEFAULT_VIRTUAL_CAPITAL);
            const pnl = Number(trade.pnl || 0);
            const emObj = EMOTION_OPTIONS.find((e) => e.id === meta.emotion);

            return (
              <div key={trade.id} className="rh-surface-panel p-6">
                <div className="mb-3 flex flex-wrap items-start justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-2xl ${
                        pnl >= 0
                          ? 'bg-[#00C805]/15 text-[#009E04] dark:text-[#00C805]'
                          : 'bg-[#FF5000]/15 text-[#e04400] dark:text-[#FF5000]'
                      }`}
                    >
                      {pnl >= 0 ? <TrendingUp className="h-5 w-5" /> : <TrendingDown className="h-5 w-5" />}
                    </div>
                    <div>
                      <p className="text-lg font-semibold">{trade.symbol}</p>
                      <div className="mt-0.5 flex flex-wrap items-center gap-3 text-xs text-theme-muted">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" /> {new Date(trade.created_at).toLocaleDateString('en-IN')}
                        </span>
                        <span className="font-semibold">{trade.direction}</span>
                        <span className="rh-mono">Qty: {trade.quantity}</span>
                        {meta.mode === 'REPLAY' && (
                          <span className="rounded bg-[#CCFF00]/15 px-2 py-0.5 text-[10px] font-semibold text-[#008f04] dark:text-[#CCFF00]">
                            REPLAY
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    {trade.status === 'CLOSED' ? (
                      <p className={`rh-mono text-xl font-semibold ${pnl >= 0 ? 'text-[#009E04] dark:text-[#00C805]' : 'text-[#e04400] dark:text-[#FF5000]'}`}>
                        {pnl >= 0 ? '+' : '-'}₹{Math.abs(Math.round(pnl)).toLocaleString('en-IN')}
                      </p>
                    ) : (
                      <span className="rounded-full bg-[#CCFF00]/15 px-3 py-1 text-xs font-semibold text-[#008f04] dark:text-[#CCFF00]">
                        OPEN POSITION
                      </span>
                    )}
                    {premium && (
                      <p className="rh-mono mt-0.5 text-xs text-theme-muted">Coach Score: {coach.score}/100</p>
                    )}
                  </div>
                </div>

                <div className="mb-3 flex flex-wrap items-center gap-2 text-xs">
                  <span className="rh-mono rounded-full bg-theme-soft px-3 py-1">Entry ₹{trade.entry_price}</span>
                  {trade.exit_price && <span className="rh-mono rounded-full bg-theme-soft px-3 py-1">Exit ₹{trade.exit_price}</span>}
                  {meta.setup && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#0d0f0d] px-3 py-1 text-[11px] font-medium text-[#CCFF00] dark:bg-[#CCFF00]/15">
                      <Tag className="h-3 w-3" /> {meta.setup}
                    </span>
                  )}
                  {meta.candlePattern && (
                    <span className="rounded-full border border-theme-border px-3 py-1 text-[11px] text-theme-muted">
                      {meta.candlePattern}
                    </span>
                  )}
                  {emObj && <span className="rounded-full bg-theme-soft px-3 py-1">{emObj.emoji} {emObj.label}</span>}
                </div>

                {meta.note && (
                  <div className="mb-3 flex items-start gap-2 rounded-2xl bg-theme-soft p-3 text-xs text-theme-muted">
                    <MessageSquare className="mt-0.5 h-3.5 w-3.5 shrink-0 text-theme-ink" />
                    <span>{meta.note}</span>
                  </div>
                )}

                {premium && coach.mistakes.length > 0 && (
                  <div className="mb-3 space-y-1 rounded-2xl border border-[#FF5000]/30 bg-[#FF5000]/10 p-3 text-xs">
                    {coach.mistakes.map((m) => (
                      <p key={m.code} className="flex items-start gap-1.5 text-[#e04400] dark:text-[#FF5000]">
                        <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        <span>
                          <strong>{m.title}:</strong> {m.recommendation}
                        </span>
                      </p>
                    ))}
                  </div>
                )}

                {sourceMode !== 'sample' && (
                  <div className="flex flex-wrap items-center gap-1.5 border-t border-theme-border pt-3 text-[11px]">
                    <span className="mr-1 text-theme-muted">Emotion:</span>
                    {EMOTION_OPTIONS.map((em) => (
                      <button
                        key={em.id}
                        type="button"
                        onClick={() => updateEmotion(trade, em.id)}
                        className={`rounded-full px-2.5 py-1 transition ${
                          meta.emotion === em.id
                            ? 'bg-[#CCFF00] font-semibold text-black'
                            : 'bg-theme-soft text-theme-muted hover:text-theme-ink'
                        }`}
                      >
                        {em.emoji} {em.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
