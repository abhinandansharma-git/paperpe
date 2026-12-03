'use client';

import { useMemo, useState } from 'react';
import { Home } from 'lucide-react';
import CalculatorShell, { formatINR } from '@/components/CalculatorShell';

export default function EmiCalculatorPage() {
  const [loanAmount, setLoanAmount] = useState(5000000);
  const [rate, setRate] = useState(8.75);
  const [tenureYears, setTenureYears] = useState(20);
  const [extraMonthly, setExtraMonthly] = useState(5000);

  const calc = useMemo(() => {
    const P = Math.max(0, loanAmount);
    const r = Math.max(0.01, rate) / 100 / 12;
    const n = Math.max(1, Math.min(40, tenureYears)) * 12;

    const factor = Math.pow(1 + r, n);
    const emi = P > 0 ? (P * r * factor) / (factor - 1) : 0;
    const baseTotalPaid = emi * n;
    const baseInterest = Math.max(0, baseTotalPaid - P);

    // Prepayment simulation
    let balance = P;
    let prepayMonths = 0;
    let prepayInterest = 0;
    const extra = Math.max(0, extraMonthly);

    while (balance > 1 && prepayMonths < n) {
      const mInterest = balance * r;
      const payment = Math.min(balance + mInterest, emi + extra);
      prepayInterest += mInterest;
      balance = balance + mInterest - payment;
      prepayMonths++;
    }

    const interestSaved = Math.max(0, baseInterest - prepayInterest);
    const monthsSaved = Math.max(0, n - prepayMonths);

    return { emi, baseInterest, baseTotalPaid, prepayInterest, interestSaved, monthsSaved, prepayMonths };
  }, [loanAmount, rate, tenureYears, extraMonthly]);

  return (
    <CalculatorShell
      title="Loan EMI & Prepayment Calculator"
      subtitle="Compute monthly Home, Car, or Personal Loan EMIs and see how extra monthly prepayments cut total interest & loan tenure."
      category="Wealth & Interest"
      icon={Home}
      related={[
        { label: 'Interest Calculator', href: '/tools/interest' },
        { label: 'SIP & Step-Up SIP', href: '/tools/sip' },
        { label: 'FD / RD / PPF', href: '/tools/fd-rd-ppf' },
        { label: 'SWP & FIRE', href: '/tools/swp' },
      ]}
    >
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rh-surface-panel space-y-5 p-7 lg:col-span-5">
          <div>
            <div className="mb-1.5 flex justify-between text-xs font-medium">
              <span className="text-theme-muted">Loan Principal (₹)</span>
              <span className="rh-mono font-semibold">{formatINR(loanAmount)}</span>
            </div>
            <input
              type="number"
              min={10000}
              step={100000}
              value={loanAmount}
              onChange={(e) => setLoanAmount(Number(e.target.value) || 0)}
              className="rh-input rh-mono"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-theme-muted">Interest (% p.a.)</label>
              <input
                type="number"
                min={1}
                max={30}
                step={0.1}
                value={rate}
                onChange={(e) => setRate(Number(e.target.value) || 0)}
                className="rh-input rh-mono"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-theme-muted">Tenure (Years)</label>
              <input
                type="number"
                min={1}
                max={35}
                value={tenureYears}
                onChange={(e) => setTenureYears(Math.max(1, Number(e.target.value) || 1))}
                className="rh-input rh-mono"
              />
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex justify-between text-xs font-medium">
              <span className="text-theme-muted">Optional Extra Monthly Prepayment</span>
              <span className="rh-mono font-semibold">{formatINR(extraMonthly)}/mo</span>
            </div>
            <input
              type="number"
              min={0}
              step={1000}
              value={extraMonthly}
              onChange={(e) => setExtraMonthly(Number(e.target.value) || 0)}
              className="rh-input rh-mono"
            />
          </div>
        </div>

        <div className="space-y-6 lg:col-span-7">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rh-surface-panel p-6">
              <p className="text-xs text-theme-muted">Base Monthly EMI</p>
              <p className="rh-mono mt-2 text-2xl font-bold text-theme-ink">{formatINR(calc.emi)}</p>
            </div>
            <div className="rh-surface-panel p-6">
              <p className="text-xs text-theme-muted">Interest Saved</p>
              <p className="rh-mono mt-2 text-2xl font-bold text-[#009E04] dark:text-[#CCFF00]">
                {formatINR(calc.interestSaved)}
              </p>
            </div>
            <div className="rh-surface-panel p-6">
              <p className="text-xs text-theme-muted">Time Saved</p>
              <p className="rh-mono mt-2 text-2xl font-bold text-theme-ink">
                {Math.floor(calc.monthsSaved / 12)}y {calc.monthsSaved % 12}m
              </p>
            </div>
          </div>

          <div className="rh-surface-panel divide-y divide-theme-border p-6 text-sm">
            <div className="flex justify-between py-3 first:pt-0">
              <span className="text-theme-muted">Standard Total Interest</span>
              <span className="rh-mono font-semibold">{formatINR(calc.baseInterest)}</span>
            </div>
            <div className="flex justify-between py-3">
              <span className="text-theme-muted">Interest with Prepayment</span>
              <span className="rh-mono font-semibold text-[#009E04] dark:text-[#00C805]">
                {formatINR(calc.prepayInterest)}
              </span>
            </div>
            <div className="flex justify-between py-3">
              <span className="text-theme-muted">Total Payable (Standard)</span>
              <span className="rh-mono font-semibold">{formatINR(calc.baseTotalPaid)}</span>
            </div>
            <div className="flex justify-between py-3 last:pb-0">
              <span className="text-theme-muted">Revised Loan Payoff Duration</span>
              <span className="rh-mono font-semibold">
                {Math.floor(calc.prepayMonths / 12)} yrs {calc.prepayMonths % 12} mos
              </span>
            </div>
          </div>
        </div>
      </div>
    </CalculatorShell>
  );
}
