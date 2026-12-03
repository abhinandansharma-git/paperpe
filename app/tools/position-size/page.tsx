'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { TrendingUp, AlertTriangle, CheckCircle, ArrowLeft } from 'lucide-react';

function InputField({
  label,
  value,
  onChange,
  step = 1,
  hint = '',
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  step?: number;
  hint?: string;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-theme-muted">{label}</label>
      <input
        type="number"
        value={value}
        step={step}
        onChange={(e) => onChange(Number(e.target.value))}
        className="rh-input rh-mono"
      />
      {hint && <p className="mt-1 text-xs text-theme-muted">{hint}</p>}
    </div>
  );
}

function ResultCard({
  label,
  value,
  color = 'text-theme-ink',
  sub = '',
}: {
  label: string;
  value: string;
  color?: string;
  sub?: string;
}) {
  return (
    <div className="rh-surface-panel p-4">
      <p className="text-xs text-theme-muted">{label}</p>
      <p className={`rh-mono mt-1 text-xl font-semibold ${color}`}>{value}</p>
      {sub && <p className="mt-0.5 text-xs text-theme-muted">{sub}</p>}
    </div>
  );
}

export default function PositionSizeCalculator() {
  const [capital, setCapital] = useState(100000);
  const [riskPercent, setRiskPercent] = useState(2);
  const [entryPrice, setEntryPrice] = useState(24000);
  const [stopLoss, setStopLoss] = useState(23900);
  const [lotSize, setLotSize] = useState(75);

  const results = useMemo(() => {
    const riskAmount = capital * (riskPercent / 100);
    const slPoints = Math.abs(entryPrice - stopLoss);
    const shares = slPoints > 0 ? Math.floor(riskAmount / slPoints) : 0;
    const lots = lotSize > 0 ? Math.floor(shares / lotSize) : 0;
    const actualRisk = lots * lotSize * slPoints;
    const actualRiskPercent = capital > 0 ? (actualRisk / capital) * 100 : 0;
    const positionValue = lots * lotSize * entryPrice;
    return { riskAmount, slPoints, shares, lots, actualRisk, actualRiskPercent, positionValue };
  }, [capital, riskPercent, entryPrice, stopLoss, lotSize]);

  const isGoodRisk = results.actualRiskPercent <= 2;

  return (
    <div className="min-h-screen bg-theme-soft text-theme-ink">
      <section className="border-b border-theme-border bg-theme-bg px-6 py-12">
        <div className="mx-auto max-w-5xl">
          <Link href="/tools" className="inline-flex items-center gap-1.5 text-xs font-medium text-theme-muted hover:text-theme-ink">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Tools
          </Link>
          <div className="mt-4 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0d0f0d] text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black">
              <TrendingUp className="h-5 w-5" />
            </div>
            <div>
              <h1 className="rh-serif text-3xl font-normal md:text-4xl">Position Size Calculator</h1>
              <p className="text-sm text-theme-muted">Size every trade precisely around your stop-loss and account risk</p>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-6 py-10">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rh-surface-panel space-y-5 p-7">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-theme-muted">Trade Parameters</h2>
            <InputField label="Trading Capital (₹)" value={capital} onChange={setCapital} hint="Total active trading book" />
            <InputField label="Risk Per Trade (%)" value={riskPercent} onChange={setRiskPercent} step={0.5} hint="Recommended: 1–2% max" />
            <InputField label="Entry Price" value={entryPrice} onChange={setEntryPrice} />
            <InputField label="Stop Loss Price" value={stopLoss} onChange={setStopLoss} />
            <InputField label="Lot Size" value={lotSize} onChange={setLotSize} hint="NIFTY=75, BANKNIFTY=35, FINNIFTY=65" />
          </div>

          <div className="space-y-4">
            <div
              className={`rounded-3xl border p-6 ${
                isGoodRisk
                  ? 'border-[#0d0f0d] bg-[#0d0f0d] text-white dark:border-[#CCFF00]/45 dark:bg-[#141714]'
                  : 'border-[#FF5000]/40 bg-[#FF5000]/10 text-theme-ink'
              }`}
            >
              <div className="flex items-center gap-2">
                {isGoodRisk ? (
                  <CheckCircle className="h-5 w-5 text-[#CCFF00]" />
                ) : (
                  <AlertTriangle className="h-5 w-5 text-[#e04400] dark:text-[#FF5000]" />
                )}
                <span className={`font-semibold ${isGoodRisk ? 'text-[#CCFF00]' : 'text-[#e04400] dark:text-[#FF5000]'}`}>
                  {isGoodRisk ? 'Disciplined Risk Budget' : 'High Risk — Reduce Size'}
                </span>
              </div>
              <p className={`mt-2 text-sm ${isGoodRisk ? 'text-neutral-300' : 'text-theme-muted'}`}>
                {isGoodRisk
                  ? 'Your position stays safely inside the 2% per-trade threshold.'
                  : 'Actual risk exceeds 2% of capital. Trim lots or widen account buffer.'}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <ResultCard label="Recommended Lots" value={`${results.lots} lots`} color="text-[#009E04] dark:text-[#00C805]" sub={`${results.lots * lotSize} units`} />
              <ResultCard label="SL Distance" value={`${results.slPoints} pts`} />
              <ResultCard label="Risk Budget" value={`₹${results.riskAmount.toLocaleString('en-IN')}`} sub={`${riskPercent}% of capital`} />
              <ResultCard
                label="Actual Risk"
                value={`₹${Math.round(results.actualRisk).toLocaleString('en-IN')}`}
                color={isGoodRisk ? 'text-[#009E04] dark:text-[#00C805]' : 'text-[#e04400] dark:text-[#FF5000]'}
                sub={`${results.actualRiskPercent.toFixed(2)}% of capital`}
              />
              <ResultCard label="Position Value" value={`₹${Math.round(results.positionValue).toLocaleString('en-IN')}`} />
              <ResultCard label="Max Units" value={`${results.shares}`} />
            </div>

            <div className="rh-surface-panel p-5">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-theme-muted">Reference Lot Sizes</p>
              <div className="rh-mono space-y-2 text-xs text-theme-muted">
                <div className="flex justify-between"><span>NIFTY</span><span className="font-semibold text-theme-ink">75</span></div>
                <div className="flex justify-between"><span>BANKNIFTY</span><span className="font-semibold text-theme-ink">35</span></div>
                <div className="flex justify-between"><span>FINNIFTY</span><span className="font-semibold text-theme-ink">65</span></div>
                <div className="flex justify-between"><span>SENSEX</span><span className="font-semibold text-theme-ink">20</span></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
