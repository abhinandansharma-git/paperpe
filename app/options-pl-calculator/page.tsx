'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

const LOT_SIZES: Record<string, number> = {
  NIFTY: 65,
  BANKNIFTY: 30,
  FINNIFTY: 60,
  MIDCPNIFTY: 120,
};

const fmt = (n: number) => {
  const abs = Math.abs(n).toLocaleString('en-IN', { maximumFractionDigits: 0 });
  return (n >= 0 ? '+₹' : '−₹') + abs;
};

export default function OptionsPLCalculator() {
  const [tradeType, setTradeType] = useState<'buy' | 'sell'>('buy');
  const [optionType, setOptionType] = useState<'call' | 'put'>('call');
  const [instrument, setInstrument] = useState('NIFTY');
  const [strike, setStrike] = useState('24350');
  const [premium, setPremium] = useState('120');
  const [lots, setLots] = useState('1');
  const [currentPrice, setCurrentPrice] = useState('24350');

  const lotSize = LOT_SIZES[instrument] || 65;
  const strikeN = parseFloat(strike) || 0;
  const premiumN = parseFloat(premium) || 0;
  const lotsN = parseInt(lots) || 1;
  const currentN = parseFloat(currentPrice) || strikeN;
  const qty = lotsN * lotSize;

  const calcPnl = (level: number): number => {
    const intrinsic = optionType === 'call' ? Math.max(0, level - strikeN) : Math.max(0, strikeN - level);
    const pnlPerUnit = tradeType === 'buy' ? intrinsic - premiumN : premiumN - intrinsic;
    return pnlPerUnit * qty;
  };

  const breakeven = optionType === 'call' ? strikeN + premiumN : strikeN - premiumN;
  const currentPnl = calcPnl(currentN);

  const step = instrument === 'BANKNIFTY' ? 200 : 100;
  const rows = useMemo(() => {
    const points: number[] = [];
    for (let i = -10; i <= 10; i++) points.push(strikeN + i * step);
    return points;
  }, [strikeN, step]);

  return (
    <div className="min-h-screen bg-theme-soft text-theme-ink">
      <section className="border-b border-theme-border bg-theme-bg px-6 py-12">
        <div className="mx-auto max-w-5xl">
          <Link href="/tools" className="inline-flex items-center gap-1.5 text-xs font-medium text-theme-muted hover:text-theme-ink">
            <ArrowLeft className="h-3.5 w-3.5" /> All Calculators
          </Link>
          <h1 className="rh-serif mt-3 text-3xl font-normal md:text-4xl">Options P&amp;L Payoff Matrix</h1>
          <p className="mt-2 text-sm text-theme-muted">
            See exact expiry profit or loss across 21 underlying spot levels before placing the trade.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-6 py-10">
        <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
          <div className="rh-surface-panel h-fit space-y-4 p-6">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-theme-muted">Trade Setup</h2>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setTradeType('buy')}
                className={`rounded-full py-2.5 text-xs font-semibold ${
                  tradeType === 'buy' ? 'bg-[#00C805] text-black' : 'bg-theme-soft text-theme-muted'
                }`}
              >
                Buying
              </button>
              <button
                onClick={() => setTradeType('sell')}
                className={`rounded-full py-2.5 text-xs font-semibold ${
                  tradeType === 'sell' ? 'bg-[#FF5000] text-white' : 'bg-theme-soft text-theme-muted'
                }`}
              >
                Selling
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setOptionType('call')}
                className={`rounded-full py-2.5 text-xs font-semibold ${
                  optionType === 'call' ? 'bg-[#0d0f0d] text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black' : 'bg-theme-soft text-theme-muted'
                }`}
              >
                Call (CE)
              </button>
              <button
                onClick={() => setOptionType('put')}
                className={`rounded-full py-2.5 text-xs font-semibold ${
                  optionType === 'put' ? 'bg-[#0d0f0d] text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black' : 'bg-theme-soft text-theme-muted'
                }`}
              >
                Put (PE)
              </button>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-theme-muted">Instrument</label>
              <select value={instrument} onChange={(e) => setInstrument(e.target.value)} className="rh-input font-medium">
                {Object.keys(LOT_SIZES).map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-theme-muted">Strike Price</label>
              <input type="number" value={strike} onChange={(e) => setStrike(e.target.value)} step="50" className="rh-input rh-mono" />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-theme-muted">Premium (₹ / unit)</label>
              <input type="number" value={premium} onChange={(e) => setPremium(e.target.value)} min="0" step="0.5" className="rh-input rh-mono" />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-theme-muted">Lots</label>
              <input type="number" value={lots} onChange={(e) => setLots(e.target.value)} min="1" className="rh-input rh-mono" />
              <p className="rh-mono mt-1 text-xs text-theme-muted">
                {qty} qty · Capital: ₹{(premiumN * qty).toLocaleString('en-IN')}
              </p>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-theme-muted">Target {instrument} Expiry</label>
              <input type="number" value={currentPrice} onChange={(e) => setCurrentPrice(e.target.value)} step="50" className="rh-input rh-mono" />
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-3xl border border-[#0d0f0d] bg-[#0d0f0d] p-7 text-white dark:border-[#CCFF00]/45 dark:bg-[#141714]">
              <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                P&amp;L if {instrument} expires at {currentN.toLocaleString('en-IN')}
              </p>
              <p className={`rh-mono mt-2 text-4xl font-semibold ${currentPnl >= 0 ? 'text-[#00C805]' : 'text-[#FF5000]'}`}>
                {fmt(currentPnl)}
              </p>
              <div className="mt-6 grid grid-cols-3 gap-4 border-t border-white/10 pt-5">
                <div>
                  <p className="text-xs text-neutral-400">Breakeven</p>
                  <p className="rh-mono mt-0.5 text-base font-semibold text-[#CCFF00]">
                    {breakeven.toLocaleString('en-IN')}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-neutral-400">Max Loss</p>
                  <p className="rh-mono mt-0.5 text-base font-semibold text-[#FF5000]">
                    {tradeType === 'buy' ? fmt(-premiumN * qty) : 'Unlimited'}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-neutral-400">Max Profit</p>
                  <p className="rh-mono mt-0.5 text-base font-semibold text-[#00C805]">
                    {tradeType === 'sell' ? fmt(premiumN * qty) : 'Unlimited'}
                  </p>
                </div>
              </div>
            </div>

            <div className="rh-surface-panel overflow-hidden">
              <div className="flex items-center justify-between border-b border-theme-border px-6 py-4">
                <span className="font-semibold">Expiry Payoff Grid</span>
                <span className="text-xs text-theme-muted">{instrument} level → rupee P&amp;L</span>
              </div>
              <div className="max-h-[420px] overflow-y-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-theme-border bg-theme-soft text-xs uppercase text-theme-muted">
                      <th className="px-6 py-3 text-left">{instrument} Level</th>
                      <th className="px-6 py-3 text-right">P&amp;L</th>
                      <th className="px-6 py-3 text-right">Return</th>
                    </tr>
                  </thead>
                  <tbody className="rh-mono divide-y divide-theme-border">
                    {rows.map((level) => {
                      const pnl = calcPnl(level);
                      const isBreakeven = Math.abs(level - breakeven) < step / 2;
                      const isCurrent = level === Math.round(currentN / step) * step;
                      const capital = premiumN * qty;
                      const ret = capital > 0 ? (pnl / capital) * 100 : 0;
                      return (
                        <tr
                          key={level}
                          className={
                            isBreakeven ? 'bg-[#00C805]/10 dark:bg-[#CCFF00]/15' : isCurrent ? 'bg-[#00C805]/[0.06]' : ''
                          }
                        >
                          <td className="px-6 py-2.5">
                            {level.toLocaleString('en-IN')}
                            {isBreakeven && (
                              <span className="ml-2 rounded-full bg-[#0d0f0d] px-2 py-0.5 text-[10px] font-semibold text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black">
                                Breakeven
                              </span>
                            )}
                            {isCurrent && !isBreakeven && (
                              <span className="ml-2 rounded-full bg-[#00C805]/15 px-2 py-0.5 text-[10px] font-semibold text-[#009E04] dark:text-[#00C805]">
                                Target
                              </span>
                            )}
                          </td>
                          <td className={`px-6 py-2.5 text-right font-semibold ${pnl >= 0 ? 'text-[#009E04] dark:text-[#00C805]' : 'text-[#e04400] dark:text-[#FF5000]'}`}>
                            {fmt(pnl)}
                          </td>
                          <td className={`px-6 py-2.5 text-right text-xs ${pnl >= 0 ? 'text-[#009E04] dark:text-[#00C805]' : 'text-[#e04400] dark:text-[#FF5000]'}`}>
                            {pnl >= 0 ? '+' : ''}
                            {ret.toFixed(0)}%
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
