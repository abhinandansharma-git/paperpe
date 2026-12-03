'use client';

import { useMemo, useState } from 'react';
import { Gauge } from 'lucide-react';
import CalculatorShell, { formatINR } from '@/components/CalculatorShell';

export default function MtfCalculatorPage() {
  const [positionValue, setPositionValue] = useState(500000);
  const [leverage, setLeverage] = useState(4);
  const [annualRate, setAnnualRate] = useState(14.95);
  const [holdingDays, setHoldingDays] = useState(20);
  const [pledgeCharges, setPledgeCharges] = useState(40);

  const calc = useMemo(() => {
    const total = Math.max(0, positionValue);
    const ownMargin = total / Math.max(1, leverage);
    const fundedAmount = Math.max(0, total - ownMargin);
    const dailyRate = Math.max(0, annualRate) / 100 / 365;
    const dailyInterest = fundedAmount * dailyRate;
    const totalInterest = dailyInterest * Math.max(1, holdingDays);
    const totalCost = totalInterest + Math.max(0, pledgeCharges);
    const stockMoveBreakevenPct = total > 0 ? (totalCost / total) * 100 : 0;
    const roeDragPct = ownMargin > 0 ? (totalCost / ownMargin) * 100 : 0;

    return {
      ownMargin,
      fundedAmount,
      dailyInterest,
      totalInterest,
      totalCost,
      stockMoveBreakevenPct,
      roeDragPct,
    };
  }, [positionValue, leverage, annualRate, holdingDays, pledgeCharges]);

  return (
    <CalculatorShell
      title="MTF (Margin Trading Facility) Interest Calculator"
      subtitle="Calculate daily funded interest, pledge fees, and exact % stock move needed to break even on leveraged MTF swing trades."
      category="F&O & Risk"
      icon={Gauge}
      related={[
        { label: 'Brokerage & STT', href: '/tools/brokerage' },
        { label: 'SPAN Margin', href: '/tools/margin' },
        { label: 'Position Sizing', href: '/tools/position-size' },
        { label: 'Averaging Down', href: '/tools/averaging' },
      ]}
    >
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rh-surface-panel space-y-5 p-7 lg:col-span-5">
          <div>
            <div className="mb-1.5 flex justify-between text-xs font-medium">
              <span className="text-theme-muted">Total Position Value (₹)</span>
              <span className="rh-mono font-semibold">{formatINR(positionValue)}</span>
            </div>
            <input
              type="number"
              min={1000}
              step={25000}
              value={positionValue}
              onChange={(e) => setPositionValue(Number(e.target.value) || 0)}
              className="rh-input rh-mono"
            />
          </div>

          <div>
            <label className="mb-2 block text-xs font-medium text-theme-muted">Broker MTF Leverage</label>
            <div className="grid grid-cols-4 gap-2">
              {[2, 3, 4, 5].map((x) => (
                <button
                  key={x}
                  type="button"
                  onClick={() => setLeverage(x)}
                  className={`rounded-xl border py-2 text-xs font-semibold transition-all ${
                    leverage === x
                      ? 'border-[#0d0f0d] bg-[#0d0f0d] text-[#CCFF00] dark:border-[#CCFF00] dark:bg-[#CCFF00] dark:text-black'
                      : 'border-theme-border bg-theme-soft text-theme-muted hover:text-theme-ink'
                  }`}
                >
                  {x}x
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-theme-muted">
                MTF Rate (% p.a.)
              </label>
              <input
                type="number"
                min={0}
                max={36}
                step={0.25}
                value={annualRate}
                onChange={(e) => setAnnualRate(Number(e.target.value) || 0)}
                className="rh-input rh-mono"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-theme-muted">
                Holding Days
              </label>
              <input
                type="number"
                min={1}
                max={365}
                value={holdingDays}
                onChange={(e) => setHoldingDays(Math.max(1, Number(e.target.value) || 1))}
                className="rh-input rh-mono"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-theme-muted">
              Pledge / Unpledge Fees (₹)
            </label>
            <input
              type="number"
              min={0}
              step={10}
              value={pledgeCharges}
              onChange={(e) => setPledgeCharges(Number(e.target.value) || 0)}
              className="rh-input rh-mono"
            />
          </div>
        </div>

        <div className="space-y-6 lg:col-span-7">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rh-surface-panel p-6">
              <p className="text-xs text-theme-muted">Interest + Pledge Cost</p>
              <p className="rh-mono mt-2 text-2xl font-bold text-[#e04400] dark:text-[#FF5000]">
                {formatINR(calc.totalCost, 2)}
              </p>
            </div>
            <div className="rh-surface-panel p-6">
              <p className="text-xs text-theme-muted">Daily Interest Burn</p>
              <p className="rh-mono mt-2 text-2xl font-bold text-theme-ink">
                {formatINR(calc.dailyInterest, 2)}/day
              </p>
            </div>
            <div className="rh-surface-panel p-6">
              <p className="text-xs text-theme-muted">Stock Move to Break Even</p>
              <p className="rh-mono mt-2 text-2xl font-bold text-[#009E04] dark:text-[#CCFF00]">
                +{calc.stockMoveBreakevenPct.toFixed(2)}%
              </p>
            </div>
          </div>

          <div className="rh-surface-panel divide-y divide-theme-border p-6 text-sm">
            <div className="flex justify-between py-3 first:pt-0">
              <span className="text-theme-muted">Your Margin Capital ({(100 / leverage).toFixed(0)}%)</span>
              <span className="rh-mono font-semibold">{formatINR(calc.ownMargin)}</span>
            </div>
            <div className="flex justify-between py-3">
              <span className="text-theme-muted">Broker Funded Amount</span>
              <span className="rh-mono font-semibold">{formatINR(calc.fundedAmount)}</span>
            </div>
            <div className="flex justify-between py-3">
              <span className="text-theme-muted">MTF Interest ({holdingDays} days @ {annualRate}%)</span>
              <span className="rh-mono font-semibold">{formatINR(calc.totalInterest, 2)}</span>
            </div>
            <div className="flex justify-between py-3 last:pb-0">
              <span className="text-theme-muted">Effective Drag on Your Capital</span>
              <span className="rh-mono font-semibold text-[#e04400] dark:text-[#FF5000]">
                -{calc.roeDragPct.toFixed(2)}%
              </span>
            </div>
          </div>
        </div>
      </div>
    </CalculatorShell>
  );
}
