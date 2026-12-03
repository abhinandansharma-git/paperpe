'use client';

import { useMemo, useState } from 'react';
import { Layers, Plus, Trash2 } from 'lucide-react';
import CalculatorShell, { formatINR } from '@/components/CalculatorShell';

type Tranche = { id: number; qty: number; price: number };

export default function AveragingCalculatorPage() {
  const [tranches, setTranches] = useState<Tranche[]>([
    { id: 1, qty: 100, price: 250 },
    { id: 2, qty: 150, price: 210 },
  ]);
  const [targetPrice, setTargetPrice] = useState(245);

  const summary = useMemo(() => {
    let totalQty = 0;
    let totalCost = 0;
    for (const t of tranches) {
      const q = Math.max(0, Number(t.qty) || 0);
      const p = Math.max(0, Number(t.price) || 0);
      totalQty += q;
      totalCost += q * p;
    }
    const avgPrice = totalQty > 0 ? totalCost / totalQty : 0;
    const projectedPnl = (targetPrice - avgPrice) * totalQty;
    const projectedPct = avgPrice > 0 ? ((targetPrice - avgPrice) / avgPrice) * 100 : 0;
    return { totalQty, totalCost, avgPrice, projectedPnl, projectedPct };
  }, [tranches, targetPrice]);

  return (
    <CalculatorShell
      title="Stock & Option Averaging Calculator"
      subtitle="Calculate exact weighted average entry price, capital deployed, and breakeven across multiple buy or pyramiding tranches."
      category="F&O & Risk"
      icon={Layers}
      related={[
        { label: 'Position Sizing', href: '/tools/position-size' },
        { label: 'MTF Interest', href: '/tools/mtf' },
        { label: 'Brokerage & STT', href: '/tools/brokerage' },
        { label: 'Drawdown Recovery', href: '/tools/drawdown-risk' },
      ]}
    >
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rh-surface-panel space-y-5 p-7 lg:col-span-7">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-theme-muted">
              Entry Tranches (Qty &amp; Fill Price)
            </p>
            <button
              type="button"
              onClick={() =>
                setTranches((prev) => [...prev, { id: Date.now(), qty: 100, price: 200 }])
              }
              className="inline-flex items-center gap-1 rounded-full border border-theme-border bg-theme-soft px-3 py-1.5 text-xs font-semibold hover:border-theme-ink"
            >
              <Plus className="h-3.5 w-3.5" /> Add Tranche
            </button>
          </div>

          <div className="space-y-3">
            {tranches.map((t, idx) => (
              <div key={t.id} className="grid grid-cols-[auto_1fr_1fr_auto] items-center gap-3">
                <span className="rh-mono w-8 text-xs font-semibold text-theme-muted">#{idx + 1}</span>
                <input
                  type="number"
                  min={0}
                  value={t.qty}
                  placeholder="Quantity"
                  onChange={(e) =>
                    setTranches((prev) =>
                      prev.map((row) =>
                        row.id === t.id ? { ...row, qty: Number(e.target.value) || 0 } : row
                      )
                    )
                  }
                  className="rh-input rh-mono"
                />
                <input
                  type="number"
                  min={0}
                  step={0.05}
                  value={t.price}
                  placeholder="Price (₹)"
                  onChange={(e) =>
                    setTranches((prev) =>
                      prev.map((row) =>
                        row.id === t.id ? { ...row, price: Number(e.target.value) || 0 } : row
                      )
                    )
                  }
                  className="rh-input rh-mono"
                />
                <button
                  type="button"
                  disabled={tranches.length <= 1}
                  onClick={() => setTranches((prev) => prev.filter((row) => row.id !== t.id))}
                  className="rounded-xl p-2 text-theme-muted hover:text-[#FF5000] disabled:opacity-30"
                  aria-label="Remove tranche"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>

          <div className="border-t border-theme-border pt-4">
            <label className="mb-1.5 block text-xs font-medium text-theme-muted">
              Target Exit Price (₹)
            </label>
            <input
              type="number"
              min={0}
              step={0.5}
              value={targetPrice}
              onChange={(e) => setTargetPrice(Number(e.target.value) || 0)}
              className="rh-input rh-mono max-w-xs"
            />
          </div>
        </div>

        <div className="space-y-4 lg:col-span-5">
          <div className="rh-surface-panel p-7">
            <p className="text-xs text-theme-muted">New Weighted Average Price</p>
            <p className="rh-mono mt-2 text-4xl font-bold text-[#009E04] dark:text-[#CCFF00]">
              {formatINR(summary.avgPrice, 2)}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="rh-surface-panel p-6">
              <p className="text-xs text-theme-muted">Total Quantity</p>
              <p className="rh-mono mt-2 text-2xl font-bold">{summary.totalQty.toLocaleString('en-IN')}</p>
            </div>
            <div className="rh-surface-panel p-6">
              <p className="text-xs text-theme-muted">Total Capital</p>
              <p className="rh-mono mt-2 text-2xl font-bold">{formatINR(summary.totalCost)}</p>
            </div>
          </div>
          <div className="rh-surface-panel p-6">
            <p className="text-xs text-theme-muted">P&amp;L at Target ({formatINR(targetPrice, 2)})</p>
            <p
              className={`rh-mono mt-2 text-2xl font-bold ${
                summary.projectedPnl >= 0
                  ? 'text-[#009E04] dark:text-[#00C805]'
                  : 'text-[#e04400] dark:text-[#FF5000]'
              }`}
            >
              {formatINR(summary.projectedPnl)} ({summary.projectedPct.toFixed(2)}%)
            </p>
          </div>
        </div>
      </div>
    </CalculatorShell>
  );
}
