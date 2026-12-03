'use client';

import { useMemo, useState } from 'react';
import { TrendingUp } from 'lucide-react';
import CalculatorShell, { formatINR } from '@/components/CalculatorShell';

export default function SipCalculatorPage() {
  const [monthlySip, setMonthlySip] = useState(15000);
  const [stepUpPct, setStepUpPct] = useState(10);
  const [annualReturn, setAnnualReturn] = useState(12);
  const [years, setYears] = useState(15);
  const [initialLumpsum, setInitialLumpsum] = useState(0);

  const result = useMemo(() => {
    const monthlyRate = Math.max(0, annualReturn) / 100 / 12;
    const totalYears = Math.max(1, Math.min(40, years));

    let flatValue = Math.max(0, initialLumpsum);
    let stepValue = Math.max(0, initialLumpsum);
    let flatInvested = Math.max(0, initialLumpsum);
    let stepInvested = Math.max(0, initialLumpsum);
    let currentMonthly = Math.max(0, monthlySip);

    const schedule: {
      year: number;
      monthlyAmount: number;
      stepInvested: number;
      stepValue: number;
      flatValue: number;
    }[] = [];

    for (let y = 1; y <= totalYears; y++) {
      for (let m = 0; m < 12; m++) {
        flatValue = (flatValue + Math.max(0, monthlySip)) * (1 + monthlyRate);
        stepValue = (stepValue + currentMonthly) * (1 + monthlyRate);
        flatInvested += Math.max(0, monthlySip);
        stepInvested += currentMonthly;
      }
      schedule.push({
        year: y,
        monthlyAmount: currentMonthly,
        stepInvested,
        stepValue,
        flatValue,
      });
      currentMonthly = currentMonthly * (1 + Math.max(0, stepUpPct) / 100);
    }

    const wealthGain = stepValue - stepInvested;
    const stepUpBonus = stepValue - flatValue;
    const investedPct = stepValue > 0 ? Math.round((stepInvested / stepValue) * 100) : 100;

    return {
      flatValue,
      flatInvested,
      stepValue,
      stepInvested,
      wealthGain,
      stepUpBonus,
      investedPct,
      schedule,
    };
  }, [monthlySip, stepUpPct, annualReturn, years, initialLumpsum]);

  return (
    <CalculatorShell
      title="SIP & Step-Up SIP Calculator"
      subtitle="Model monthly mutual fund or index ETF SIPs with annual salary step-ups and compare against flat SIP returns."
      category="Wealth & Interest"
      icon={TrendingUp}
      related={[
        { label: 'Interest Calculator', href: '/tools/interest' },
        { label: 'SWP & FIRE', href: '/tools/swp' },
        { label: 'CAGR & XIRR', href: '/tools/cagr-xirr' },
        { label: 'STCG / LTCG Tax', href: '/tools/tax-turnover' },
      ]}
    >
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rh-surface-panel space-y-5 p-7 lg:col-span-5">
          <div>
            <div className="mb-1.5 flex justify-between text-xs font-medium">
              <span className="text-theme-muted">Starting Monthly SIP (₹)</span>
              <span className="rh-mono font-semibold">{formatINR(monthlySip)}</span>
            </div>
            <input
              type="number"
              min={500}
              step={1000}
              value={monthlySip}
              onChange={(e) => setMonthlySip(Number(e.target.value) || 0)}
              className="rh-input rh-mono"
            />
          </div>

          <div>
            <div className="mb-1.5 flex justify-between text-xs font-medium">
              <span className="text-theme-muted">Annual Step-Up (% / yr)</span>
              <span className="rh-mono font-semibold">{stepUpPct}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={25}
              step={1}
              value={stepUpPct}
              onChange={(e) => setStepUpPct(Number(e.target.value))}
              className="w-full accent-[#00C805]"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-theme-muted">
                Expected Return (% p.a.)
              </label>
              <input
                type="number"
                min={1}
                max={35}
                step={0.5}
                value={annualReturn}
                onChange={(e) => setAnnualReturn(Number(e.target.value) || 0)}
                className="rh-input rh-mono"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-theme-muted">
                Period (Years)
              </label>
              <input
                type="number"
                min={1}
                max={40}
                value={years}
                onChange={(e) => setYears(Math.max(1, Number(e.target.value) || 1))}
                className="rh-input rh-mono"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-theme-muted">
              Optional Initial Lumpsum (₹)
            </label>
            <input
              type="number"
              min={0}
              step={10000}
              value={initialLumpsum}
              onChange={(e) => setInitialLumpsum(Number(e.target.value) || 0)}
              className="rh-input rh-mono"
            />
          </div>
        </div>

        <div className="space-y-6 lg:col-span-7">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rh-surface-panel p-6">
              <p className="text-xs text-theme-muted">Step-Up SIP Corpus</p>
              <p className="rh-mono mt-2 text-2xl font-bold text-[#009E04] dark:text-[#CCFF00]">
                {formatINR(result.stepValue)}
              </p>
            </div>
            <div className="rh-surface-panel p-6">
              <p className="text-xs text-theme-muted">Total Invested</p>
              <p className="rh-mono mt-2 text-2xl font-bold text-theme-ink">
                {formatINR(result.stepInvested)}
              </p>
            </div>
            <div className="rh-surface-panel p-6">
              <p className="text-xs text-theme-muted">Wealth Gained</p>
              <p className="rh-mono mt-2 text-2xl font-bold text-theme-ink">
                {formatINR(result.wealthGain)}
              </p>
            </div>
          </div>

          <div className="rh-surface-panel p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-theme-muted">
                Without Step-Up (Flat SIP): <strong className="rh-mono text-theme-ink">{formatINR(result.flatValue)}</strong>
              </span>
              <span className="font-semibold text-[#009E04] dark:text-[#CCFF00]">
                Step-Up Extra Gain: +{formatINR(result.stepUpBonus)}
              </span>
            </div>
            <div className="mt-3 flex h-3 w-full overflow-hidden rounded-full bg-theme-soft">
              <div
                className="bg-[#0d0f0d] dark:bg-neutral-500"
                style={{ width: `${result.investedPct}%` }}
              />
              <div
                className="bg-[#00C805] dark:bg-[#CCFF00]"
                style={{ width: `${100 - result.investedPct}%` }}
              />
            </div>
          </div>

          <div className="rh-surface-panel overflow-hidden">
            <div className="border-b border-theme-border px-6 py-4">
              <h2 className="text-sm font-semibold">Yearly Step-Up SIP Projection</h2>
            </div>
            <div className="max-h-72 overflow-y-auto">
              <table className="w-full text-sm">
                <thead className="sticky top-0 border-b border-theme-border bg-theme-soft text-xs uppercase text-theme-muted">
                  <tr>
                    <th className="px-5 py-3 text-left">Year</th>
                    <th className="px-5 py-3 text-right">Monthly SIP</th>
                    <th className="px-5 py-3 text-right">Invested</th>
                    <th className="px-5 py-3 text-right">Step-Up Value</th>
                  </tr>
                </thead>
                <tbody className="rh-mono divide-y divide-theme-border text-xs">
                  {result.schedule.map((row) => (
                    <tr key={row.year} className="hover:bg-theme-soft">
                      <td className="px-5 py-2.5 text-left font-semibold">Year {row.year}</td>
                      <td className="px-5 py-2.5 text-right">{formatINR(row.monthlyAmount)}</td>
                      <td className="px-5 py-2.5 text-right text-theme-muted">{formatINR(row.stepInvested)}</td>
                      <td className="px-5 py-2.5 text-right font-semibold text-[#009E04] dark:text-[#CCFF00]">
                        {formatINR(row.stepValue)}
                      </td>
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
