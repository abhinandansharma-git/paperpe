'use client';

import { useMemo, useState } from 'react';
import { BarChart3 } from 'lucide-react';
import CalculatorShell from '@/components/CalculatorShell';

export default function PivotsCalculatorPage() {
  const [high, setHigh] = useState(24480);
  const [low, setLow] = useState(24210);
  const [close, setClose] = useState(24350);
  const [method, setMethod] = useState<'classic' | 'camarilla' | 'fibonacci'>('classic');
  const [fibTrend, setFibTrend] = useState<'uptrend' | 'downtrend'>('uptrend');

  const levels = useMemo(() => {
    const H = high;
    const L = low;
    const C = close;
    const R = H - L;
    const P = (H + L + C) / 3;

    if (method === 'classic') {
      return {
        pivot: P,
        rows: [
          { label: 'R3 (Breakout)', val: H + 2 * (P - L), type: 'res' },
          { label: 'R2', val: P + R, type: 'res' },
          { label: 'R1', val: 2 * P - L, type: 'res' },
          { label: 'Pivot Point (PP)', val: P, type: 'pivot' },
          { label: 'S1', val: 2 * P - H, type: 'sup' },
          { label: 'S2', val: P - R, type: 'sup' },
          { label: 'S3 (Breakdown)', val: L - 2 * (H - P), type: 'sup' },
        ],
      };
    }

    if (method === 'camarilla') {
      return {
        pivot: P,
        rows: [
          { label: 'R4 (Breakout Long)', val: C + (R * 1.1) / 2, type: 'res' },
          { label: 'R3 (Reversal Short)', val: C + (R * 1.1) / 4, type: 'res' },
          { label: 'R2', val: C + (R * 1.1) / 6, type: 'res' },
          { label: 'R1', val: C + (R * 1.1) / 12, type: 'res' },
          { label: 'Close', val: C, type: 'pivot' },
          { label: 'S1', val: C - (R * 1.1) / 12, type: 'sup' },
          { label: 'S2', val: C - (R * 1.1) / 6, type: 'sup' },
          { label: 'S3 (Reversal Long)', val: C - (R * 1.1) / 4, type: 'sup' },
          { label: 'S4 (Breakdown Short)', val: C - (R * 1.1) / 2, type: 'sup' },
        ],
      };
    }

    const ratios = [0, 0.236, 0.382, 0.5, 0.618, 0.786, 1, 1.272, 1.618];
    return {
      pivot: P,
      rows: ratios.map((r) => {
        const val = fibTrend === 'uptrend' ? H - R * r : L + R * r;
        return {
          label: r > 1 ? `Extension ${(r * 100).toFixed(1)}%` : `Retrace ${(r * 100).toFixed(1)}%`,
          val,
          type: r === 0.5 || r === 0.618 ? 'pivot' : r > 1 ? 'res' : 'sup',
        };
      }),
    };
  }, [high, low, close, method, fibTrend]);

  return (
    <CalculatorShell
      title="Pivot Points & Fibonacci Levels Calculator"
      subtitle="Generate intraday Classic Floor Pivots, Camarilla levels, and Fibonacci retracement/extension targets."
      category="F&O & Risk"
      icon={BarChart3}
      related={[
        { label: 'India VIX Range', href: '/tools/vix-range' },
        { label: 'Legend Charts', href: '/charts' },
        { label: 'Position Sizing', href: '/tools/position-size' },
        { label: 'MCX Tick Value', href: '/tools/mcx-tick' },
      ]}
    >
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rh-surface-panel space-y-5 p-7 lg:col-span-5">
          <div>
            <label className="mb-2 block text-xs font-medium text-theme-muted">Formula Mode</label>
            <div className="flex rounded-full border border-theme-border bg-theme-soft p-1">
              {([
                { id: 'classic', label: 'Classic' },
                { id: 'camarilla', label: 'Camarilla' },
                { id: 'fibonacci', label: 'Fibonacci' },
              ] as const).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMethod(m.id)}
                  className={`flex-1 rounded-full py-2 text-xs font-semibold transition-all ${
                    method === m.id
                      ? 'bg-[#0d0f0d] text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black'
                      : 'text-theme-muted hover:text-theme-ink'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-theme-muted">Previous High</label>
            <input
              type="number"
              step={0.5}
              value={high}
              onChange={(e) => setHigh(Number(e.target.value) || 0)}
              className="rh-input rh-mono"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-theme-muted">Previous Low</label>
            <input
              type="number"
              step={0.5}
              value={low}
              onChange={(e) => setLow(Number(e.target.value) || 0)}
              className="rh-input rh-mono"
            />
          </div>
          {method !== 'fibonacci' ? (
            <div>
              <label className="mb-1.5 block text-xs font-medium text-theme-muted">Previous Close</label>
              <input
                type="number"
                step={0.5}
                value={close}
                onChange={(e) => setClose(Number(e.target.value) || 0)}
                className="rh-input rh-mono"
              />
            </div>
          ) : (
            <div className="flex gap-2">
              {(['uptrend', 'downtrend'] as const).map((dir) => (
                <button
                  key={dir}
                  type="button"
                  onClick={() => setFibTrend(dir)}
                  className={`flex-1 rounded-xl border py-2 text-xs font-semibold capitalize ${
                    fibTrend === dir
                      ? 'border-[#0d0f0d] bg-[#0d0f0d] text-[#CCFF00] dark:border-[#CCFF00] dark:bg-[#CCFF00] dark:text-black'
                      : 'border-theme-border bg-theme-soft text-theme-muted'
                  }`}
                >
                  {dir}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="rh-surface-panel overflow-hidden lg:col-span-7">
          <div className="flex items-center justify-between border-b border-theme-border px-6 py-4">
            <h2 className="text-sm font-semibold capitalize">{method} Levels</h2>
            <span className="rh-mono text-xs text-theme-muted">
              Range: {(high - low).toFixed(2)} pts
            </span>
          </div>
          <div className="divide-y divide-theme-border">
            {levels.rows.map((row) => (
              <div
                key={row.label}
                className={`flex items-center justify-between px-6 py-3.5 text-sm ${
                  row.type === 'pivot' ? 'bg-theme-soft font-semibold' : ''
                }`}
              >
                <span
                  className={
                    row.type === 'res'
                      ? 'text-[#e04400] dark:text-[#FF5000]'
                      : row.type === 'sup'
                      ? 'text-[#009E04] dark:text-[#00C805]'
                      : 'text-theme-ink'
                  }
                >
                  {row.label}
                </span>
                <span className="rh-mono font-semibold">{row.val.toFixed(2)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </CalculatorShell>
  );
}
