'use client';

import { useMemo, useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import CalculatorShell from '@/components/CalculatorShell';

const PRESET_DRAWDOWNS = [5, 10, 20, 30, 40, 50, 60, 75, 90];

export default function DrawdownRiskCalculatorPage() {
  const [drawdownPct, setDrawdownPct] = useState(25);
  const [winRate, setWinRate] = useState(45);
  const [rewardRisk, setRewardRisk] = useState(2);
  const [riskPerTrade, setRiskPerTrade] = useState(2);

  const calc = useMemo(() => {
    const dd = Math.min(99, Math.max(0, drawdownPct));
    const recoveryNeeded = dd < 100 ? (dd / (100 - dd)) * 100 : Infinity;

    const p = Math.min(99, Math.max(1, winRate)) / 100;
    const q = 1 - p;
    const rr = Math.max(0.1, rewardRisk);

    // Classic edge & consecutive loss probability
    const edgePerRisk = p * rr - q;
    const consecutiveLossLimit = Math.max(1, Math.floor(20 / Math.max(0.25, riskPerTrade)));
    const streakProbPct = Math.pow(q, consecutiveLossLimit) * 100;

    return { recoveryNeeded, edgePerRisk, consecutiveLossLimit, streakProbPct };
  }, [drawdownPct, winRate, rewardRisk, riskPerTrade]);

  return (
    <CalculatorShell
      title="Drawdown Recovery & Risk-of-Ruin Calculator"
      subtitle="See how asymmetric losses hurt capital recovery and estimate consecutive losing-streak odds at your risk per trade."
      category="F&O & Risk"
      icon={ShieldAlert}
      related={[
        { label: 'Expectancy & Kelly', href: '/tools/expectancy' },
        { label: 'Position Sizing', href: '/tools/position-size' },
        { label: '2% F&O Sizing', href: '/position-sizing-calculator' },
        { label: 'India VIX Range', href: '/tools/vix-range' },
      ]}
    >
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rh-surface-panel space-y-5 p-7 lg:col-span-5">
          <div>
            <div className="mb-1.5 flex justify-between text-xs font-medium">
              <span className="text-theme-muted">Current Account Drawdown (%)</span>
              <span className="rh-mono font-semibold text-[#e04400] dark:text-[#FF5000]">-{drawdownPct}%</span>
            </div>
            <input
              type="range"
              min={1}
              max={90}
              step={1}
              value={drawdownPct}
              onChange={(e) => setDrawdownPct(Number(e.target.value))}
              className="w-full accent-[#FF5000]"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-theme-muted">Win Rate %</label>
              <input
                type="number"
                min={1}
                max={95}
                value={winRate}
                onChange={(e) => setWinRate(Number(e.target.value) || 1)}
                className="rh-input rh-mono"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-theme-muted">Reward:Risk</label>
              <input
                type="number"
                min={0.2}
                max={10}
                step={0.1}
                value={rewardRisk}
                onChange={(e) => setRewardRisk(Number(e.target.value) || 0.5)}
                className="rh-input rh-mono"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-theme-muted">Risk/Trade %</label>
              <input
                type="number"
                min={0.25}
                max={25}
                step={0.25}
                value={riskPerTrade}
                onChange={(e) => setRiskPerTrade(Number(e.target.value) || 0.5)}
                className="rh-input rh-mono"
              />
            </div>
          </div>

          <div className="rounded-2xl border border-theme-border bg-theme-soft p-4 text-xs leading-5 text-theme-muted">
            To drop 20% at <strong className="text-theme-ink">{riskPerTrade}%</strong> risk per trade takes{' '}
            <strong className="rh-mono text-theme-ink">{calc.consecutiveLossLimit}</strong> consecutive losses
            (single-streak odds: <strong className="rh-mono text-theme-ink">{calc.streakProbPct.toFixed(2)}%</strong>).
          </div>
        </div>

        <div className="space-y-6 lg:col-span-7">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rh-surface-panel p-6">
              <p className="text-xs text-theme-muted">Gain Needed to Recover -{drawdownPct}%</p>
              <p className="rh-mono mt-2 text-3xl font-bold text-[#e04400] dark:text-[#FF5000]">
                +{calc.recoveryNeeded.toFixed(1)}%
              </p>
            </div>
            <div className="rh-surface-panel p-6">
              <p className="text-xs text-theme-muted">System Expectancy (R-Multiple)</p>
              <p
                className={`rh-mono mt-2 text-3xl font-bold ${
                  calc.edgePerRisk > 0 ? 'text-[#009E04] dark:text-[#CCFF00]' : 'text-[#e04400] dark:text-[#FF5000]'
                }`}
              >
                {calc.edgePerRisk >= 0 ? '+' : ''}
                {calc.edgePerRisk.toFixed(2)}R
              </p>
            </div>
          </div>

          <div className="rh-surface-panel overflow-hidden">
            <div className="border-b border-theme-border px-6 py-4">
              <h2 className="text-sm font-semibold">Drawdown Recovery Reference Table</h2>
            </div>
            <div className="grid grid-cols-3 divide-x divide-y divide-theme-border text-center text-xs sm:grid-cols-5">
              {PRESET_DRAWDOWNS.map((d) => {
                const req = (d / (100 - d)) * 100;
                return (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDrawdownPct(d)}
                    className={`p-3.5 transition-colors hover:bg-theme-soft ${
                      drawdownPct === d ? 'bg-[#0d0f0d] text-white dark:bg-[#1a1e1a]' : ''
                    }`}
                  >
                    <p className="rh-mono font-semibold text-[#e04400] dark:text-[#FF5000]">-{d}% loss</p>
                    <p className="rh-mono mt-1 font-bold text-[#009E04] dark:text-[#CCFF00]">
                      +{req.toFixed(req >= 100 ? 0 : 1)}%
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </CalculatorShell>
  );
}
