'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import PaperPeProofBand from '@/components/seo/PaperPeProofBand';

const LOT_SIZES: Record<string, number> = {
  NIFTY: 65,
  BANKNIFTY: 30,
  FINNIFTY: 65,
  MIDCPNIFTY: 75,
};

const fmt = (n: number) => '₹' + Math.round(n).toLocaleString('en-IN');
const pct = (n: number, total: number) => (total > 0 ? ((n / total) * 100).toFixed(1) + '%' : '0%');

export default function PositionSizingCalculator() {
  const [accountSize, setAccountSize] = useState('100000');
  const [riskPct, setRiskPct] = useState('2');
  const [instrument, setInstrument] = useState('NIFTY');
  const [premium, setPremium] = useState('100');
  const [customLot, setCustomLot] = useState('');

  const account = parseFloat(accountSize) || 0;
  const risk = parseFloat(riskPct) || 0;
  const prem = parseFloat(premium) || 0;
  const lotSize = parseFloat(customLot) || LOT_SIZES[instrument] || 65;

  const maxLossRupees = account * (risk / 100);
  const costPerLot = prem * lotSize;
  const maxLots = costPerLot > 0 ? Math.floor(maxLossRupees / costPerLot) : 0;
  const actualRisk = maxLots * costPerLot;
  const remainingCapital = account - actualRisk;
  const marginUsedPct = account > 0 ? (actualRisk / account) * 100 : 0;

  const minAccountFor1Lot = costPerLot > 0 && risk > 0 ? costPerLot / (risk / 100) : 0;
  const maxAffordablePremium = lotSize > 0 && risk > 0 ? maxLossRupees / lotSize : 0;

  const levels = [
    { label: 'Conservative (1%)', lots: costPerLot > 0 ? Math.floor((account * 0.01) / costPerLot) : 0 },
    { label: 'Moderate (2%)', lots: costPerLot > 0 ? Math.floor((account * 0.02) / costPerLot) : 0 },
    { label: 'Aggressive (5%)', lots: costPerLot > 0 ? Math.floor((account * 0.05) / costPerLot) : 0 },
  ];

  const barWidth = Math.min(marginUsedPct, 100);
  const barBg = marginUsedPct > 10 ? 'bg-[#FF5000]' : marginUsedPct > 5 ? 'bg-amber-500' : 'bg-[#00C805]';

  return (
    <div className="min-h-screen bg-theme-soft text-theme-ink">
      <section className="border-b border-theme-border bg-theme-bg px-6 py-12">
        <div className="mx-auto max-w-4xl">
          <Link href="/tools" className="inline-flex items-center gap-1.5 text-xs font-medium text-theme-muted hover:text-theme-ink">
            <ArrowLeft className="h-3.5 w-3.5" /> All Calculators
          </Link>
          <h1 className="rh-serif mt-3 text-3xl font-normal md:text-4xl">Position Sizing Calculator</h1>
          <p className="mt-2 text-sm text-theme-muted">
            Stop guessing lot sizes. Calculate the exact safe allocation using the 2% capital preservation rule.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-4xl px-6 py-10">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rh-surface-panel space-y-4 p-7">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-theme-muted">Account Details</h2>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-theme-muted">Total Account Size (₹)</label>
              <input type="number" value={accountSize} onChange={(e) => setAccountSize(e.target.value)} min="0" className="rh-input rh-mono" />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-theme-muted">Risk Per Trade (%)</label>
              <input type="number" value={riskPct} onChange={(e) => setRiskPct(e.target.value)} min="0.1" max="100" step="0.5" className="rh-input rh-mono" />
              <p className={`mt-1 text-xs ${risk > 5 ? 'text-[#e04400] dark:text-[#FF5000]' : 'text-theme-muted'}`}>
                {risk > 5 ? 'High risk — institutional desks cap at 1–2%' : 'Recommended: 1–2% per trade'}
              </p>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-theme-muted">Instrument</label>
              <select
                value={instrument}
                onChange={(e) => {
                  setInstrument(e.target.value);
                  setCustomLot('');
                }}
                className="rh-input font-medium"
              >
                {Object.keys(LOT_SIZES).map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
                <option value="CUSTOM">Custom / Stock</option>
              </select>
            </div>

            {instrument === 'CUSTOM' && (
              <div>
                <label className="mb-1.5 block text-xs font-medium text-theme-muted">Custom Lot Size</label>
                <input type="number" value={customLot} onChange={(e) => setCustomLot(e.target.value)} min="1" placeholder="e.g. 250" className="rh-input rh-mono" />
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-medium text-theme-muted">Option Premium (₹ / unit)</label>
              <input type="number" value={premium} onChange={(e) => setPremium(e.target.value)} min="0" step="0.5" className="rh-input rh-mono" />
              <p className="rh-mono mt-1 text-xs text-theme-muted">
                1 lot = {lotSize} units × ₹{premium} = {fmt(costPerLot)}
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {maxLots === 0 ? (
              <div className="rounded-3xl border border-[#FF5000]/30 bg-[#FF5000]/10 p-6">
                <p className="text-sm font-semibold text-[#e04400] dark:text-[#FF5000]">Cannot trade 1 lot safely within {risk}% risk</p>
                <p className="mt-2 text-sm text-theme-muted">
                  Your risk budget is <strong className="text-theme-ink">{fmt(maxLossRupees)}</strong>, while 1 lot costs{' '}
                  <strong className="text-theme-ink">{fmt(costPerLot)}</strong>.
                </p>
                <div className="mt-4 space-y-2 text-xs text-theme-muted">
                  <div className="rounded-xl bg-theme-card p-3">
                    Need <strong className="text-[#009E04] dark:text-[#00C805]">{fmt(minAccountFor1Lot)}</strong> capital for 1 lot at {risk}% risk
                  </div>
                  <div className="rounded-xl bg-theme-card p-3">
                    Or pick strikes under <strong className="text-[#009E04] dark:text-[#00C805]">₹{Math.floor(maxAffordablePremium)}</strong> premium
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-3xl border border-[#0d0f0d] bg-[#0d0f0d] p-8 text-center text-white dark:border-[#CCFF00]/45 dark:bg-[#141714]">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#CCFF00]">Maximum Lots</p>
                <p className="rh-mono mt-2 text-6xl font-semibold text-white">{maxLots}</p>
                <p className="mt-1 text-xs text-neutral-300">lots of {instrument}</p>
              </div>
            )}

            <div className="rh-surface-panel p-6">
              <div className="divide-y divide-theme-border text-sm">
                {[
                  ['Max loss budget', fmt(maxLossRupees)],
                  ['Capital deployed', fmt(actualRisk)],
                  ['Capital untouched', fmt(remainingCapital)],
                  ['% of account deployed', pct(actualRisk, account)],
                ].map(([label, val]) => (
                  <div key={label} className="flex justify-between py-2.5">
                    <span className="text-theme-muted">{label}</span>
                    <span className="rh-mono font-semibold">{val}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rh-surface-panel p-6">
              <div className="mb-2 flex justify-between text-xs font-semibold">
                <span className="text-theme-muted">Account Risk Exposure</span>
                <span className="rh-mono">{marginUsedPct.toFixed(1)}%</span>
              </div>
              <div className="h-2.5 overflow-hidden rounded-full bg-theme-soft">
                <div className={`h-full rounded-full transition-all ${barBg}`} style={{ width: `${barWidth}%` }} />
              </div>
            </div>
          </div>
        </div>

        <div className="rh-surface-panel mt-6 p-6">
          <h3 className="mb-4 text-xs font-semibold uppercase tracking-wider text-theme-muted">Risk Tier Comparison</h3>
          <div className="grid gap-4 sm:grid-cols-3">
            {levels.map(({ label, lots: l }) => (
              <div
                key={label}
                className={`rounded-2xl border p-5 text-center ${
                  l > 0 && l === maxLots
                    ? 'border-[#0d0f0d] bg-[#0d0f0d] text-white dark:border-[#CCFF00]/45 dark:bg-[#1a1e1a]'
                    : 'border-theme-border bg-theme-soft'
                }`}
              >
                <p className={`text-xs ${l > 0 && l === maxLots ? 'text-[#CCFF00]' : 'text-theme-muted'}`}>{label}</p>
                <p className="rh-mono mt-2 text-3xl font-semibold">{l > 0 ? l : '—'}</p>
                <p className="text-xs opacity-75">{l > 0 ? `lots (${fmt(l * costPerLot)})` : 'Underfunded'}</p>
              </div>
            ))}
          </div>
        </div>

        <PaperPeProofBand
          focusHeading="Exact F&O Lot Sizing Without Paid Apps or Excel Sheets"
          focusSummary="Keep single-trade risk strictly under 1%–2% of trading capital on NIFTY (65 qty) and BANKNIFTY (30 qty) before executing on any Indian broker or paper desk."
          primaryToolHref="/tools/drawdown-risk"
          primaryToolLabel="Open Drawdown Recovery Calculator"
          faqs={[
            {
              q: 'How much capital is safest for buying 1 NIFTY option lot?',
              a: 'Under a 2% risk rule, if 1 NIFTY lot (65 qty) risks ₹2,600 (a 40-pt stop-loss), you want at least ₹1,30,000 in capital so a 5-trade losing streak remains easily recoverable.',
            },
            {
              q: 'Why does PaperPe cap single-trade exposure at 1%–2%?',
              a: 'Drawdowns compound asymmetrically: losing 50% requires a +100% gain just to return to breakeven.',
            },
          ]}
        />
      </div>
    </div>
  );
}
