'use client';

import { useMemo, useState } from 'react';
import { Percent } from 'lucide-react';
import CalculatorShell, { formatINR } from '@/components/CalculatorShell';

const FREQUENCIES = [
  { label: 'Yearly (1x)', n: 1 },
  { label: 'Half-Yearly (2x)', n: 2 },
  { label: 'Quarterly (4x)', n: 4 },
  { label: 'Monthly (12x)', n: 12 },
  { label: 'Daily (365x)', n: 365 },
];

export default function InterestCalculatorPage() {
  const [mode, setMode] = useState<'compound' | 'simple'>('compound');
  const [principal, setPrincipal] = useState(100000);
  const [rate, setRate] = useState(12);
  const [years, setYears] = useState(10);
  const [freq, setFreq] = useState(4);
  const [inflation, setInflation] = useState(6);

  const calc = useMemo(() => {
    const p = Math.max(0, principal);
    const r = Math.max(0, rate) / 100;
    const t = Math.max(1, Math.min(50, years));
    const inf = Math.max(0, inflation) / 100;

    const totalAmount =
      mode === 'simple'
        ? p * (1 + r * t)
        : p * Math.pow(1 + r / freq, freq * t);

    const totalInterest = totalAmount - p;
    const realValue = totalAmount / Math.pow(1 + inf, t);

    const schedule = Array.from({ length: Math.min(t, 30) }, (_, idx) => {
      const y = idx + 1;
      const amt =
        mode === 'simple' ? p * (1 + r * y) : p * Math.pow(1 + r / freq, freq * y);
      return {
        year: y,
        interest: amt - p,
        balance: amt,
        realBalance: amt / Math.pow(1 + inf, y),
      };
    });

    const principalPct = totalAmount > 0 ? Math.round((p / totalAmount) * 100) : 100;

    return { p, totalAmount, totalInterest, realValue, principalPct, schedule };
  }, [mode, principal, rate, years, freq, inflation]);

  return (
    <CalculatorShell
      title="Simple & Compound Interest Calculator"
      subtitle="Calculate compound or simple interest across custom compounding frequencies and inflation-adjusted purchasing power."
      category="Wealth & Interest"
      icon={Percent}
      related={[
        { label: 'SIP & Step-Up SIP', href: '/tools/sip' },
        { label: 'FD / RD / PPF', href: '/tools/fd-rd-ppf' },
        { label: 'CAGR & XIRR', href: '/tools/cagr-xirr' },
        { label: 'SWP & FIRE', href: '/tools/swp' },
      ]}
    >
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rh-surface-panel space-y-5 p-7 lg:col-span-5">
          <div className="flex rounded-full border border-theme-border bg-theme-soft p-1">
            {(['compound', 'simple'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={`flex-1 rounded-full py-2 text-xs font-semibold capitalize transition-all ${
                  mode === m
                    ? 'bg-[#0d0f0d] text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black'
                    : 'text-theme-muted hover:text-theme-ink'
                }`}
              >
                {m} Interest
              </button>
            ))}
          </div>

          <div>
            <div className="mb-1.5 flex justify-between text-xs font-medium">
              <span className="text-theme-muted">Principal Amount (₹)</span>
              <span className="rh-mono font-semibold">{formatINR(principal)}</span>
            </div>
            <input
              type="number"
              min={0}
              step={5000}
              value={principal}
              onChange={(e) => setPrincipal(Number(e.target.value) || 0)}
              className="rh-input rh-mono"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-theme-muted">
                Annual Rate (% p.a.)
              </label>
              <input
                type="number"
                min={0}
                max={100}
                step={0.25}
                value={rate}
                onChange={(e) => setRate(Number(e.target.value) || 0)}
                className="rh-input rh-mono"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-theme-muted">
                Duration (Years)
              </label>
              <input
                type="number"
                min={1}
                max={50}
                value={years}
                onChange={(e) => setYears(Math.max(1, Number(e.target.value) || 1))}
                className="rh-input rh-mono"
              />
            </div>
          </div>

          {mode === 'compound' && (
            <div>
              <label className="mb-1.5 block text-xs font-medium text-theme-muted">
                Compounding Frequency
              </label>
              <select
                value={freq}
                onChange={(e) => setFreq(Number(e.target.value))}
                className="rh-input"
              >
                {FREQUENCIES.map((f) => (
                  <option key={f.n} value={f.n}>
                    {f.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <div className="mb-1.5 flex justify-between text-xs font-medium">
              <span className="text-theme-muted">Expected Inflation (% p.a.)</span>
              <span className="rh-mono font-semibold">{inflation}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={12}
              step={0.5}
              value={inflation}
              onChange={(e) => setInflation(Number(e.target.value))}
              className="w-full accent-[#00C805]"
            />
          </div>
        </div>

        <div className="space-y-6 lg:col-span-7">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rh-surface-panel p-6">
              <p className="text-xs text-theme-muted">Maturity Value</p>
              <p className="rh-mono mt-2 text-2xl font-bold text-[#009E04] dark:text-[#CCFF00]">
                {formatINR(calc.totalAmount)}
              </p>
            </div>
            <div className="rh-surface-panel p-6">
              <p className="text-xs text-theme-muted">Total Interest Earned</p>
              <p className="rh-mono mt-2 text-2xl font-bold text-theme-ink">
                {formatINR(calc.totalInterest)}
              </p>
            </div>
            <div className="rh-surface-panel p-6">
              <p className="text-xs text-theme-muted">Today&apos;s Purchasing Power</p>
              <p className="rh-mono mt-2 text-2xl font-bold text-theme-ink">
                {formatINR(calc.realValue)}
              </p>
            </div>
          </div>

          <div className="rh-surface-panel p-6">
            <div className="mb-2 flex justify-between text-xs font-medium">
              <span className="text-theme-muted">Principal ({calc.principalPct}%)</span>
              <span className="text-[#009E04] dark:text-[#CCFF00]">
                Interest ({100 - calc.principalPct}%)
              </span>
            </div>
            <div className="flex h-3 w-full overflow-hidden rounded-full bg-theme-soft">
              <div
                className="bg-[#0d0f0d] dark:bg-neutral-500"
                style={{ width: `${calc.principalPct}%` }}
              />
              <div
                className="bg-[#00C805] dark:bg-[#CCFF00]"
                style={{ width: `${100 - calc.principalPct}%` }}
              />
            </div>
          </div>

          <div className="rh-surface-panel overflow-hidden">
            <div className="border-b border-theme-border px-6 py-4">
              <h2 className="text-sm font-semibold">Year-by-Year Growth Schedule</h2>
            </div>
            <div className="max-h-72 overflow-y-auto">
              <table className="w-full text-sm">
                <thead className="sticky top-0 border-b border-theme-border bg-theme-soft text-xs uppercase text-theme-muted">
                  <tr>
                    <th className="px-5 py-3 text-left">Year</th>
                    <th className="px-5 py-3 text-right">Interest</th>
                    <th className="px-5 py-3 text-right">Balance</th>
                    <th className="px-5 py-3 text-right">Real Value</th>
                  </tr>
                </thead>
                <tbody className="rh-mono divide-y divide-theme-border text-xs">
                  {calc.schedule.map((row) => (
                    <tr key={row.year} className="hover:bg-theme-soft">
                      <td className="px-5 py-2.5 text-left font-semibold">Year {row.year}</td>
                      <td className="px-5 py-2.5 text-right text-[#009E04] dark:text-[#00C805]">
                        {formatINR(row.interest)}
                      </td>
                      <td className="px-5 py-2.5 text-right font-semibold">{formatINR(row.balance)}</td>
                      <td className="px-5 py-2.5 text-right text-theme-muted">{formatINR(row.realBalance)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </CalculatorShell>
  );
}
