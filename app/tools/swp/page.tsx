'use client';

import { useMemo, useState } from 'react';
import { Wallet } from 'lucide-react';
import CalculatorShell, { formatINR } from '@/components/CalculatorShell';

export default function SwpCalculatorPage() {
  const [corpus, setCorpus] = useState(10000000);
  const [monthlyWithdrawal, setMonthlyWithdrawal] = useState(50000);
  const [annualReturn, setAnnualReturn] = useState(10);
  const [years, setYears] = useState(25);
  const [inflationAdjust, setInflationAdjust] = useState(6);

  const res = useMemo(() => {
    const r = Math.max(0, annualReturn) / 100 / 12;
    const totalMonths = Math.max(1, Math.min(50, years)) * 12;
    let balance = Math.max(0, corpus);
    let withdrawal = Math.max(0, monthlyWithdrawal);
    let totalWithdrawn = 0;
    let depletedMonth: number | null = null;

    const snapshots: { year: number; withdrawn: number; endBalance: number }[] = [];

    for (let m = 1; m <= totalMonths; m++) {
      balance = balance * (1 + r);
      const actualDraw = Math.min(balance, withdrawal);
      balance -= actualDraw;
      totalWithdrawn += actualDraw;

      if (balance <= 1 && depletedMonth === null) {
        depletedMonth = m;
      }
      if (m % 12 === 0) {
        snapshots.push({
          year: m / 12,
          withdrawn: totalWithdrawn,
          endBalance: balance,
        });
        withdrawal = withdrawal * (1 + Math.max(0, inflationAdjust) / 100);
      }
    }

    const annualDrawPct = corpus > 0 ? ((monthlyWithdrawal * 12) / corpus) * 100 : 0;

    return {
      finalBalance: balance,
      totalWithdrawn,
      depletedMonth,
      annualDrawPct,
      snapshots,
    };
  }, [corpus, monthlyWithdrawal, annualReturn, years, inflationAdjust]);

  return (
    <CalculatorShell
      title="SWP & FIRE Retirement Corpus Calculator"
      subtitle="Simulate Systematic Withdrawal Plans (SWP) with inflation-indexed monthly income and corpus longevity checks."
      category="Wealth & Interest"
      icon={Wallet}
      related={[
        { label: 'SIP & Step-Up SIP', href: '/tools/sip' },
        { label: 'Interest Calculator', href: '/tools/interest' },
        { label: 'FD / RD / PPF', href: '/tools/fd-rd-ppf' },
        { label: 'CAGR & XIRR', href: '/tools/cagr-xirr' },
      ]}
    >
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rh-surface-panel space-y-5 p-7 lg:col-span-5">
          <div>
            <div className="mb-1.5 flex justify-between text-xs font-medium">
              <span className="text-theme-muted">Starting Corpus (₹)</span>
              <span className="rh-mono font-semibold">{formatINR(corpus)}</span>
            </div>
            <input
              type="number"
              min={50000}
              step={100000}
              value={corpus}
              onChange={(e) => setCorpus(Number(e.target.value) || 0)}
              className="rh-input rh-mono"
            />
          </div>

          <div>
            <div className="mb-1.5 flex justify-between text-xs font-medium">
              <span className="text-theme-muted">Starting Monthly Withdrawal (₹)</span>
              <span className="rh-mono font-semibold">{formatINR(monthlyWithdrawal)}</span>
            </div>
            <input
              type="number"
              min={1000}
              step={5000}
              value={monthlyWithdrawal}
              onChange={(e) => setMonthlyWithdrawal(Number(e.target.value) || 0)}
              className="rh-input rh-mono"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-theme-muted">Expected Return (%)</label>
              <input
                type="number"
                min={1}
                max={25}
                step={0.5}
                value={annualReturn}
                onChange={(e) => setAnnualReturn(Number(e.target.value) || 0)}
                className="rh-input rh-mono"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-theme-muted">Horizon (Years)</label>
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

          <div>
            <div className="mb-1.5 flex justify-between text-xs font-medium">
              <span className="text-theme-muted">Annual Withdrawal Step-Up (Inflation)</span>
              <span className="rh-mono font-semibold">{inflationAdjust}% / yr</span>
            </div>
            <input
              type="range"
              min={0}
              max={10}
              step={0.5}
              value={inflationAdjust}
              onChange={(e) => setInflationAdjust(Number(e.target.value))}
              className="w-full accent-[#00C805]"
            />
          </div>
        </div>

        <div className="space-y-6 lg:col-span-7">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rh-surface-panel p-6">
              <p className="text-xs text-theme-muted">Ending Balance ({years} yrs)</p>
              <p
                className={`rh-mono mt-2 text-2xl font-bold ${
                  res.finalBalance > 0
                    ? 'text-[#009E04] dark:text-[#CCFF00]'
                    : 'text-[#e04400] dark:text-[#FF5000]'
                }`}
              >
                {formatINR(res.finalBalance)}
              </p>
            </div>
            <div className="rh-surface-panel p-6">
              <p className="text-xs text-theme-muted">Total Withdrawn</p>
              <p className="rh-mono mt-2 text-2xl font-bold text-theme-ink">
                {formatINR(res.totalWithdrawn)}
              </p>
            </div>
            <div className="rh-surface-panel p-6">
              <p className="text-xs text-theme-muted">Initial Withdrawal Rate</p>
              <p className="rh-mono mt-2 text-2xl font-bold text-theme-ink">
                {res.annualDrawPct.toFixed(1)}%
              </p>
            </div>
          </div>

          <div
            className={`rounded-2xl border px-5 py-4 text-sm ${
              res.depletedMonth === null
                ? 'border-[#00C805]/30 bg-[#00C805]/10 text-theme-ink'
                : 'border-[#FF5000]/30 bg-[#FF5000]/10 text-theme-ink'
            }`}
          >
            {res.depletedMonth === null
              ? `Sustainable plan: your corpus survives all ${years} years with ${formatINR(res.finalBalance)} remaining.`
              : `Warning: at ${inflationAdjust}% annual withdrawal growth, the corpus depletes after ${(res.depletedMonth / 12).toFixed(1)} years.`}
          </div>

          <div className="rh-surface-panel overflow-hidden">
            <div className="border-b border-theme-border px-6 py-4">
              <h2 className="text-sm font-semibold">Milestone Balance Checkpoints</h2>
            </div>
            <div className="max-h-64 overflow-y-auto">
              <table className="w-full text-sm">
                <thead className="sticky top-0 border-b border-theme-border bg-theme-soft text-xs uppercase text-theme-muted">
                  <tr>
                    <th className="px-5 py-3 text-left">Year</th>
                    <th className="px-5 py-3 text-right">Cumulative Drawn</th>
                    <th className="px-5 py-3 text-right">Remaining Corpus</th>
                  </tr>
                </thead>
                <tbody className="rh-mono divide-y divide-theme-border text-xs">
                  {res.snapshots.map((row) => (
                    <tr key={row.year} className="hover:bg-theme-soft">
                      <td className="px-5 py-2.5 text-left font-semibold">Year {row.year}</td>
                      <td className="px-5 py-2.5 text-right text-theme-muted">{formatINR(row.withdrawn)}</td>
                      <td className="px-5 py-2.5 text-right font-semibold">{formatINR(row.endBalance)}</td>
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
