'use client';

import { useMemo, useState } from 'react';
import { LineChart } from 'lucide-react';
import CalculatorShell, { formatINR } from '@/components/CalculatorShell';

export default function ExpectancyCalculatorPage() {
  const [capital, setCapital] = useState(500000);
  const [winRatePct, setWinRatePct] = useState(48);
  const [avgWin, setAvgWin] = useState(8500);
  const [avgLoss, setAvgLoss] = useState(4500);
  const [tradesCount, setTradesCount] = useState(100);

  const res = useMemo(() => {
    const p = Math.min(99, Math.max(1, winRatePct)) / 100;
    const q = 1 - p;
    const w = Math.max(0, avgWin);
    const l = Math.max(1, avgLoss);
    const rr = w / l;

    const expectancyInr = p * w - q * l;
    const profitFactor = (p * w) / (q * l);
    const fullKellyPct = Math.max(0, (p - q / rr) * 100);
    const halfKellyPct = fullKellyPct / 2;
    const projectedPnl = expectancyInr * Math.max(1, tradesCount);
    const suggestedRiskInr = capital * (Math.min(5, halfKellyPct) / 100);

    return {
      rr,
      expectancyInr,
      profitFactor,
      fullKellyPct,
      halfKellyPct,
      projectedPnl,
      suggestedRiskInr,
    };
  }, [capital, winRatePct, avgWin, avgLoss, tradesCount]);

  return (
    <CalculatorShell
      title="Trading Expectancy & Kelly Criterion Calculator"
      subtitle="Quantify your strategy edge, profit factor, and mathematically optimal capital risk % per trade."
      category="F&O & Risk"
      icon={LineChart}
      related={[
        { label: 'Drawdown Recovery', href: '/tools/drawdown-risk' },
        { label: 'Position Sizing', href: '/tools/position-size' },
        { label: 'Option Greeks & BSM', href: '/calculator' },
        { label: 'Brokerage & STT', href: '/tools/brokerage' },
      ]}
    >
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rh-surface-panel space-y-5 p-7 lg:col-span-5">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-theme-muted">Trading Capital (₹)</label>
            <input
              type="number"
              min={10000}
              step={50000}
              value={capital}
              onChange={(e) => setCapital(Number(e.target.value) || 0)}
              className="rh-input rh-mono"
            />
          </div>

          <div>
            <div className="mb-1.5 flex justify-between text-xs font-medium">
              <span className="text-theme-muted">Win Rate (%)</span>
              <span className="rh-mono font-semibold">{winRatePct}%</span>
            </div>
            <input
              type="range"
              min={5}
              max={95}
              value={winRatePct}
              onChange={(e) => setWinRatePct(Number(e.target.value))}
              className="w-full accent-[#00C805]"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-theme-muted">Avg Winning Trade (₹)</label>
              <input
                type="number"
                min={0}
                step={500}
                value={avgWin}
                onChange={(e) => setAvgWin(Number(e.target.value) || 0)}
                className="rh-input rh-mono"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-theme-muted">Avg Losing Trade (₹)</label>
              <input
                type="number"
                min={1}
                step={500}
                value={avgLoss}
                onChange={(e) => setAvgLoss(Number(e.target.value) || 1)}
                className="rh-input rh-mono"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-theme-muted">Sample Size (Trades)</label>
            <input
              type="number"
              min={10}
              max={1000}
              step={10}
              value={tradesCount}
              onChange={(e) => setTradesCount(Math.max(1, Number(e.target.value) || 1))}
              className="rh-input rh-mono"
            />
          </div>
        </div>

        <div className="space-y-6 lg:col-span-7">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rh-surface-panel p-6">
              <p className="text-xs text-theme-muted">Expectancy / Trade</p>
              <p
                className={`rh-mono mt-2 text-2xl font-bold ${
                  res.expectancyInr >= 0
                    ? 'text-[#009E04] dark:text-[#CCFF00]'
                    : 'text-[#e04400] dark:text-[#FF5000]'
                }`}
              >
                {formatINR(res.expectancyInr)}
              </p>
            </div>
            <div className="rh-surface-panel p-6">
              <p className="text-xs text-theme-muted">Profit Factor</p>
              <p className="rh-mono mt-2 text-2xl font-bold text-theme-ink">
                {res.profitFactor.toFixed(2)}
              </p>
            </div>
            <div className="rh-surface-panel p-6">
              <p className="text-xs text-theme-muted">Projected {tradesCount}-Trade P&amp;L</p>
              <p className="rh-mono mt-2 text-2xl font-bold text-theme-ink">
                {formatINR(res.projectedPnl)}
              </p>
            </div>
          </div>

          <div className="rh-surface-panel divide-y divide-theme-border p-6 text-sm">
            <div className="flex justify-between py-3 first:pt-0">
              <span className="text-theme-muted">Payoff Ratio (Avg Win / Avg Loss)</span>
              <span className="rh-mono font-semibold">{res.rr.toFixed(2)} : 1</span>
            </div>
            <div className="flex justify-between py-3">
              <span className="text-theme-muted">Full Kelly Criterion Stake</span>
              <span className="rh-mono font-semibold">{res.fullKellyPct.toFixed(1)}%</span>
            </div>
            <div className="flex justify-between py-3">
              <span className="text-theme-muted">Practical Half-Kelly Risk %</span>
              <span className="rh-mono font-semibold text-[#009E04] dark:text-[#CCFF00]">
                {res.halfKellyPct.toFixed(1)}%
              </span>
            </div>
            <div className="flex justify-between py-3 last:pb-0">
              <span className="text-theme-muted">Recommended Max Risk / Trade (capped 5%)</span>
              <span className="rh-mono font-semibold">{formatINR(res.suggestedRiskInr)}</span>
            </div>
          </div>
        </div>
      </div>
    </CalculatorShell>
  );
}
