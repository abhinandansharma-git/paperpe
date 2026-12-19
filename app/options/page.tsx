'use client';

import { useMemo, useState } from 'react';
import { ArrowUpRight, TrendingUp } from 'lucide-react';
import { TRADE_INSTRUMENTS } from '@/lib/trading/instruments';
import {
  isStockFoUnderlying,
  listExpiriesForUnderlying,
  strikeStepForUnderlying,
} from '@/lib/trading/contracts';

const SAMPLE_SYMBOLS = ['NIFTY', 'BANKNIFTY', 'FINNIFTY', 'RELIANCE', 'HDFCBANK', 'TCS', 'INFY', 'SBIN'] as const;

interface SampleStrike {
  strike: number;
  ceOI: number;
  ceCOI: number;
  ceLTP: number;
  ceIV: number;
  peOI: number;
  peCOI: number;
  peLTP: number;
  peIV: number;
}

function spotForSymbol(symbol: string): number {
  if (symbol === 'NIFTY') return TRADE_INSTRUMENTS.find((i) => i.id === 'NIFTY_FUT')?.fallbackPrice ?? 24350;
  if (symbol === 'BANKNIFTY') return TRADE_INSTRUMENTS.find((i) => i.id === 'BANKNIFTY_FUT')?.fallbackPrice ?? 52180;
  if (symbol === 'FINNIFTY') return TRADE_INSTRUMENTS.find((i) => i.id === 'FINNIFTY_FUT')?.fallbackPrice ?? 24100;
  return TRADE_INSTRUMENTS.find((i) => i.symbol === symbol)?.fallbackPrice ?? 1280;
}

function buildSampleChain(symbol: string) {
  const spotPrice = spotForSymbol(symbol);
  const step = strikeStepForUnderlying(symbol, spotPrice);
  const atm = Math.round(spotPrice / step) * step;
  const stock = isStockFoUnderlying(symbol);
  const oiBase = stock ? 28000 : 1400000;
  const strikes: SampleStrike[] = [];

  for (let i = -3; i <= 3; i++) {
    const strike = atm + i * step;
    const diff = spotPrice - strike;
    const timeVal = Math.max(stock ? 6 : 18, step * 1.8 * Math.exp(-Math.abs(diff) / (step * 3.2)));
    strikes.push({
      strike,
      ceOI: Math.round(oiBase + Math.max(0, i) * (stock ? 6200 : 280000) + (i === 0 ? oiBase * 0.35 : 0)),
      ceCOI: Math.round((stock ? 1800 : 90000) * (i >= 0 ? 1 : -0.4)),
      ceLTP: Number(Math.max(stock ? 1.2 : 8, Math.max(0, diff) + timeVal).toFixed(2)),
      ceIV: Number((stock ? 22.4 - i * 0.4 : 13.6 - i * 0.3).toFixed(1)),
      peOI: Math.round(oiBase * 0.92 + Math.max(0, -i) * (stock ? 5800 : 250000) + (i === 0 ? oiBase * 0.28 : 0)),
      peCOI: Math.round((stock ? 1500 : 70000) * (i <= 0 ? 1 : -0.5)),
      peLTP: Number(Math.max(stock ? 1.2 : 8, Math.max(0, -diff) + timeVal).toFixed(2)),
      peIV: Number((stock ? 23.1 + i * 0.35 : 14.1 + i * 0.4).toFixed(1)),
    });
  }

  return {
    spotPrice,
    step,
    expiries: listExpiriesForUnderlying(symbol, undefined, { weekly: symbol === 'NIFTY' }).map((item) => item.nseLabel),
    strikes,
  };
}

function formatOi(value: number): string {
  if (value >= 100000) return `${(value / 100000).toFixed(1)}L`;
  return `${(value / 1000).toFixed(0)}K`;
}

export default function OptionsPage() {
  const [selectedSymbol, setSelectedSymbol] = useState<(typeof SAMPLE_SYMBOLS)[number]>('NIFTY');
  const chain = useMemo(() => buildSampleChain(selectedSymbol), [selectedSymbol]);
  const [selectedExpiry, setSelectedExpiry] = useState(chain.expiries[0]);
  const activeExpiry = chain.expiries.includes(selectedExpiry) ? selectedExpiry : chain.expiries[0];
  const maxOI = Math.max(...chain.strikes.flatMap((s) => [s.ceOI, s.peOI]));
  const totalCallOI = chain.strikes.reduce((sum, row) => sum + row.ceOI, 0);
  const totalPutOI = chain.strikes.reduce((sum, row) => sum + row.peOI, 0);
  const pcr = totalCallOI > 0 ? totalPutOI / totalCallOI : 0;

  return (
    <div className="min-h-screen bg-theme-soft text-theme-ink">
      <section className="border-b border-theme-border bg-theme-bg px-6 py-12">
        <div className="mx-auto max-w-7xl">
          <p className="rh-kicker">Derivatives Matrix</p>
          <div className="mt-2 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <h1 className="rh-serif text-3xl font-normal md:text-5xl">Options Chain</h1>
              <p className="mt-2 text-sm text-theme-muted">
                Practice reading call and put open interest and implied volatility using a fixed sample for index and stock options. Trade the live paper chain on <a className="underline" href="/trade?panel=options">/trade</a>. For exchange data, see the <a className="underline" href="https://www.nseindia.com/option-chain">NSE option chain</a>.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <select
                value={selectedSymbol}
                onChange={(e) => {
                  const next = e.target.value as (typeof SAMPLE_SYMBOLS)[number];
                  setSelectedSymbol(next);
                  setSelectedExpiry(buildSampleChain(next).expiries[0]);
                }}
                className="rounded-full border border-theme-border bg-theme-soft px-5 py-2.5 text-sm font-semibold text-theme-ink focus:border-theme-ink focus:outline-none"
              >
                {SAMPLE_SYMBOLS.map((symbol) => (
                  <option key={symbol} value={symbol}>
                    {symbol}
                  </option>
                ))}
              </select>
              <div className="rounded-full border border-theme-border bg-theme-soft px-5 py-2.5 text-sm">
                <span className="text-theme-muted">Spot </span>
                <span className="rh-mono font-semibold">
                  ₹{chain.spotPrice.toLocaleString('en-IN')}
                </span>
                <span className="rh-mono ml-2 inline-flex items-center text-xs font-semibold text-[#009E04] dark:text-[#00C805]">
                  <ArrowUpRight className="h-3.5 w-3.5" /> Sample
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-6 py-10">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {chain.expiries.map((exp) => (
              <button
                key={exp}
                onClick={() => setSelectedExpiry(exp)}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition-all ${
                  activeExpiry === exp
                    ? 'bg-[#0d0f0d] text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black'
                    : 'border border-theme-border bg-theme-card text-theme-muted hover:text-theme-ink'
                }`}
              >
                {exp}
              </button>
            ))}
          </div>
          <span className="text-xs text-theme-muted">Sample option chain snapshot · {selectedSymbol}</span>
        </div>

        <div className="rh-surface-panel overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-theme-border text-xs font-semibold uppercase tracking-wider">
                  <th colSpan={5} className="bg-[#00C805]/10 p-3 text-center text-[#008f04] dark:text-[#00C805]">
                    CALLS
                  </th>
                  <th className="bg-[#0d0f0d] p-3 text-center text-[#CCFF00]">STRIKE</th>
                  <th colSpan={5} className="bg-[#FF5000]/10 p-3 text-center text-[#e04400] dark:text-[#FF5000]">
                    PUTS
                  </th>
                </tr>
                <tr className="border-b border-theme-border bg-theme-soft text-[11px] uppercase tracking-wider text-theme-muted">
                  <th className="p-3 text-left">OI</th>
                  <th className="p-3 text-left">Chng OI</th>
                  <th className="p-3 text-right">LTP</th>
                  <th className="p-3 text-right">IV</th>
                  <th className="p-3 text-left">OI Bar</th>
                  <th className="bg-[#161a16] p-3 text-center text-neutral-300">Price</th>
                  <th className="p-3 text-right">OI Bar</th>
                  <th className="p-3 text-left">IV</th>
                  <th className="p-3 text-left">LTP</th>
                  <th className="p-3 text-right">Chng OI</th>
                  <th className="p-3 text-right">OI</th>
                </tr>
              </thead>
              <tbody className="rh-mono text-sm">
                {chain.strikes.map((row) => {
                  const isITM_CE = row.strike < chain.spotPrice;
                  const isATM = Math.abs(row.strike - chain.spotPrice) <= chain.step / 2;
                  const ceOIWidth = (row.ceOI / maxOI) * 100;
                  const peOIWidth = (row.peOI / maxOI) * 100;

                  return (
                    <tr
                      key={row.strike}
                      className={`border-b border-theme-border transition-colors hover:bg-theme-soft ${
                        isATM ? 'bg-[#00C805]/10 dark:bg-[#CCFF00]/12' : ''
                      }`}
                    >
                      <td className={`p-3 ${isITM_CE ? 'bg-[#00C805]/[0.04]' : ''}`}>{formatOi(row.ceOI)}</td>
                      <td className={`p-3 ${isITM_CE ? 'bg-[#00C805]/[0.04]' : ''}`}>
                        <span className={row.ceCOI >= 0 ? 'text-[#009E04] dark:text-[#00C805]' : 'text-[#e04400] dark:text-[#FF5000]'}>
                          {row.ceCOI >= 0 ? '+' : ''}
                          {formatOi(Math.abs(row.ceCOI))}
                        </span>
                      </td>
                      <td className={`p-3 text-right font-semibold ${isITM_CE ? 'bg-[#00C805]/[0.04]' : ''}`}>
                        ₹{row.ceLTP.toFixed(2)}
                      </td>
                      <td className={`p-3 text-right text-theme-muted ${isITM_CE ? 'bg-[#00C805]/[0.04]' : ''}`}>
                        {row.ceIV}%
                      </td>
                      <td className={`p-3 ${isITM_CE ? 'bg-[#00C805]/[0.04]' : ''}`}>
                        <div className="h-2.5 w-20 overflow-hidden rounded-full bg-theme-elevated">
                          <div className="h-full rounded-full bg-[#00C805]" style={{ width: `${ceOIWidth}%` }} />
                        </div>
                      </td>

                      <td className="bg-[#0d0f0d] p-3 text-center font-semibold text-white">
                        {row.strike}
                        {isATM && (
                          <span className="mt-0.5 block text-[10px] font-semibold uppercase tracking-wider text-[#CCFF00]">
                            ATM
                          </span>
                        )}
                      </td>

                      <td className={`p-3 ${!isITM_CE ? 'bg-[#FF5000]/[0.04]' : ''}`}>
                        <div className="ml-auto flex h-2.5 w-20 justify-end overflow-hidden rounded-full bg-theme-elevated">
                          <div className="h-full rounded-full bg-[#FF5000]" style={{ width: `${peOIWidth}%` }} />
                        </div>
                      </td>
                      <td className={`p-3 text-theme-muted ${!isITM_CE ? 'bg-[#FF5000]/[0.04]' : ''}`}>
                        {row.peIV}%
                      </td>
                      <td className={`p-3 font-semibold ${!isITM_CE ? 'bg-[#FF5000]/[0.04]' : ''}`}>
                        ₹{row.peLTP.toFixed(2)}
                      </td>
                      <td className={`p-3 text-right ${!isITM_CE ? 'bg-[#FF5000]/[0.04]' : ''}`}>
                        <span className={row.peCOI >= 0 ? 'text-[#009E04] dark:text-[#00C805]' : 'text-[#e04400] dark:text-[#FF5000]'}>
                          {row.peCOI >= 0 ? '+' : ''}
                          {formatOi(Math.abs(row.peCOI))}
                        </span>
                      </td>
                      <td className={`p-3 text-right ${!isITM_CE ? 'bg-[#FF5000]/[0.04]' : ''}`}>
                        {formatOi(row.peOI)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rh-surface-panel p-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-theme-muted">Total Call OI</p>
            <p className="rh-mono mt-2 text-3xl font-semibold text-[#009E04] dark:text-[#00C805]">{formatOi(totalCallOI)}</p>
            <p className="mt-1 text-xs text-theme-muted">Sample snapshot for {selectedSymbol}</p>
          </div>
          <div className="rh-surface-panel p-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-theme-muted">Total Put OI</p>
            <p className="rh-mono mt-2 text-3xl font-semibold text-[#e04400] dark:text-[#FF5000]">{formatOi(totalPutOI)}</p>
            <p className="mt-1 text-xs text-theme-muted">Sample snapshot for {selectedSymbol}</p>
          </div>
          <div className="rh-surface-panel p-6">
            <p className="rh-kicker">PCR (OI)</p>
            <p className="rh-mono mt-2 text-3xl font-semibold">{pcr.toFixed(2)}</p>
            <p className="mt-1 flex items-center gap-1 text-xs font-medium text-[#009E04] dark:text-[#00C805]">
              <TrendingUp className="h-3.5 w-3.5" /> Educational sample, not a live signal
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
