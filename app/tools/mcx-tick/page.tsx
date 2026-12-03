'use client';

import { useMemo, useState } from 'react';
import { Coins } from 'lucide-react';
import CalculatorShell, { formatINR } from '@/components/CalculatorShell';

const MCX_CONTRACTS = [
  { symbol: 'GOLD', name: 'Gold Standard (1 kg)', perPointInr: 100, tick: 1, defaultEntry: 78500, defaultMove: 250 },
  { symbol: 'GOLDM', name: 'Gold Mini (100 g)', perPointInr: 10, tick: 1, defaultEntry: 78500, defaultMove: 250 },
  { symbol: 'SILVER', name: 'Silver Standard (30 kg)', perPointInr: 30, tick: 1, defaultEntry: 89200, defaultMove: 500 },
  { symbol: 'SILVERM', name: 'Silver Mini (5 kg)', perPointInr: 5, tick: 1, defaultEntry: 89200, defaultMove: 500 },
  { symbol: 'CRUDEOIL', name: 'Crude Oil (100 bbl)', perPointInr: 100, tick: 1, defaultEntry: 6890, defaultMove: 80 },
  { symbol: 'CRUDEOILM', name: 'Crude Oil Mini (10 bbl)', perPointInr: 10, tick: 1, defaultEntry: 6890, defaultMove: 80 },
  { symbol: 'NATGAS', name: 'Natural Gas (1250 mmBtu)', perPointInr: 1250, tick: 0.1, defaultEntry: 245, defaultMove: 8 },
  { symbol: 'NATGASMINI', name: 'Natural Gas Mini (250 mmBtu)', perPointInr: 250, tick: 0.1, defaultEntry: 245, defaultMove: 8 },
];

export default function McxTickCalculatorPage() {
  const [symbol, setSymbol] = useState('GOLDM');
  const [lots, setLots] = useState(2);
  const [pointsMove, setPointsMove] = useState(250);
  const [stopLossPoints, setStopLossPoints] = useState(120);

  const contract = MCX_CONTRACTS.find((c) => c.symbol === symbol) || MCX_CONTRACTS[0];

  const calc = useMemo(() => {
    const l = Math.max(1, lots);
    const valuePerPoint = contract.perPointInr * l;
    const valuePerTick = valuePerPoint * contract.tick;
    const targetProfit = valuePerPoint * Math.max(0, pointsMove);
    const maxLoss = valuePerPoint * Math.max(0, stopLossPoints);
    const rr = maxLoss > 0 ? targetProfit / maxLoss : 0;
    return { valuePerPoint, valuePerTick, targetProfit, maxLoss, rr };
  }, [contract, lots, pointsMove, stopLossPoints]);

  return (
    <CalculatorShell
      title="MCX Commodity Tick & P&L Calculator"
      subtitle="Calculate exact rupee-per-point value, tick P&L, target reward, and stop-loss risk for Gold, Silver, Crude Oil, and Natural Gas."
      category="MCX Commodities"
      icon={Coins}
      related={[
        { label: 'SPAN Margin (MCX)', href: '/tools/margin' },
        { label: 'Position Sizing', href: '/tools/position-size' },
        { label: 'Brokerage & STT', href: '/tools/brokerage' },
        { label: 'Paper Trading', href: '/trade' },
      ]}
    >
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rh-surface-panel space-y-5 p-7 lg:col-span-5">
          <div>
            <label className="mb-2 block text-xs font-medium text-theme-muted">Select MCX Contract</label>
            <select
              value={symbol}
              onChange={(e) => {
                const next = MCX_CONTRACTS.find((c) => c.symbol === e.target.value);
                setSymbol(e.target.value);
                if (next) setPointsMove(next.defaultMove);
              }}
              className="rh-input"
            >
              {MCX_CONTRACTS.map((c) => (
                <option key={c.symbol} value={c.symbol}>
                  {c.symbol} — {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-theme-muted">Lots</label>
              <input
                type="number"
                min={1}
                max={100}
                value={lots}
                onChange={(e) => setLots(Math.max(1, Number(e.target.value) || 1))}
                className="rh-input rh-mono"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-theme-muted">Target (pts)</label>
              <input
                type="number"
                min={0}
                step={5}
                value={pointsMove}
                onChange={(e) => setPointsMove(Number(e.target.value) || 0)}
                className="rh-input rh-mono"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-theme-muted">Stop Loss (pts)</label>
              <input
                type="number"
                min={0}
                step={5}
                value={stopLossPoints}
                onChange={(e) => setStopLossPoints(Number(e.target.value) || 0)}
                className="rh-input rh-mono"
              />
            </div>
          </div>

          <div className="rounded-2xl border border-theme-border bg-theme-soft p-4 text-xs leading-5 text-theme-muted">
            <strong className="text-theme-ink">{contract.symbol}</strong> minimum tick is{' '}
            <strong className="rh-mono text-theme-ink">{contract.tick}</strong>. Each 1-point move equals{' '}
            <strong className="rh-mono text-theme-ink">{formatINR(contract.perPointInr)}</strong> per lot.
          </div>
        </div>

        <div className="space-y-6 lg:col-span-7">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rh-surface-panel p-6">
              <p className="text-xs text-theme-muted">Rupees per 1 Point ({lots} lot)</p>
              <p className="rh-mono mt-2 text-2xl font-bold text-theme-ink">
                {formatINR(calc.valuePerPoint)}
              </p>
              <p className="rh-mono mt-1 text-xs text-theme-muted">
                {formatINR(calc.valuePerTick)} / tick ({contract.tick})
              </p>
            </div>
            <div className="rh-surface-panel p-6">
              <p className="text-xs text-theme-muted">Target Profit</p>
              <p className="rh-mono mt-2 text-2xl font-bold text-[#009E04] dark:text-[#CCFF00]">
                +{formatINR(calc.targetProfit)}
              </p>
            </div>
            <div className="rh-surface-panel p-6">
              <p className="text-xs text-theme-muted">Stop-Loss Risk</p>
              <p className="rh-mono mt-2 text-2xl font-bold text-[#e04400] dark:text-[#FF5000]">
                -{formatINR(calc.maxLoss)}
              </p>
            </div>
          </div>

          <div className="rh-surface-panel p-6 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-theme-muted">Trade Risk : Reward Ratio</span>
              <span className="rh-mono text-lg font-bold text-theme-ink">1 : {calc.rr.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </CalculatorShell>
  );
}
