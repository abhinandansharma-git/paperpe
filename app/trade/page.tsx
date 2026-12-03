'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Check, Clock, ShieldCheck } from 'lucide-react';

const INSTRUMENTS = [
  { symbol: 'NIFTY 24NOV FUT', price: 24352.4, lot: 75 },
  { symbol: 'BANKNIFTY 24NOV FUT', price: 52180.15, lot: 35 },
  { symbol: 'GOLDM DEC FUT', price: 78450, lot: 10 },
  { symbol: 'CRUDEOILM DEC FUT', price: 6890, lot: 10 },
];

export default function TradePage() {
  const [selected, setSelected] = useState(0);
  const [side, setSide] = useState<'BUY' | 'SELL'>('BUY');
  const [lots, setLots] = useState(1);
  const [orders, setOrders] = useState<{ symbol: string; side: string; lots: number; price: number }[]>([]);

  const inst = INSTRUMENTS[selected];
  const marginEstimate = Math.round(inst.price * inst.lot * lots * 0.12);

  const placeSimulated = () => {
    setOrders((prev) => [{ symbol: inst.symbol, side, lots, price: inst.price }, ...prev.slice(0, 3)]);
  };

  return (
    <div className="min-h-screen bg-theme-bg text-theme-ink">
      <section className="mx-auto max-w-6xl px-6 py-20">
        <div className="grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-[#0d0f0d] px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#CCFF00] dark:border dark:border-[#CCFF00]/30 dark:bg-[#CCFF00]/15 dark:text-[#CCFF00]">
              <Clock className="h-3.5 w-3.5" /> Paper Trading Beta Preview
            </span>
            <h1 className="rh-serif mt-6 text-4xl font-normal leading-[0.98] text-theme-ink sm:text-5xl lg:text-6xl">
              Practice order execution without risking capital.
            </h1>
            <p className="mt-5 max-w-lg text-[17px] leading-7 text-theme-muted">
              We are finalizing live multi-leg order routing and real-time leaderboard sync for the full web terminal. Meanwhile, test the instant ticket preview or explore your dashboard, charts, and calculators.
            </p>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-theme-border bg-theme-soft p-5">
                <p className="rh-kicker">Available Now</p>
                <p className="mt-2 text-sm leading-6 text-theme-muted">
                  TradingView indicators, dashboard downloads, live NSE Max Pain &amp; PCR, and 8 free calculators.
                </p>
              </div>
              <div className="rounded-2xl border border-theme-border bg-theme-soft p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-theme-muted">Rolling Out Next</p>
                <p className="mt-2 text-sm leading-6 text-theme-muted">
                  Full virtual position persistence, automated MTM ledger, and weekly contest ranking sync.
                </p>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/dashboard" className="rh-pill-dark">
                Go to Dashboard <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link href="/charts" className="rh-pill-outline-light">
                Open Legend Charts
              </Link>
              <Link href="/tools" className="rh-pill-outline-light">
                Free Calculators
              </Link>
            </div>
          </div>

          <div className="rh-surface-panel p-7 shadow-lg">
            <div className="flex items-center justify-between border-b border-theme-border pb-4">
              <div>
                <p className="rh-kicker">Interactive Sandbox</p>
                <p className="mt-1 text-lg font-semibold">Simulated Order Ticket</p>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-theme-soft px-3 py-1 text-xs font-medium text-theme-ink">
                <ShieldCheck className="h-3.5 w-3.5 text-[#009E04] dark:text-[#00C805]" /> ₹10,00,000 Virtual
              </span>
            </div>

            <div className="mt-5 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs uppercase tracking-wider text-theme-muted">Contract</label>
                <div className="grid grid-cols-2 gap-2">
                  {INSTRUMENTS.map((item, idx) => (
                    <button
                      key={item.symbol}
                      type="button"
                      onClick={() => setSelected(idx)}
                      className={`rounded-xl border px-3 py-2.5 text-left text-xs transition-all ${
                        selected === idx
                          ? 'border-[#0d0f0d] bg-[#0d0f0d] text-white dark:border-[#CCFF00] dark:bg-[#CCFF00]/15'
                          : 'border-theme-border bg-theme-soft text-theme-muted hover:text-theme-ink'
                      }`}
                    >
                      <span className="block font-semibold">{item.symbol.split(' ')[0]}</span>
                      <span className="rh-mono text-[11px] opacity-80">₹{item.price.toLocaleString('en-IN')}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {(['BUY', 'SELL'] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSide(s)}
                    className={`rounded-full py-2.5 text-sm font-semibold transition-all ${
                      side === s
                        ? s === 'BUY'
                          ? 'bg-[#00C805] text-black'
                          : 'bg-[#FF5000] text-white'
                        : 'bg-theme-soft text-theme-muted'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1.5 block text-xs uppercase tracking-wider text-theme-muted">Lots</label>
                  <input
                    type="number"
                    min={1}
                    max={25}
                    value={lots}
                    onChange={(e) => setLots(Math.max(1, Number(e.target.value) || 1))}
                    className="rh-input rh-mono"
                  />
                </div>
                <div className="rounded-xl border border-theme-border bg-theme-soft px-4 py-2.5">
                  <span className="block text-[11px] uppercase tracking-wider text-theme-muted">Est. Margin</span>
                  <span className="rh-mono text-base font-semibold text-[#008f04] dark:text-[#CCFF00]">
                    ₹{marginEstimate.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={placeSimulated}
                className="rh-pill-dark w-full py-3.5"
              >
                Place Virtual {side} Order ({lots} lot{lots > 1 ? 's' : ''})
              </button>

              {orders.length > 0 && (
                <div className="space-y-2 border-t border-theme-border pt-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-theme-muted">
                    Session Preview Log
                  </p>
                  {orders.map((o, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between rounded-xl bg-theme-soft px-3.5 py-2 text-xs"
                    >
                      <span className="flex items-center gap-2 font-medium">
                        <Check className="h-3.5 w-3.5 text-[#009E04] dark:text-[#00C805]" />
                        {o.side} {o.lots}× {o.symbol}
                      </span>
                      <span className="rh-mono text-theme-muted">@ ₹{o.price.toLocaleString('en-IN')}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
