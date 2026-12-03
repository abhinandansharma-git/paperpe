'use client';

import { useMemo, useState } from 'react';
import { Activity, Plus, Trash2 } from 'lucide-react';
import CalculatorShell, { formatINR } from '@/components/CalculatorShell';

type CashflowRow = { id: number; date: string; amount: number };

function computeXirr(flows: CashflowRow[]): number | null {
  if (flows.length < 2) return null;
  const parsed = flows
    .map((f) => ({ t: new Date(f.date).getTime(), amount: Number(f.amount) }))
    .filter((f) => Number.isFinite(f.t) && Number.isFinite(f.amount) && f.amount !== 0)
    .sort((a, b) => a.t - b.t);

  if (parsed.length < 2) return null;
  const hasPos = parsed.some((p) => p.amount > 0);
  const hasNeg = parsed.some((p) => p.amount < 0);
  if (!hasPos || !hasNeg) return null;

  const t0 = parsed[0].t;
  const daysMs = 1000 * 60 * 60 * 24;
  const npv = (rate: number) =>
    parsed.reduce((acc, p) => acc + p.amount / Math.pow(1 + rate, (p.t - t0) / (365 * daysMs)), 0);

  let rate = 0.12;
  for (let i = 0; i < 60; i++) {
    const f0 = npv(rate);
    const eps = 1e-5;
    const f1 = npv(rate + eps);
    const deriv = (f1 - f0) / eps;
    if (Math.abs(deriv) < 1e-10) break;
    const next = rate - f0 / deriv;
    if (!Number.isFinite(next) || next <= -0.99 || next > 50) break;
    if (Math.abs(next - rate) < 1e-7) return next * 100;
    rate = next;
  }
  return Number.isFinite(rate) ? rate * 100 : null;
}

export default function CagrXirrCalculatorPage() {
  const [tab, setTab] = useState<'cagr' | 'xirr'>('cagr');
  const [initialVal, setInitialVal] = useState(100000);
  const [finalVal, setFinalVal] = useState(250000);
  const [years, setYears] = useState(5);

  const [flows, setFlows] = useState<CashflowRow[]>([
    { id: 1, date: '2024-01-01', amount: -50000 },
    { id: 2, date: '2024-07-01', amount: -50000 },
    { id: 3, date: '2025-01-01', amount: -50000 },
    { id: 4, date: '2026-01-01', amount: 195000 },
  ]);

  const cagrRes = useMemo(() => {
    const start = Math.max(1, initialVal);
    const end = Math.max(0, finalVal);
    const t = Math.max(0.25, years);
    const cagr = (Math.pow(end / start, 1 / t) - 1) * 100;
    const absReturn = ((end - start) / start) * 100;
    const gain = end - start;
    return { cagr, absReturn, gain };
  }, [initialVal, finalVal, years]);

  const xirrVal = useMemo(() => computeXirr(flows), [flows]);

  const addFlow = () => {
    setFlows((prev) => [
      ...prev,
      { id: Date.now(), date: '2026-06-01', amount: -25000 },
    ]);
  };

  return (
    <CalculatorShell
      title="CAGR & XIRR Return Calculator"
      subtitle="Measure true annualized compound growth (CAGR) or multi-date cashflow returns (XIRR: negative for investments, positive for redemptions)."
      category="Wealth & Interest"
      icon={Activity}
      related={[
        { label: 'SIP & Step-Up SIP', href: '/tools/sip' },
        { label: 'Interest Calculator', href: '/tools/interest' },
        { label: 'Expectancy & Kelly', href: '/tools/expectancy' },
        { label: 'Drawdown Recovery', href: '/tools/drawdown-risk' },
      ]}
    >
      <div className="mb-6 flex w-fit rounded-full border border-theme-border bg-theme-card p-1">
        {([
          { id: 'cagr', label: 'CAGR Calculator' },
          { id: 'xirr', label: 'XIRR Cashflow Solver' },
        ] as const).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`rounded-full px-5 py-2 text-xs font-semibold transition-all ${
              tab === item.id
                ? 'bg-[#0d0f0d] text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black'
                : 'text-theme-muted hover:text-theme-ink'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'cagr' ? (
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rh-surface-panel space-y-5 p-7">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-theme-muted">Initial Value (₹)</label>
              <input
                type="number"
                min={1}
                step={5000}
                value={initialVal}
                onChange={(e) => setInitialVal(Number(e.target.value) || 0)}
                className="rh-input rh-mono"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-theme-muted">Final Value (₹)</label>
              <input
                type="number"
                min={0}
                step={5000}
                value={finalVal}
                onChange={(e) => setFinalVal(Number(e.target.value) || 0)}
                className="rh-input rh-mono"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-theme-muted">Holding Period (Years)</label>
              <input
                type="number"
                min={0.25}
                max={50}
                step={0.5}
                value={years}
                onChange={(e) => setYears(Number(e.target.value) || 1)}
                className="rh-input rh-mono"
              />
            </div>
          </div>

          <div className="space-y-4">
            <div className="rh-surface-panel p-7">
              <p className="text-xs text-theme-muted">Annualized CAGR</p>
              <p
                className={`rh-mono mt-2 text-4xl font-bold ${
                  cagrRes.cagr >= 0 ? 'text-[#009E04] dark:text-[#CCFF00]' : 'text-[#e04400] dark:text-[#FF5000]'
                }`}
              >
                {cagrRes.cagr.toFixed(2)}%
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="rh-surface-panel p-6">
                <p className="text-xs text-theme-muted">Absolute Return</p>
                <p className="rh-mono mt-2 text-xl font-bold">{cagrRes.absReturn.toFixed(2)}%</p>
              </div>
              <div className="rh-surface-panel p-6">
                <p className="text-xs text-theme-muted">Net Profit / Loss</p>
                <p className="rh-mono mt-2 text-xl font-bold">{formatINR(cagrRes.gain)}</p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="rh-surface-panel space-y-4 p-7 lg:col-span-8">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-theme-muted">
                Cashflow Entries (- Outflow, + Inflow)
              </p>
              <button
                type="button"
                onClick={addFlow}
                className="inline-flex items-center gap-1 rounded-full border border-theme-border bg-theme-soft px-3 py-1.5 text-xs font-semibold hover:border-theme-ink"
              >
                <Plus className="h-3.5 w-3.5" /> Add Row
              </button>
            </div>

            <div className="space-y-2.5">
              {flows.map((row) => (
                <div key={row.id} className="grid grid-cols-[1fr_1fr_auto] items-center gap-3">
                  <input
                    type="date"
                    value={row.date}
                    onChange={(e) =>
                      setFlows((prev) =>
                        prev.map((f) => (f.id === row.id ? { ...f, date: e.target.value } : f))
                      )
                    }
                    className="rh-input rh-mono"
                  />
                  <input
                    type="number"
                    value={row.amount}
                    onChange={(e) =>
                      setFlows((prev) =>
                        prev.map((f) => (f.id === row.id ? { ...f, amount: Number(e.target.value) } : f))
                      )
                    }
                    className="rh-input rh-mono"
                  />
                  <button
                    type="button"
                    disabled={flows.length <= 2}
                    onClick={() => setFlows((prev) => prev.filter((f) => f.id !== row.id))}
                    className="rounded-xl p-2.5 text-theme-muted hover:text-[#FF5000] disabled:opacity-30"
                    aria-label="Delete cashflow"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="rh-surface-panel flex flex-col justify-center p-7 lg:col-span-4">
            <p className="text-xs text-theme-muted">Computed Annualized XIRR</p>
            <p className="rh-mono mt-2 text-4xl font-bold text-[#009E04] dark:text-[#CCFF00]">
              {xirrVal !== null ? `${xirrVal.toFixed(2)}%` : 'N/A'}
            </p>
            <p className="mt-3 text-xs leading-5 text-theme-muted">
              Enter investments as negative numbers (e.g. -50000) and final value/withdrawals as positive numbers.
            </p>
          </div>
        </div>
      )}
    </CalculatorShell>
  );
}
