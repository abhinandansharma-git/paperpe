'use client';

import { useMemo, useState } from 'react';
import { Compass } from 'lucide-react';
import CalculatorShell from '@/components/CalculatorShell';

export default function VixRangeCalculatorPage() {
  const [spot, setSpot] = useState(24350);
  const [vix, setVix] = useState(14.5);
  const [days, setDays] = useState(7);

  const range = useMemo(() => {
    const s = Math.max(1, spot);
    const iv = Math.max(0.1, vix) / 100;
    const d = Math.max(1, days);
    // Calendar 365 days convention used by India VIX & option pricing ranges
    const sd1Pct = iv * Math.sqrt(d / 365);
    const sd1Points = s * sd1Pct;
    const sd2Points = sd1Points * 2;
    const dailyMove = s * (iv / Math.sqrt(252));

    return {
      sd1Pct: sd1Pct * 100,
      sd1Points,
      sd2Points,
      dailyMove,
      low1: s - sd1Points,
      high1: s + sd1Points,
      low2: s - sd2Points,
      high2: s + sd2Points,
    };
  }, [spot, vix, days]);

  return (
    <CalculatorShell
      title="India VIX & Expected Move Range Calculator"
      subtitle="Calculate 1-SD (68.2% probability) and 2-SD (95.4% probability) expected NIFTY / BANKNIFTY expiry ranges from India VIX or strike IV."
      category="F&O & Risk"
      icon={Compass}
      related={[
        { label: 'Option Greeks & BSM', href: '/calculator' },
        { label: 'Max Pain & OI', href: '/max-pain' },
        { label: 'Options P&L Matrix', href: '/options-pl-calculator' },
        { label: 'Pivot Points', href: '/tools/pivots' },
      ]}
    >
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rh-surface-panel space-y-5 p-7 lg:col-span-5">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-theme-muted">
              Index / Stock Spot Price
            </label>
            <input
              type="number"
              min={1}
              step={50}
              value={spot}
              onChange={(e) => setSpot(Number(e.target.value) || 0)}
              className="rh-input rh-mono"
            />
          </div>

          <div>
            <div className="mb-1.5 flex justify-between text-xs font-medium">
              <span className="text-theme-muted">India VIX / Implied Volatility (%)</span>
              <span className="rh-mono font-semibold">{vix}%</span>
            </div>
            <input
              type="range"
              min={6}
              max={45}
              step={0.25}
              value={vix}
              onChange={(e) => setVix(Number(e.target.value))}
              className="w-full accent-[#00C805]"
            />
          </div>

          <div>
            <label className="mb-2 block text-xs font-medium text-theme-muted">Days to Expiry (DTE)</label>
            <div className="mb-3 flex flex-wrap gap-2">
              {[
                { label: 'Intraday (1d)', val: 1 },
                { label: 'Weekly (7d)', val: 7 },
                { label: '2 Weeks (14d)', val: 14 },
                { label: 'Monthly (30d)', val: 30 },
              ].map((preset) => (
                <button
                  key={preset.val}
                  type="button"
                  onClick={() => setDays(preset.val)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                    days === preset.val
                      ? 'bg-[#0d0f0d] text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black'
                      : 'border border-theme-border bg-theme-soft text-theme-muted hover:text-theme-ink'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
            <input
              type="number"
              min={1}
              max={365}
              value={days}
              onChange={(e) => setDays(Math.max(1, Number(e.target.value) || 1))}
              className="rh-input rh-mono"
            />
          </div>
        </div>

        <div className="space-y-5 lg:col-span-7">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rh-surface-panel p-6">
              <p className="text-xs text-theme-muted">Expected {days}d Move (±1 SD)</p>
              <p className="rh-mono mt-2 text-2xl font-bold text-[#009E04] dark:text-[#CCFF00]">
                ±{Math.round(range.sd1Points).toLocaleString('en-IN')} pts
              </p>
              <p className="rh-mono mt-1 text-xs text-theme-muted">±{range.sd1Pct.toFixed(2)}%</p>
            </div>
            <div className="rh-surface-panel p-6">
              <p className="text-xs text-theme-muted">Daily 1-SD Sigma</p>
              <p className="rh-mono mt-2 text-2xl font-bold text-theme-ink">
                ±{Math.round(range.dailyMove).toLocaleString('en-IN')} pts
              </p>
              <p className="mt-1 text-xs text-theme-muted">252-session scaling</p>
            </div>
            <div className="rh-surface-panel p-6">
              <p className="text-xs text-theme-muted">2-SD Tail Move</p>
              <p className="rh-mono mt-2 text-2xl font-bold text-theme-ink">
                ±{Math.round(range.sd2Points).toLocaleString('en-IN')} pts
              </p>
              <p className="mt-1 text-xs text-theme-muted">95.4% confidence band</p>
            </div>
          </div>

          <div className="rh-surface-panel space-y-5 p-6">
            <div>
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-[#e04400] dark:text-[#FF5000]">
                  Lower 1-SD: {Math.round(range.low1).toLocaleString('en-IN')}
                </span>
                <span className="text-theme-muted">68.2% Range</span>
                <span className="text-[#009E04] dark:text-[#CCFF00]">
                  Upper 1-SD: {Math.round(range.high1).toLocaleString('en-IN')}
                </span>
              </div>
              <div className="mt-2 h-3 rounded-full bg-theme-soft p-0.5">
                <div className="mx-auto h-full w-1/2 rounded-full bg-[#00C805] dark:bg-[#CCFF00]" />
              </div>
            </div>

            <div className="border-t border-theme-border pt-4">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-[#e04400] dark:text-[#FF5000]">
                  Lower 2-SD: {Math.round(range.low2).toLocaleString('en-IN')}
                </span>
                <span className="text-theme-muted">95.4% Safe Strangle Wings</span>
                <span className="text-[#009E04] dark:text-[#CCFF00]">
                  Upper 2-SD: {Math.round(range.high2).toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </CalculatorShell>
  );
}
