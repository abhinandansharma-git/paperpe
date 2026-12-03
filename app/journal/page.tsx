'use client';

import { useState } from 'react';
import { Plus, Calendar, TrendingUp, TrendingDown, Tag, MessageSquare, Download } from 'lucide-react';

const journalEntries = [
  { id: 1, date: '02 Mar 2026', symbol: 'NIFTY 22400 CE', type: 'BUY', entry: 145, exit: 198, qty: 50, pnl: 2650, pnlPct: 36.5, tags: ['Breakout', 'ORB'], notes: 'Clean breakout above 22350. Entered on retest. Target hit in 45 mins.', emotion: 'confident', rating: 5 },
  { id: 2, date: '02 Mar 2026', symbol: 'BANKNIFTY 47800 PE', type: 'SELL', entry: 220, exit: 185, qty: 25, pnl: 875, pnlPct: 15.9, tags: ['Mean Reversion'], notes: 'Sold premium expecting theta decay. Worked well.', emotion: 'calm', rating: 4 },
  { id: 3, date: '01 Mar 2026', symbol: 'RELIANCE', type: 'BUY', entry: 2845, exit: 2812, qty: 10, pnl: -330, pnlPct: -1.2, tags: ['Swing', 'Support'], notes: 'Support broke. Should have waited for confirmation. Lesson learned.', emotion: 'frustrated', rating: 2 },
  { id: 4, date: '01 Mar 2026', symbol: 'TATASTEEL', type: 'BUY', entry: 142, exit: 156, qty: 100, pnl: 1400, pnlPct: 9.8, tags: ['Momentum', 'Sector'], notes: 'Metal sector strong. Followed sector momentum.', emotion: 'confident', rating: 4 },
  { id: 5, date: '28 Feb 2026', symbol: 'NIFTY 22200 PE', type: 'BUY', entry: 95, exit: 78, qty: 75, pnl: -1275, pnlPct: -17.8, tags: ['Reversal'], notes: 'Tried to catch falling knife. Wait for confirmation next time.', emotion: 'anxious', rating: 1 },
];

const emotionEmoji: Record<string, string> = {
  confident: '😎',
  calm: '😌',
  anxious: '😰',
  frustrated: '😤',
  neutral: '😐',
};

export default function JournalPage() {
  const [entries] = useState(journalEntries);
  const [filter, setFilter] = useState<'all' | 'winners' | 'losers'>('all');

  const visibleEntries = entries.filter((e) => {
    if (filter === 'winners') return e.pnl > 0;
    if (filter === 'losers') return e.pnl < 0;
    return true;
  });

  const totalPnl = entries.reduce((sum, e) => sum + e.pnl, 0);
  const winRate = ((entries.filter((e) => e.pnl > 0).length / entries.length) * 100).toFixed(0);

  return (
    <div className="min-h-screen bg-theme-soft text-theme-ink">
      <section className="border-b border-theme-border bg-theme-bg px-6 py-12">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="rh-kicker">Execution Ledger</p>
            <h1 className="rh-serif mt-2 text-4xl font-normal">Trade Journal</h1>
            <p className="mt-2 text-sm text-theme-muted">
              Review setups, discipline tags, and emotional states across every paper trade.
            </p>
          </div>
          <div className="flex gap-3">
            <button className="rh-pill-outline-light text-xs">
              <Download className="h-3.5 w-3.5" /> Export CSV
            </button>
            <button className="rh-pill-dark text-xs">
              <Plus className="h-4 w-4" /> Log Entry
            </button>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-6xl px-6 py-10">
        <div className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-4">
          <div className="rh-surface-panel p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-theme-muted">Total P&amp;L</p>
            <p className={`rh-mono mt-2 text-2xl font-semibold ${totalPnl >= 0 ? 'text-[#009E04] dark:text-[#00C805]' : 'text-[#e04400] dark:text-[#FF5000]'}`}>
              {totalPnl >= 0 ? '+' : ''}₹{totalPnl.toLocaleString('en-IN')}
            </p>
          </div>
          <div className="rh-surface-panel p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-theme-muted">Win Rate</p>
            <p className="rh-mono mt-2 text-2xl font-semibold">{winRate}%</p>
          </div>
          <div className="rh-surface-panel p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-theme-muted">Logged Trades</p>
            <p className="rh-mono mt-2 text-2xl font-semibold">{entries.length}</p>
          </div>
          <div className="rh-surface-panel p-5">
            <p className="rh-kicker">Avg Discipline</p>
            <p className="rh-mono mt-2 text-2xl font-semibold">
              {(entries.reduce((s, e) => s + e.rating, 0) / entries.length).toFixed(1)} / 5
            </p>
          </div>
        </div>

        <div className="mb-6 flex flex-wrap gap-2">
          {(['all', 'winners', 'losers'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`rounded-full px-4 py-2 text-xs font-semibold capitalize transition-all ${
                filter === f
                  ? 'bg-[#0d0f0d] text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black'
                  : 'border border-theme-border bg-theme-card text-theme-muted'
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        <div className="space-y-4">
          {visibleEntries.map((entry) => (
            <div key={entry.id} className="rh-surface-panel p-6">
              <div className="mb-4 flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-2xl ${
                      entry.pnl >= 0
                        ? 'bg-[#00C805]/15 text-[#009E04] dark:text-[#00C805]'
                        : 'bg-[#FF5000]/15 text-[#e04400] dark:text-[#FF5000]'
                    }`}
                  >
                    {entry.pnl >= 0 ? <TrendingUp className="h-5 w-5" /> : <TrendingDown className="h-5 w-5" />}
                  </div>
                  <div>
                    <p className="text-lg font-semibold">{entry.symbol}</p>
                    <div className="mt-0.5 flex flex-wrap items-center gap-3 text-xs text-theme-muted">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" /> {entry.date}
                      </span>
                      <span className={`font-semibold ${entry.type === 'BUY' ? 'text-[#009E04] dark:text-[#00C805]' : 'text-[#e04400] dark:text-[#FF5000]'}`}>
                        {entry.type}
                      </span>
                      <span className="rh-mono">Qty: {entry.qty}</span>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`rh-mono text-xl font-semibold ${entry.pnl >= 0 ? 'text-[#009E04] dark:text-[#00C805]' : 'text-[#e04400] dark:text-[#FF5000]'}`}>
                    {entry.pnl >= 0 ? '+' : ''}₹{entry.pnl.toLocaleString('en-IN')}
                  </p>
                  <p className={`rh-mono text-xs ${entry.pnl >= 0 ? 'text-[#009E04] dark:text-[#00C805]' : 'text-[#e04400] dark:text-[#FF5000]'}`}>
                    {entry.pnl >= 0 ? '+' : ''}
                    {entry.pnlPct}%
                  </p>
                </div>
              </div>

              <div className="mb-4 flex flex-wrap items-center gap-3 text-xs text-theme-muted">
                <span className="rh-mono rounded-full bg-theme-soft px-3 py-1">Entry ₹{entry.entry}</span>
                <span>→</span>
                <span className="rh-mono rounded-full bg-theme-soft px-3 py-1">Exit ₹{entry.exit}</span>
                <span className="text-lg">{emotionEmoji[entry.emotion]}</span>
                <div className="ml-auto flex gap-0.5 text-sm">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <span key={s} className={s <= entry.rating ? 'text-[#009E04] dark:text-[#CCFF00]' : 'text-theme-border'}>
                      ★
                    </span>
                  ))}
                </div>
              </div>

              <div className="mb-3 flex flex-wrap gap-2">
                {entry.tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1 rounded-full bg-[#0d0f0d] px-3 py-1 text-[11px] font-medium text-[#CCFF00] dark:bg-[#CCFF00]/15"
                  >
                    <Tag className="h-3 w-3" /> {tag}
                  </span>
                ))}
              </div>

              <div className="flex items-start gap-2 rounded-2xl bg-theme-soft p-3.5 text-sm text-theme-muted">
                <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-theme-ink" />
                {entry.notes}
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
