'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { Shield, ArrowLeft } from 'lucide-react';

const instruments = [
  { symbol: 'NIFTY', category: 'Index F&O', lotSize: 75, price: 24350, marginPct: 12 },
  { symbol: 'BANKNIFTY', category: 'Index F&O', lotSize: 35, price: 52180, marginPct: 15 },
  { symbol: 'FINNIFTY', category: 'Index F&O', lotSize: 65, price: 23640, marginPct: 14 },
  { symbol: 'SENSEX', category: 'Index F&O', lotSize: 20, price: 80140, marginPct: 12 },
  { symbol: 'CRUDEOIL', category: 'MCX', lotSize: 100, price: 6890, marginPct: 8 },
  { symbol: 'CRUDEOILM', category: 'MCX', lotSize: 10, price: 6890, marginPct: 8 },
  { symbol: 'GOLD', category: 'MCX', lotSize: 100, price: 78450, marginPct: 5 },
  { symbol: 'GOLDM', category: 'MCX', lotSize: 10, price: 78450, marginPct: 5 },
  { symbol: 'SILVER', category: 'MCX', lotSize: 30, price: 89200, marginPct: 6 },
  { symbol: 'SILVERM', category: 'MCX', lotSize: 5, price: 89200, marginPct: 6 },
];

const categories = ['All', 'Index F&O', 'MCX'];

export default function MarginCalculator() {
  const [selectedSymbol, setSelectedSymbol] = useState('NIFTY');
  const [lots, setLots] = useState(1);
  const [tradeType, setTradeType] = useState<'buy' | 'sell'>('buy');
  const [optionType, setOptionType] = useState<'futures' | 'options'>('futures');
  const [category, setCategory] = useState('All');

  const selected = instruments.find((i) => i.symbol === selectedSymbol) || instruments[0];

  const results = useMemo(() => {
    const contractValue = selected.price * selected.lotSize * lots;
    const futuresMargin = contractValue * (selected.marginPct / 100);
    const spanMargin = futuresMargin * 0.7;
    const exposureMargin = futuresMargin * 0.3;
    const optionMargin =
      tradeType === 'buy'
        ? selected.price * 0.05 * selected.lotSize * lots
        : futuresMargin * 0.8;
    const margin = optionType === 'futures' ? futuresMargin : optionMargin;
    const leverage = margin > 0 ? contractValue / margin : 0;
    return { contractValue, margin, spanMargin, exposureMargin, leverage };
  }, [selected, lots, tradeType, optionType]);

  const filteredInstruments = category === 'All' ? instruments : instruments.filter((i) => i.category === category);

  return (
    <div className="min-h-screen bg-theme-soft text-theme-ink">
      <section className="border-b border-theme-border bg-theme-bg px-6 py-12">
        <div className="mx-auto max-w-5xl">
          <Link href="/tools" className="inline-flex items-center gap-1.5 text-xs font-medium text-theme-muted hover:text-theme-ink">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Tools
          </Link>
          <div className="mt-4 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0d0f0d] text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black">
              <Shield className="h-5 w-5" />
            </div>
            <div>
              <h1 className="rh-serif text-3xl font-normal md:text-4xl">F&amp;O Margin Calculator</h1>
              <p className="text-sm text-theme-muted">Calculate SPAN &amp; Exposure margin for Index F&amp;O and MCX</p>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-6 py-10">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rh-surface-panel space-y-5 p-7">
            <p className="text-xs font-semibold uppercase tracking-wider text-theme-muted">Contract Parameters</p>

            <div>
              <label className="mb-2 block text-xs font-medium text-theme-muted">Category</label>
              <div className="flex gap-2">
                {categories.map((c) => (
                  <button
                    key={c}
                    onClick={() => setCategory(c)}
                    className={`flex-1 rounded-full py-2 text-xs font-semibold transition-all ${
                      category === c
                        ? 'bg-[#0d0f0d] text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black'
                        : 'bg-theme-soft text-theme-muted'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-theme-muted">Instrument</label>
              <select
                value={selectedSymbol}
                onChange={(e) => setSelectedSymbol(e.target.value)}
                className="rh-input font-medium"
              >
                {filteredInstruments.map((i) => (
                  <option key={i.symbol} value={i.symbol}>
                    {i.symbol} — Lot: {i.lotSize} | ~₹{i.price.toLocaleString('en-IN')}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-theme-muted">Segment</label>
              <div className="grid grid-cols-2 gap-2">
                {(['futures', 'options'] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => setOptionType(t)}
                    className={`rounded-full py-2.5 text-xs font-semibold capitalize transition-all ${
                      optionType === t
                        ? 'bg-[#0d0f0d] text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black'
                        : 'bg-theme-soft text-theme-muted'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {optionType === 'options' && (
              <div>
                <label className="mb-1.5 block text-xs font-medium text-theme-muted">Side</label>
                <div className="grid grid-cols-2 gap-2">
                  {(['buy', 'sell'] as const).map((t) => (
                    <button
                      key={t}
                      onClick={() => setTradeType(t)}
                      className={`rounded-full py-2.5 text-xs font-semibold capitalize transition-all ${
                        tradeType === t
                          ? t === 'buy'
                            ? 'bg-[#00C805] text-black'
                            : 'bg-[#FF5000] text-white'
                          : 'bg-theme-soft text-theme-muted'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-medium text-theme-muted">Lots</label>
              <input
                type="number"
                value={lots}
                min={1}
                onChange={(e) => setLots(Math.max(1, Number(e.target.value)))}
                className="rh-input rh-mono"
              />
              <p className="rh-mono mt-1.5 text-xs text-theme-muted">
                {lots} lot × {selected.lotSize} units = {lots * selected.lotSize} units
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-3xl border border-[#0d0f0d] bg-[#0d0f0d] p-8 text-center text-white dark:border-[#CCFF00]/45 dark:bg-[#141714]">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#CCFF00]">Required Margin</p>
              <p className="rh-mono mt-2 text-4xl font-semibold text-white md:text-5xl">
                ₹{Math.round(results.margin).toLocaleString('en-IN')}
              </p>
              <p className="mt-2 text-xs text-neutral-300">
                {optionType === 'futures'
                  ? 'SPAN + Exposure Margin'
                  : tradeType === 'buy'
                    ? 'Estimated option premium'
                    : 'Estimated option writing SPAN margin'}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rh-surface-panel p-4">
                <p className="text-xs text-theme-muted">Contract Value</p>
                <p className="rh-mono mt-1 text-lg font-semibold">
                  ₹{Math.round(results.contractValue).toLocaleString('en-IN')}
                </p>
              </div>
              <div className="rh-surface-panel p-4">
                <p className="text-xs text-theme-muted">Effective Leverage</p>
                <p className="rh-mono mt-1 text-lg font-semibold text-[#009E04] dark:text-[#00C805]">
                  {results.leverage.toFixed(1)}x
                </p>
              </div>
              {optionType === 'futures' && (
                <>
                  <div className="rh-surface-panel p-4">
                    <p className="text-xs text-theme-muted">SPAN Margin</p>
                    <p className="rh-mono mt-1 text-lg font-semibold">
                      ₹{Math.round(results.spanMargin).toLocaleString('en-IN')}
                    </p>
                  </div>
                  <div className="rh-surface-panel p-4">
                    <p className="text-xs text-theme-muted">Exposure Margin</p>
                    <p className="rh-mono mt-1 text-lg font-semibold">
                      ₹{Math.round(results.exposureMargin).toLocaleString('en-IN')}
                    </p>
                  </div>
                </>
              )}
            </div>

            <div className="rh-surface-panel p-5">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-theme-muted">
                {selected.symbol} Specs
              </p>
              <div className="space-y-2 text-sm">
                {[
                  { label: 'Lot Size', value: selected.lotSize },
                  { label: 'Approx. Price', value: `₹${selected.price.toLocaleString('en-IN')}` },
                  { label: 'Margin Rate', value: `${selected.marginPct}%` },
                  { label: 'Segment', value: selected.category },
                ].map((row) => (
                  <div key={row.label} className="flex justify-between text-theme-muted">
                    <span>{row.label}</span>
                    <span className="rh-mono font-semibold text-theme-ink">{row.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
