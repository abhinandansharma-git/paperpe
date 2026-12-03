'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { BarChart3, ArrowLeft } from 'lucide-react';

const brokers = [
  { key: 'zerodha', name: 'Zerodha', color: '#387ed1' },
  { key: 'dhan', name: 'Dhan', color: '#00C805' },
  { key: 'angelone', name: 'Angel One', color: '#FF5000' },
  { key: 'groww', name: 'Groww', color: '#5367ff' },
  { key: 'upstox', name: 'Upstox', color: '#6858c0' },
];

const SEGMENTS = [
  { id: 'fo', label: 'F&O' },
  { id: 'equity', label: 'Equity CNC' },
  { id: 'intraday', label: 'Intraday MIS' },
] as const;

function calcBrokerage(segment: string, buyPrice: number, sellPrice: number, quantity: number, _brokerKey: string) {
  const turnover = (buyPrice + sellPrice) * quantity;
  const profit = (sellPrice - buyPrice) * quantity;
  const brokerage = segment === 'equity' ? 0 : 40;
  const stt =
    segment === 'fo'
      ? sellPrice * quantity * 0.000625
      : segment === 'intraday'
        ? turnover * 0.00025
        : turnover * 0.001;
  const transactionCharges = turnover * 0.0000345;
  const gst = (brokerage + transactionCharges) * 0.18;
  const sebiCharges = turnover * 0.000001;
  const stampDuty = buyPrice * quantity * 0.00003;
  const totalCharges = brokerage + stt + transactionCharges + gst + sebiCharges + stampDuty;
  const netProfit = profit - totalCharges;
  return { brokerage, stt, transactionCharges, gst, sebiCharges, stampDuty, totalCharges, netProfit, turnover, profit };
}

export default function BrokerageCalculator() {
  const [segment, setSegment] = useState<'equity' | 'fo' | 'intraday'>('fo');
  const [buyPrice, setBuyPrice] = useState(100);
  const [sellPrice, setSellPrice] = useState(110);
  const [quantity, setQuantity] = useState(50);

  const results = useMemo(
    () => brokers.map((b) => ({ ...b, ...calcBrokerage(segment, buyPrice, sellPrice, quantity, b.key) })),
    [segment, buyPrice, sellPrice, quantity]
  );

  const summary = results[0];
  const bestBroker = results.reduce((a, b) => (a.totalCharges < b.totalCharges ? a : b));

  return (
    <div className="min-h-screen bg-theme-soft text-theme-ink">
      <section className="border-b border-theme-border bg-theme-bg px-6 py-12">
        <div className="mx-auto max-w-5xl">
          <Link href="/tools" className="inline-flex items-center gap-1.5 text-xs font-medium text-theme-muted hover:text-theme-ink">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Tools
          </Link>
          <div className="mt-4 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0d0f0d] text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black">
              <BarChart3 className="h-5 w-5" />
            </div>
            <div>
              <h1 className="rh-serif text-3xl font-normal md:text-4xl">Brokerage Calculator</h1>
              <p className="text-sm text-theme-muted">Compare trading charges across India’s top brokers</p>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-6 py-10">
        <div className="rh-surface-panel mb-6 p-6 md:p-8">
          <div className="mb-6 flex gap-2 rounded-full bg-theme-soft p-1">
            {SEGMENTS.map((s) => (
              <button
                key={s.id}
                onClick={() => setSegment(s.id)}
                className={`flex-1 rounded-full py-2.5 text-xs font-semibold transition-all ${
                  segment === s.id
                    ? 'bg-[#0d0f0d] text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black'
                    : 'text-theme-muted hover:text-theme-ink'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {[
              { label: 'Buy Price (₹)', value: buyPrice, set: setBuyPrice },
              { label: 'Sell Price (₹)', value: sellPrice, set: setSellPrice },
              { label: 'Quantity', value: quantity, set: setQuantity },
            ].map((f) => (
              <div key={f.label}>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-theme-muted">
                  {f.label}
                </label>
                <input
                  type="number"
                  value={f.value}
                  onChange={(e) => f.set(Number(e.target.value))}
                  className="rh-input rh-mono"
                />
              </div>
            ))}
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl bg-theme-soft p-4 text-center">
              <p className="text-xs text-theme-muted">Turnover</p>
              <p className="rh-mono mt-1 text-xl font-semibold">₹{summary.turnover.toLocaleString('en-IN')}</p>
            </div>
            <div className="rounded-2xl bg-theme-soft p-4 text-center">
              <p className="text-xs text-theme-muted">Gross P&amp;L</p>
              <p className={`rh-mono mt-1 text-xl font-semibold ${summary.profit >= 0 ? 'text-[#009E04] dark:text-[#00C805]' : 'text-[#e04400] dark:text-[#FF5000]'}`}>
                {summary.profit >= 0 ? '+' : ''}₹{summary.profit.toLocaleString('en-IN')}
              </p>
            </div>
            <div className="rounded-2xl bg-[#0d0f0d] p-4 text-center text-white dark:bg-[#1a1e1a]">
              <p className="text-xs text-neutral-400">Lowest Cost</p>
              <p className="mt-1 text-xl font-semibold text-[#CCFF00]">{bestBroker.name}</p>
            </div>
          </div>
        </div>

        <div className="rh-surface-panel overflow-hidden">
          <div className="border-b border-theme-border px-6 py-4">
            <h2 className="font-semibold">Broker Cost Breakdown</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-theme-border bg-theme-soft text-xs uppercase text-theme-muted">
                  <th className="p-4 text-left">Broker</th>
                  <th className="p-4 text-right">Brokerage</th>
                  <th className="p-4 text-right">STT</th>
                  <th className="p-4 text-right">GST</th>
                  <th className="p-4 text-right">Other</th>
                  <th className="p-4 text-right">Total Charges</th>
                  <th className="p-4 text-right">Net P&amp;L</th>
                </tr>
              </thead>
              <tbody className="rh-mono divide-y divide-theme-border">
                {results.map((r) => (
                  <tr key={r.key} className={r.key === bestBroker.key ? 'bg-[#00C805]/[0.05]' : 'hover:bg-theme-soft'}>
                    <td className="font-sans p-4">
                      <div className="flex items-center gap-2">
                        <span className="h-2.5 w-2.5 rounded-full" style={{ background: r.color }} />
                        <span className="font-semibold">{r.name}</span>
                        {r.key === bestBroker.key && (
                          <span className="rounded-full bg-[#0d0f0d] px-2 py-0.5 text-[10px] font-semibold text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black">
                            Best
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="p-4 text-right text-theme-muted">₹{r.brokerage.toFixed(2)}</td>
                    <td className="p-4 text-right text-theme-muted">₹{r.stt.toFixed(2)}</td>
                    <td className="p-4 text-right text-theme-muted">₹{r.gst.toFixed(2)}</td>
                    <td className="p-4 text-right text-theme-muted">
                      ₹{(r.sebiCharges + r.stampDuty + r.transactionCharges).toFixed(2)}
                    </td>
                    <td className="p-4 text-right font-semibold text-[#e04400] dark:text-[#FF5000]">₹{r.totalCharges.toFixed(2)}</td>
                    <td className={`p-4 text-right font-semibold ${r.netProfit >= 0 ? 'text-[#009E04] dark:text-[#00C805]' : 'text-[#e04400] dark:text-[#FF5000]'}`}>
                      {r.netProfit >= 0 ? '+' : ''}₹{r.netProfit.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <p className="mt-4 text-center text-xs text-theme-muted">
          Charges are indicative based on standard NSE discount broker fee schedules.
        </p>
      </div>
    </div>
  );
}
