'use client';

import { useMemo, useState } from 'react';
import { FileSpreadsheet } from 'lucide-react';
import CalculatorShell, { formatINR } from '@/components/CalculatorShell';

export default function TaxTurnoverCalculatorPage() {
  const [tab, setTab] = useState<'fo' | 'capital-gains'>('fo');

  // F&O Turnover (Income Tax Act absolute profit + loss rule)
  const [grossProfits, setGrossProfits] = useState(480000);
  const [grossLosses, setGrossLosses] = useState(310000);
  const [optionPremiumSold, setOptionPremiumSold] = useState(120000);
  const [expenses, setExpenses] = useState(45000);

  // Capital Gains (STCG 20% / LTCG 12.5% above Rs 1.25L)
  const [gainType, setGainType] = useState<'stcg' | 'ltcg'>('stcg');
  const [buyValue, setBuyValue] = useState(500000);
  const [sellValue, setSellValue] = useState(720000);
  const [otherLtcgUsed, setOtherLtcgUsed] = useState(0);

  const foRes = useMemo(() => {
    const turnover = Math.max(0, grossProfits) + Math.max(0, grossLosses) + Math.max(0, optionPremiumSold);
    const netProfit = grossProfits - grossLosses - expenses;
    const digitalAuditLimit = 100000000; // ₹10 Crore (95%+ digital transactions)
    const auditLikely = turnover > digitalAuditLimit;
    return { turnover, netProfit, digitalAuditLimit, auditLikely };
  }, [grossProfits, grossLosses, optionPremiumSold, expenses]);

  const cgRes = useMemo(() => {
    const grossGain = sellValue - buyValue;
    if (grossGain <= 0) {
      return { grossGain, exempt: 0, taxable: 0, baseTax: 0, cess: 0, totalTax: 0, netProfit: grossGain };
    }
    if (gainType === 'stcg') {
      const baseTax = grossGain * 0.2;
      const cess = baseTax * 0.04;
      const totalTax = baseTax + cess;
      return { grossGain, exempt: 0, taxable: grossGain, baseTax, cess, totalTax, netProfit: grossGain - totalTax };
    }
    const remainingExempt = Math.max(0, 125000 - Math.max(0, otherLtcgUsed));
    const exempt = Math.min(grossGain, remainingExempt);
    const taxable = Math.max(0, grossGain - exempt);
    const baseTax = taxable * 0.125;
    const cess = baseTax * 0.04;
    const totalTax = baseTax + cess;
    return { grossGain, exempt, taxable, baseTax, cess, totalTax, netProfit: grossGain - totalTax };
  }, [gainType, buyValue, sellValue, otherLtcgUsed]);

  return (
    <CalculatorShell
      title="F&O Turnover & Capital Gains Tax Calculator"
      subtitle="Calculate Income Tax F&O turnover (absolute profit + loss method) and estimate STCG (20%) or LTCG (12.5% above ₹1.25L) on Indian equities."
      category="Tax & Compliance"
      icon={FileSpreadsheet}
      related={[
        { label: 'Brokerage & STT', href: '/tools/brokerage' },
        { label: 'MTF Interest', href: '/tools/mtf' },
        { label: 'CAGR & XIRR', href: '/tools/cagr-xirr' },
        { label: 'SIP & Step-Up SIP', href: '/tools/sip' },
      ]}
    >
      <div className="mb-6 flex w-fit rounded-full border border-theme-border bg-theme-card p-1">
        {([
          { id: 'fo', label: 'F&O Turnover & Audit' },
          { id: 'capital-gains', label: 'Equity STCG / LTCG' },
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

      {tab === 'fo' ? (
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rh-surface-panel space-y-4 p-7">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-theme-muted">
                Sum of Winning Trades (Gross Profits ₹)
              </label>
              <input
                type="number"
                min={0}
                step={10000}
                value={grossProfits}
                onChange={(e) => setGrossProfits(Number(e.target.value) || 0)}
                className="rh-input rh-mono"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-theme-muted">
                Sum of Losing Trades (Absolute Losses ₹)
              </label>
              <input
                type="number"
                min={0}
                step={10000}
                value={grossLosses}
                onChange={(e) => setGrossLosses(Number(e.target.value) || 0)}
                className="rh-input rh-mono"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-theme-muted">
                Option Selling Premium Received (₹)
              </label>
              <input
                type="number"
                min={0}
                step={10000}
                value={optionPremiumSold}
                onChange={(e) => setOptionPremiumSold(Number(e.target.value) || 0)}
                className="rh-input rh-mono"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-theme-muted">
                Brokerage, STT &amp; Trading Expenses (₹)
              </label>
              <input
                type="number"
                min={0}
                step={5000}
                value={expenses}
                onChange={(e) => setExpenses(Number(e.target.value) || 0)}
                className="rh-input rh-mono"
              />
            </div>
          </div>

          <div className="space-y-4">
            <div className="rh-surface-panel p-7">
              <p className="text-xs text-theme-muted">Income Tax F&amp;O Turnover</p>
              <p className="rh-mono mt-2 text-3xl font-bold text-[#009E04] dark:text-[#CCFF00]">
                {formatINR(foRes.turnover)}
              </p>
              <p className="mt-2 text-xs text-theme-muted">
                Computed as |Profit| + |Loss| + Option Premium Received (not contract notional value).
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="rh-surface-panel p-6">
                <p className="text-xs text-theme-muted">Net Taxable F&amp;O P&amp;L</p>
                <p
                  className={`rh-mono mt-2 text-xl font-bold ${
                    foRes.netProfit >= 0 ? 'text-[#009E04] dark:text-[#00C805]' : 'text-[#e04400] dark:text-[#FF5000]'
                  }`}
                >
                  {formatINR(foRes.netProfit)}
                </p>
              </div>
              <div className="rh-surface-panel p-6">
                <p className="text-xs text-theme-muted">Tax Audit (₹10 Cr Digital)</p>
                <p className="mt-2 text-lg font-bold">
                  {foRes.auditLikely ? 'Audit Triggered' : 'Under Threshold'}
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rh-surface-panel space-y-5 p-7">
            <div className="flex rounded-full border border-theme-border bg-theme-soft p-1">
              {([
                { id: 'stcg', label: 'STCG (<12m · 20%)' },
                { id: 'ltcg', label: 'LTCG (12m+ · 12.5%)' },
              ] as const).map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setGainType(g.id)}
                  className={`flex-1 rounded-full py-2 text-xs font-semibold transition-all ${
                    gainType === g.id
                      ? 'bg-[#0d0f0d] text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black'
                      : 'text-theme-muted hover:text-theme-ink'
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-theme-muted">Buy Value (₹)</label>
                <input
                  type="number"
                  min={0}
                  step={10000}
                  value={buyValue}
                  onChange={(e) => setBuyValue(Number(e.target.value) || 0)}
                  className="rh-input rh-mono"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-theme-muted">Sell Value (₹)</label>
                <input
                  type="number"
                  min={0}
                  step={10000}
                  value={sellValue}
                  onChange={(e) => setSellValue(Number(e.target.value) || 0)}
                  className="rh-input rh-mono"
                />
              </div>
            </div>

            {gainType === 'ltcg' && (
              <div>
                <label className="mb-1.5 block text-xs font-medium text-theme-muted">
                  LTCG Exemption Already Used This FY (₹1.25L max)
                </label>
                <input
                  type="number"
                  min={0}
                  max={125000}
                  step={5000}
                  value={otherLtcgUsed}
                  onChange={(e) => setOtherLtcgUsed(Number(e.target.value) || 0)}
                  className="rh-input rh-mono"
                />
              </div>
            )}
          </div>

          <div className="rh-surface-panel divide-y divide-theme-border p-7 text-sm">
            <div className="flex justify-between py-3 first:pt-0">
              <span className="text-theme-muted">Gross Capital Gain / Loss</span>
              <span className="rh-mono font-semibold">{formatINR(cgRes.grossGain)}</span>
            </div>
            <div className="flex justify-between py-3">
              <span className="text-theme-muted">Exempt Amount</span>
              <span className="rh-mono font-semibold text-[#009E04] dark:text-[#00C805]">
                {formatINR(cgRes.exempt)}
              </span>
            </div>
            <div className="flex justify-between py-3">
              <span className="text-theme-muted">Taxable Gain</span>
              <span className="rh-mono font-semibold">{formatINR(cgRes.taxable)}</span>
            </div>
            <div className="flex justify-between py-3">
              <span className="text-theme-muted">Tax + 4% Health &amp; Edu Cess</span>
              <span className="rh-mono font-semibold text-[#e04400] dark:text-[#FF5000]">
                {formatINR(cgRes.totalTax)}
              </span>
            </div>
            <div className="flex justify-between py-3 last:pb-0 font-semibold">
              <span>Post-Tax Net Gain</span>
              <span className="rh-mono text-[#009E04] dark:text-[#CCFF00]">
                {formatINR(cgRes.netProfit)}
              </span>
            </div>
          </div>
        </div>
      )}
    </CalculatorShell>
  );
}
