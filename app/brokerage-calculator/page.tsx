'use client';

import { useState, useCallback } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

const LOTS: Record<string, { lotSize: number; label: string }> = {
  NIFTY: { lotSize: 65, label: 'NIFTY 50' },
  BANKNIFTY: { lotSize: 30, label: 'BANKNIFTY' },
  FINNIFTY: { lotSize: 60, label: 'FINNIFTY' },
  MIDCPNIFTY: { lotSize: 120, label: 'MIDCPNIFTY' },
  STOCK: { lotSize: 1, label: 'Stock Options' },
};

function calcBrokerage(instrument: string, type: 'options' | 'futures', buyPrice: number, sellPrice: number, lots: number) {
  const lotSize = LOTS[instrument]?.lotSize ?? 65;
  const qty = lots * lotSize;
  const buyTurnover = buyPrice * qty;
  const sellTurnover = sellPrice * qty;
  const totalTurnover = buyTurnover + sellTurnover;

  const brokerage = 20 * 2;
  const sttRate = type === 'options' ? 0.000625 : 0.0001;
  const stt = sttRate * sellTurnover;
  const exchangeRate = type === 'options' ? 0.0000535 : 0.0000019;
  const exchangeCharges = exchangeRate * totalTurnover;
  const gst = 0.18 * (brokerage + exchangeCharges);
  const sebi = (totalTurnover / 10_000_000) * 10;
  const stampDuty = 0.00003 * buyTurnover;

  const total = brokerage + stt + exchangeCharges + gst + sebi + stampDuty;
  const pnl = (sellPrice - buyPrice) * qty;
  const netPnl = pnl - total;
  const breakeven = qty > 0 ? buyPrice + total / qty : buyPrice;

  return { brokerage, stt, exchangeCharges, gst, sebi, stampDuty, total, pnl, netPnl, breakeven, qty, buyTurnover, sellTurnover };
}

const fmt = (n: number) => '₹' + Math.abs(n).toFixed(2);
const fmtN = (n: number, dec = 2) => n.toFixed(dec);

export default function BrokerageCalculator() {
  const [instrument, setInstrument] = useState('NIFTY');
  const [type, setType] = useState<'options' | 'futures'>('options');
  const [buyPrice, setBuyPrice] = useState('100');
  const [sellPrice, setSellPrice] = useState('150');
  const [lots, setLots] = useState('1');

  const result = useCallback(() => {
    const b = parseFloat(buyPrice) || 0;
    const s = parseFloat(sellPrice) || 0;
    const l = parseInt(lots) || 1;
    return calcBrokerage(instrument, type, b, s, l);
  }, [instrument, type, buyPrice, sellPrice, lots])();

  return (
    <div className="min-h-screen bg-theme-soft text-theme-ink">
      <section className="border-b border-theme-border bg-theme-bg px-6 py-12">
        <div className="mx-auto max-w-4xl">
          <Link href="/tools" className="inline-flex items-center gap-1.5 text-xs font-medium text-theme-muted hover:text-theme-ink">
            <ArrowLeft className="h-3.5 w-3.5" /> All Calculators
          </Link>
          <h1 className="rh-serif mt-3 text-3xl font-normal md:text-4xl">F&amp;O Brokerage Calculator</h1>
          <p className="mt-2 text-sm text-theme-muted">
            Exact all-in cost per trade — brokerage, STT, exchange fees, GST, SEBI charges, and stamp duty.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-4xl px-6 py-10">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rh-surface-panel space-y-4 p-7">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-theme-muted">Trade Details</h2>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-theme-muted">Instrument</label>
              <select value={instrument} onChange={(e) => setInstrument(e.target.value)} className="rh-input font-medium">
                {Object.entries(LOTS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-theme-muted">Trade Type</label>
              <div className="grid grid-cols-2 gap-2">
                {(['options', 'futures'] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => setType(t)}
                    className={`rounded-full py-2.5 text-xs font-semibold capitalize transition-all ${
                      type === t ? 'bg-[#0d0f0d] text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black' : 'bg-theme-soft text-theme-muted'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-theme-muted">Buy Price (₹)</label>
              <input type="number" value={buyPrice} onChange={(e) => setBuyPrice(e.target.value)} min="0" step="0.05" className="rh-input rh-mono" />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-theme-muted">Sell Price (₹)</label>
              <input type="number" value={sellPrice} onChange={(e) => setSellPrice(e.target.value)} min="0" step="0.05" className="rh-input rh-mono" />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-theme-muted">Number of Lots</label>
              <input type="number" value={lots} onChange={(e) => setLots(e.target.value)} min="1" step="1" className="rh-input rh-mono" />
              <p className="rh-mono mt-1.5 text-xs text-theme-muted">
                {LOTS[instrument]?.lotSize} units/lot × {lots} = {result.qty} units
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-3xl border border-[#0d0f0d] bg-[#0d0f0d] p-6 text-white dark:border-[#CCFF00]/45 dark:bg-[#141714]">
              <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400">Net P&amp;L (after charges)</p>
              <p className={`rh-mono mt-1 text-3xl font-semibold ${result.netPnl >= 0 ? 'text-[#00C805]' : 'text-[#FF5000]'}`}>
                {result.netPnl >= 0 ? '+' : '−'}
                {fmt(result.netPnl)}
              </p>
              <p className="rh-mono mt-1 text-xs text-neutral-400">
                Gross P&amp;L: {result.pnl >= 0 ? '+' : '−'}
                {fmt(result.pnl)} · Charges: {fmt(result.total)}
              </p>
            </div>

            <div className="rh-surface-panel p-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-theme-muted">Breakeven Price</p>
              <p className="rh-mono mt-1 text-2xl font-semibold">₹{fmtN(result.breakeven, 2)}</p>
              <p className="mt-1 text-xs text-theme-muted">
                Needs +{fmtN(result.breakeven - (parseFloat(buyPrice) || 0), 2)} pts just to cover charges
              </p>
            </div>

            <div className="rh-surface-panel p-6">
              <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-theme-muted">Charges Breakdown</h3>
              <div className="divide-y divide-theme-border text-sm">
                {[
                  ['Brokerage (₹20×2)', result.brokerage],
                  ['STT', result.stt],
                  ['Exchange charges', result.exchangeCharges],
                  ['GST (18%)', result.gst],
                  ['SEBI charges', result.sebi],
                  ['Stamp duty', result.stampDuty],
                ].map(([label, val]) => (
                  <div key={label as string} className="flex justify-between py-2.5">
                    <span className="text-theme-muted">{label as string}</span>
                    <span className="rh-mono font-medium">{fmt(val as number)}</span>
                  </div>
                ))}
                <div className="flex justify-between pt-3 font-semibold">
                  <span>Total Charges</span>
                  <span className="rh-mono text-[#e04400] dark:text-[#FF5000]">{fmt(result.total)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="rh-surface-panel mt-6 p-6 text-sm leading-6 text-theme-muted">
          <strong className="text-theme-ink">Why transaction friction matters:</strong> Overtrading multiplies STT and exchange fees silently. Fewer, higher-conviction setups win. Practice filtering setups on{' '}
          <Link href="/" className="font-semibold text-[#008f04] underline dark:text-[#CCFF00]">
            PaperPe
          </Link>
          .
        </div>
      </div>
    </div>
  );
}
