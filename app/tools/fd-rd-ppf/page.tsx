'use client';

import { useMemo, useState } from 'react';
import { Landmark } from 'lucide-react';
import CalculatorShell, { formatINR } from '@/components/CalculatorShell';

export default function FdRdPpfCalculatorPage() {
  const [tab, setTab] = useState<'fd' | 'rd' | 'ppf'>('fd');
  const [amount, setAmount] = useState(200000);
  const [monthlyRd, setMonthlyRd] = useState(10000);
  const [annualPpf, setAnnualPpf] = useState(150000);
  const [rate, setRate] = useState(7.1);
  const [years, setYears] = useState(5);
  const [taxSlab, setTaxSlab] = useState(20);

  const res = useMemo(() => {
    const r = Math.max(0, rate) / 100;
    const t = tab === 'ppf' ? Math.max(15, years) : Math.max(1, years);

    if (tab === 'fd') {
      const invested = Math.max(0, amount);
      const maturity = invested * Math.pow(1 + r / 4, 4 * t);
      const grossInterest = maturity - invested;
      const tax = grossInterest * (taxSlab / 100);
      const postTaxMaturity = maturity - tax;
      const postTaxCagr = invested > 0 ? (Math.pow(postTaxMaturity / invested, 1 / t) - 1) * 100 : 0;
      return { invested, maturity, grossInterest, tax, postTaxMaturity, postTaxCagr, duration: t };
    }

    if (tab === 'rd') {
      const m = Math.max(0, monthlyRd);
      const months = t * 12;
      const invested = m * months;
      // Quarterly compounding applied per monthly installment
      let maturity = 0;
      for (let i = 0; i < months; i++) {
        const remYears = (months - i) / 12;
        maturity += m * Math.pow(1 + r / 4, 4 * remYears);
      }
      const grossInterest = maturity - invested;
      const tax = grossInterest * (taxSlab / 100);
      const postTaxMaturity = maturity - tax;
      const postTaxCagr = invested > 0 ? (Math.pow(postTaxMaturity / invested, 1 / t) - 1) * 100 : 0;
      return { invested, maturity, grossInterest, tax, postTaxMaturity, postTaxCagr, duration: t };
    }

    // PPF: Exempt-Exempt-Exempt (0% tax)
    const p = Math.min(150000, Math.max(500, annualPpf));
    let balance = 0;
    for (let y = 0; y < t; y++) {
      balance = (balance + p) * (1 + r);
    }
    const invested = p * t;
    const grossInterest = balance - invested;
    return {
      invested,
      maturity: balance,
      grossInterest,
      tax: 0,
      postTaxMaturity: balance,
      postTaxCagr: rate,
      duration: t,
    };
  }, [tab, amount, monthlyRd, annualPpf, rate, years, taxSlab]);

  return (
    <CalculatorShell
      title="FD, RD & PPF Calculator"
      subtitle="Calculate Fixed Deposit, Recurring Deposit, and tax-free PPF maturity values with post-tax effective return."
      category="Wealth & Interest"
      icon={Landmark}
      related={[
        { label: 'Interest Calculator', href: '/tools/interest' },
        { label: 'SIP & Step-Up SIP', href: '/tools/sip' },
        { label: 'Loan EMI', href: '/tools/emi' },
        { label: 'STCG / LTCG Tax', href: '/tools/tax-turnover' },
      ]}
    >
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rh-surface-panel space-y-5 p-7 lg:col-span-5">
          <div className="flex rounded-full border border-theme-border bg-theme-soft p-1">
            {([
              { id: 'fd', label: 'FD' },
              { id: 'rd', label: 'RD' },
              { id: 'ppf', label: 'PPF (EEE)' },
            ] as const).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTab(item.id);
                  if (item.id === 'ppf') {
                    setRate(7.1);
                    setYears(15);
                  }
                }}
                className={`flex-1 rounded-full py-2 text-xs font-semibold transition-all ${
                  tab === item.id
                    ? 'bg-[#0d0f0d] text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black'
                    : 'text-theme-muted hover:text-theme-ink'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {tab === 'fd' && (
            <div>
              <label className="mb-1.5 block text-xs font-medium text-theme-muted">
                FD Deposit Amount (₹)
              </label>
              <input
                type="number"
                min={1000}
                step={10000}
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value) || 0)}
                className="rh-input rh-mono"
              />
            </div>
          )}

          {tab === 'rd' && (
            <div>
              <label className="mb-1.5 block text-xs font-medium text-theme-muted">
                Monthly RD Deposit (₹)
              </label>
              <input
                type="number"
                min={500}
                step={1000}
                value={monthlyRd}
                onChange={(e) => setMonthlyRd(Number(e.target.value) || 0)}
                className="rh-input rh-mono"
              />
            </div>
          )}

          {tab === 'ppf' && (
            <div>
              <label className="mb-1.5 block text-xs font-medium text-theme-muted">
                Yearly PPF Contribution (Max ₹1,50,000)
              </label>
              <input
                type="number"
                min={500}
                max={150000}
                step={5000}
                value={annualPpf}
                onChange={(e) => setAnnualPpf(Number(e.target.value) || 0)}
                className="rh-input rh-mono"
              />
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-theme-muted">
                Interest Rate (% p.a.)
              </label>
              <input
                type="number"
                min={1}
                max={20}
                step={0.1}
                value={rate}
                onChange={(e) => setRate(Number(e.target.value) || 0)}
                className="rh-input rh-mono"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-theme-muted">
                Tenure ({tab === 'ppf' ? 'Min 15 yrs' : 'Years'})
              </label>
              <input
                type="number"
                min={tab === 'ppf' ? 15 : 1}
                max={30}
                value={tab === 'ppf' ? Math.max(15, years) : years}
                onChange={(e) => setYears(Math.max(1, Number(e.target.value) || 1))}
                className="rh-input rh-mono"
              />
            </div>
          </div>

          {tab !== 'ppf' && (
            <div>
              <label className="mb-1.5 block text-xs font-medium text-theme-muted">
                Your Income Tax Slab
              </label>
              <div className="grid grid-cols-4 gap-2">
                {[0, 10, 20, 30].map((slab) => (
                  <button
                    key={slab}
                    type="button"
                    onClick={() => setTaxSlab(slab)}
                    className={`rounded-xl border py-2 text-xs font-semibold transition-colors ${
                      taxSlab === slab
                        ? 'border-[#0d0f0d] bg-[#0d0f0d] text-[#CCFF00] dark:border-[#CCFF00] dark:bg-[#CCFF00] dark:text-black'
                        : 'border-theme-border bg-theme-soft text-theme-muted hover:text-theme-ink'
                    }`}
                  >
                    {slab}%
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-6 lg:col-span-7">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rh-surface-panel p-6">
              <p className="text-xs text-theme-muted">Post-Tax Maturity ({res.duration} yrs)</p>
              <p className="rh-mono mt-2 text-3xl font-bold text-[#009E04] dark:text-[#CCFF00]">
                {formatINR(res.postTaxMaturity)}
              </p>
              <p className="mt-1 text-xs text-theme-muted">
                Effective post-tax yield: <strong className="rh-mono text-theme-ink">{res.postTaxCagr.toFixed(2)}% p.a.</strong>
              </p>
            </div>
            <div className="rh-surface-panel p-6">
              <p className="text-xs text-theme-muted">Pre-Tax Maturity</p>
              <p className="rh-mono mt-2 text-3xl font-bold text-theme-ink">{formatINR(res.maturity)}</p>
              <p className="mt-1 text-xs text-theme-muted">
                {tab === 'ppf' ? '100% tax-free (EEE status)' : `Estimated tax impact: ${formatINR(res.tax)}`}
              </p>
            </div>
          </div>

          <div className="rh-surface-panel divide-y divide-theme-border p-6 text-sm">
            <div className="flex justify-between py-3 first:pt-0">
              <span className="text-theme-muted">Total Principal Invested</span>
              <span className="rh-mono font-semibold">{formatINR(res.invested)}</span>
            </div>
            <div className="flex justify-between py-3">
              <span className="text-theme-muted">Gross Interest Earned</span>
              <span className="rh-mono font-semibold text-[#009E04] dark:text-[#00C805]">
                +{formatINR(res.grossInterest)}
              </span>
            </div>
            <div className="flex justify-between py-3">
              <span className="text-theme-muted">Estimated Income Tax ({tab === 'ppf' ? '0%' : `${taxSlab}%`})</span>
              <span className="rh-mono font-semibold text-[#e04400] dark:text-[#FF5000]">
                -{formatINR(res.tax)}
              </span>
            </div>
            <div className="flex justify-between py-3 last:pb-0 font-semibold">
              <span>Net In-Hand Value</span>
              <span className="rh-mono text-[#009E04] dark:text-[#CCFF00]">
                {formatINR(res.postTaxMaturity)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </CalculatorShell>
  );
}
