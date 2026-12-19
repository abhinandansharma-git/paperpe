'use client';

import { useEffect, useMemo, useState } from 'react';
import { RefreshCw, Target } from 'lucide-react';
import {
  INDEX_UNDERLYINGS,
  MCX_FO_UNDERLYINGS,
  STOCK_FO_UNDERLYINGS,
  formatOptionSymbol,
  isIndexUnderlying,
  isMcxUnderlying,
  isStockFoUnderlying,
  lotSizeForSymbol,
  parseContractSymbol,
  strikeStepForUnderlying,
  type ExpiryChoice,
} from '@/lib/trading/contracts';

interface StrikeRow {
  strike: number;
  callOI: number;
  putOI: number;
  callLTP: number;
  putLTP: number;
  callIV: number;
  putIV: number;
}

interface OptionChainPanelProps {
  symbol: string;
  spotPrice: number;
  selectedOptionSymbol: string;
  selectedPremium: number;
  selectedSide: 'BUY' | 'SELL';
  selectedQty: number;
  expiry: ExpiryChoice;
  expiries: ExpiryChoice[];
  onExpiryChange?: (expiry: ExpiryChoice) => void;
  onChainMarksUpdated?: (marks: Record<string, number>) => void;
  onSelectContract: (params: {
    symbol: string;
    premium: number;
    lotSize: number;
    indexSymbol: string;
  }) => void;
  onUnderlyingChange?: (symbol: string) => void;
}

function modelledPremium(symbol: string): boolean {
  return isStockFoUnderlying(symbol) || isMcxUnderlying(symbol);
}

function buildReferenceStrikes(spot: number, step: number, stock = false): StrikeRow[] {
  const atm = Math.round(spot / step) * step;
  const rows: StrikeRow[] = [];
  const callBase = stock ? 18000 : 800000;
  const putBase = stock ? 19500 : 850000;
  const callStep = stock ? 4200 : 420000;
  const putStep = stock ? 4100 : 410000;
  for (let i = -8; i <= 8; i++) {
    const strike = atm + i * step;
    const diff = spot - strike;
    const timeVal = Math.max(stock ? 4 : 18, step * 2.2 * Math.exp(-Math.abs(diff) / (step * 3.5)));
    const callLTP = Number(Math.max(stock ? 1.5 : 5, Math.max(0, diff) + timeVal).toFixed(1));
    const putLTP = Number(Math.max(stock ? 1.5 : 5, Math.max(0, -diff) + timeVal).toFixed(1));
    const callOI = Math.round(callBase + Math.max(0, i) * callStep);
    const putOI = Math.round(putBase + Math.max(0, -i) * putStep);
    rows.push({ strike, callOI, putOI, callLTP, putLTP, callIV: stock ? 22.4 : 13.8, putIV: stock ? 23.1 : 14.4 });
  }
  return rows;
}

export default function OptionChainPanel({
  symbol,
  spotPrice,
  selectedOptionSymbol,
  selectedPremium,
  selectedSide,
  selectedQty,
  expiry,
  expiries,
  onExpiryChange,
  onChainMarksUpdated,
  onSelectContract,
  onUnderlyingChange,
}: OptionChainPanelProps) {
  const [chainSymbol, setChainSymbol] = useState(symbol);
  const [rows, setRows] = useState<StrikeRow[]>([]);
  const [underlying, setUnderlying] = useState<number>(spotPrice);
  const [pcr, setPcr] = useState<number | null>(null);
  const [maxPain, setMaxPain] = useState<number | null>(null);
  const [sourceTag, setSourceTag] = useState<string>('Loading chain...');
  const [loading, setLoading] = useState(false);
  const [chainQuery, setChainQuery] = useState('');

  useEffect(() => {
    setChainSymbol(symbol);
  }, [symbol]);

  const emitMarks = (target: string, strikeRows: StrikeRow[]) => {
    if (!onChainMarksUpdated) return;
    const marks: Record<string, number> = {};
    for (const r of strikeRows) {
      marks[formatOptionSymbol(target, expiry.ymd, r.strike, 'CE')] = r.callLTP;
      marks[formatOptionSymbol(target, expiry.ymd, r.strike, 'PE')] = r.putLTP;
      marks[`${target} ${r.strike} CE`] = r.callLTP;
      marks[`${target} ${r.strike} PE`] = r.putLTP;
    }
    onChainMarksUpdated(marks);
  };

  const loadChain = async (target: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/nse?symbol=${target}&expiry=${encodeURIComponent(expiry.nseLabel)}`, {
        cache: 'no-store',
      });
      if (res.ok) {
        const data = await res.json();
        const u = Number(data.underlyingValue || spotPrice);
        const step = strikeStepForUnderlying(target, u);
        const atm = Math.round(u / step) * step;
        const filtered = (data.strikeData || [])
          .filter((r: any) => Math.abs(r.strike - atm) <= step * 8)
          .slice(0, 17);
        if (filtered.length >= 3) {
          setRows(filtered);
          setUnderlying(u);
          setPcr(data.pcr ?? null);
          setMaxPain(data.maxPainStrike ?? null);
          setSourceTag(
            data.fallback
              ? `${data.source || 'Modelled chain'} · ${data.nearestExpiry || expiry.nseLabel}`
              : `NSE ${data.nearestExpiry || expiry.nseLabel}`
          );
          emitMarks(target, filtered);
          return;
        }
      }
    } catch {
      // fall through cleanly to spot-anchored reference strikes
    } finally {
      setLoading(false);
    }

    const fallbackRows = buildReferenceStrikes(
      spotPrice,
      strikeStepForUnderlying(target, spotPrice),
      modelledPremium(target)
    );
    setRows(fallbackRows);
    setUnderlying(spotPrice);
    setPcr(null);
    setMaxPain(null);
    setSourceTag('Spot-Anchored Chain');
    emitMarks(target, fallbackRows);
  };

  useEffect(() => {
    loadChain(chainSymbol);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chainSymbol, expiry.ymd]);

  // Parse selected strike & type for payoff curve
  const parsedOption = useMemo(() => {
    const parsed = parseContractSymbol(selectedOptionSymbol);
    if (parsed.kind !== 'OPTION' || parsed.strike == null || !parsed.optionType) {
      return { strike: Math.round(underlying / 50) * 50, kind: 'CE' as const };
    }
    return { strike: parsed.strike, kind: parsed.optionType };
  }, [selectedOptionSymbol, underlying]);

  const payoffCurve = useMemo(() => {
    const K = parsedOption.strike;
    const prem = Math.max(1, selectedPremium);
    const step = strikeStepForUnderlying(chainSymbol, underlying);
    const minX = K - step * 5;
    const maxX = K + step * 5;
    const pts: { spot: number; pnl: number }[] = [];

    for (let i = 0; i <= 20; i++) {
      const s = minX + ((maxX - minX) * i) / 20;
      const intrinsic = parsedOption.kind === 'CE' ? Math.max(0, s - K) : Math.max(0, K - s);
      const perUnit = selectedSide === 'BUY' ? intrinsic - prem : prem - intrinsic;
      pts.push({ spot: Math.round(s), pnl: Math.round(perUnit * selectedQty) });
    }

    const breakeven =
      parsedOption.kind === 'CE' ? Math.round(K + prem) : Math.round(K - prem);
    return { pts, breakeven, minX, maxX };
  }, [parsedOption, selectedPremium, selectedSide, selectedQty, chainSymbol]);

  const minPnl = Math.min(...payoffCurve.pts.map((p) => p.pnl), -1000);
  const maxPnl = Math.max(...payoffCurve.pts.map((p) => p.pnl), 1000);
  const w = 360;
  const h = 92;
  const yZero = 10 + (1 - (0 - minPnl) / Math.max(1, maxPnl - minPnl)) * (h - 20);
  const svgPts = payoffCurve.pts
    .map((p, idx) => {
      const x = 10 + (idx / 20) * (w - 20);
      const y = 10 + (1 - (p.pnl - minPnl) / Math.max(1, maxPnl - minPnl)) * (h - 20);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  const query = chainQuery.trim().toUpperCase();
  const stockMatches = STOCK_FO_UNDERLYINGS.filter((sym) => !query || sym.includes(query)).slice(0, query ? 24 : 12);
  if (isStockFoUnderlying(chainSymbol) && !stockMatches.includes(chainSymbol as (typeof STOCK_FO_UNDERLYINGS)[number])) {
    stockMatches.unshift(chainSymbol as (typeof STOCK_FO_UNDERLYINGS)[number]);
  }

  const pickUnderlying = (sym: string) => {
    setChainSymbol(sym);
    onUnderlyingChange?.(sym);
  };

  return (
    <div className="mb-4 space-y-3 rounded-2xl border border-theme-border bg-theme-soft p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {INDEX_UNDERLYINGS.map((sym) => (
            <button
              key={sym}
              type="button"
              onClick={() => pickUnderlying(sym)}
              className={`rounded-full px-2.5 py-1 text-[10px] font-bold transition ${
                chainSymbol === sym
                  ? 'bg-[#CCFF00] text-black'
                  : 'bg-theme-card text-theme-muted hover:text-theme-ink'
              }`}
            >
              {sym}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => loadChain(chainSymbol)}
          className="inline-flex items-center gap-1 text-[10px] text-theme-muted hover:text-theme-ink"
        >
          <RefreshCw className={`h-3 w-3 ${loading ? 'animate-spin' : ''}`} />
          {sourceTag}
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {MCX_FO_UNDERLYINGS.map((sym) => (
          <button
            key={sym}
            type="button"
            onClick={() => pickUnderlying(sym)}
            className={`rounded-full px-2 py-0.5 text-[10px] font-bold transition ${
              chainSymbol === sym
                ? 'bg-[#0d0f0d] text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black'
                : 'bg-theme-card text-theme-muted hover:text-theme-ink'
            }`}
          >
            {sym}
          </button>
        ))}
      </div>

      <input
        value={chainQuery}
        onChange={(e) => setChainQuery(e.target.value)}
        placeholder={`Search ${STOCK_FO_UNDERLYINGS.length} NSE F&O stocks`}
        className="w-full rounded-xl border border-theme-border bg-theme-card px-3 py-2 text-xs text-theme-ink outline-none placeholder:text-theme-muted"
      />

      <div className="flex max-h-24 flex-wrap gap-1.5 overflow-y-auto">
        {stockMatches.map((sym) => (
          <button
            key={sym}
            type="button"
            onClick={() => pickUnderlying(sym)}
            className={`rounded-full px-2 py-0.5 text-[10px] font-bold transition ${
              chainSymbol === sym
                ? 'bg-[#0d0f0d] text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black'
                : 'bg-theme-card text-theme-muted hover:text-theme-ink'
            }`}
          >
            {sym}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-1.5">
        {expiries.map((item) => (
          <button
            key={item.ymd}
            type="button"
            onClick={() => onExpiryChange?.(item)}
            className={`rounded-full px-2.5 py-1 text-[10px] font-bold transition ${
              expiry.ymd === item.ymd
                ? 'bg-[#0d0f0d] text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black'
                : 'bg-theme-card text-theme-muted hover:text-theme-ink'
            }`}
          >
            {item.label} · {item.kind === 'MONTHLY' ? 'M' : 'W'} · {item.daysLeft}D
          </button>
        ))}
      </div>

      {(pcr !== null || maxPain !== null) && (
        <div className="flex gap-3 text-[11px] text-theme-muted">
          <span>Spot: <strong className="rh-mono text-theme-ink">₹{underlying.toLocaleString('en-IN')}</strong></span>
          {pcr !== null && <span>PCR: <strong className="rh-mono text-[#008f04] dark:text-[#CCFF00]">{pcr}</strong></span>}
          {maxPain !== null && <span>Max Pain: <strong className="rh-mono text-theme-ink">{maxPain}</strong></span>}
        </div>
      )}

      {/* Clickable Mini Option Chain */}
      <div className="max-h-64 overflow-y-auto rounded-xl border border-theme-border bg-theme-card">
        <table className="w-full text-center text-[11px]">
          <thead className="sticky top-0 bg-theme-card text-[10px] uppercase text-theme-muted">
            <tr className="border-b border-theme-border">
              <th className="py-1.5">CE OI</th>
              <th className="py-1.5 text-[#009E04]">Call LTP</th>
              <th className="py-1.5">Strike</th>
              <th className="py-1.5 text-[#FF5000]">Put LTP</th>
              <th className="py-1.5">PE OI</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-theme-border">
            {rows.map((r) => {
              const ceSymbol = formatOptionSymbol(chainSymbol, expiry.ymd, r.strike, 'CE');
              const peSymbol = formatOptionSymbol(chainSymbol, expiry.ymd, r.strike, 'PE');
              return (
                <tr key={r.strike} className="hover:bg-theme-soft/70">
                  <td className="rh-mono py-1.5 text-theme-muted">
                    {r.callOI >= 100000 ? `${(r.callOI / 100000).toFixed(1)}L` : r.callOI.toLocaleString('en-IN')}
                  </td>
                  <td className="py-1">
                    <button
                      type="button"
                      onClick={() =>
                        onSelectContract({
                          symbol: ceSymbol,
                          premium: r.callLTP || 50,
                          lotSize: lotSizeForSymbol(ceSymbol, isIndexUnderlying(chainSymbol) ? 65 : 1, expiry.ymd),
                          indexSymbol: chainSymbol,
                        })
                      }
                      className={`rh-mono rounded px-2 py-0.5 font-semibold transition ${
                        selectedOptionSymbol.toUpperCase() === ceSymbol
                          ? 'bg-[#00C805] text-black'
                          : 'bg-[#00C805]/15 text-[#009E04] hover:bg-[#00C805]/30 dark:text-[#00C805]'
                      }`}
                    >
                      ₹{r.callLTP}
                    </button>
                  </td>
                  <td className="rh-mono py-1.5 font-bold text-theme-ink">{r.strike}</td>
                  <td className="py-1">
                    <button
                      type="button"
                      onClick={() =>
                        onSelectContract({
                          symbol: peSymbol,
                          premium: r.putLTP || 50,
                          lotSize: lotSizeForSymbol(peSymbol, isIndexUnderlying(chainSymbol) ? 65 : 1, expiry.ymd),
                          indexSymbol: chainSymbol,
                        })
                      }
                      className={`rh-mono rounded px-2 py-0.5 font-semibold transition ${
                        selectedOptionSymbol.toUpperCase() === peSymbol
                          ? 'bg-[#FF5000] text-white'
                          : 'bg-[#FF5000]/15 text-[#e04400] hover:bg-[#FF5000]/30 dark:text-[#FF5000]'
                      }`}
                    >
                      ₹{r.putLTP}
                    </button>
                  </td>
                  <td className="rh-mono py-1.5 text-theme-muted">
                    {r.putOI >= 100000 ? `${(r.putOI / 100000).toFixed(1)}L` : r.putOI.toLocaleString('en-IN')}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Live Expiry Payoff Curve */}
      <div className="rounded-xl border border-theme-border bg-[#070907] p-2.5">
        <div className="mb-1 flex items-center justify-between text-[10px]">
          <span className="flex items-center gap-1 font-semibold text-[#CCFF00]">
            <Target className="h-3 w-3" /> Expiry Payoff ({selectedSide} {selectedOptionSymbol})
          </span>
          <span className="rh-mono text-neutral-300">Breakeven: {payoffCurve.breakeven.toLocaleString('en-IN')}</span>
        </div>
        <svg viewBox={`0 0 ${w} ${h}`} className="h-20 w-full">
          <line x1={10} x2={w - 10} y1={yZero} y2={yZero} stroke="#364035" strokeDasharray="3 3" />
          <polyline fill="none" stroke="#CCFF00" strokeWidth="2.2" points={svgPts} />
        </svg>
        <div className="mt-1 flex justify-between text-[10px]">
          <span className="rh-mono text-[#00C805]">
            Max Profit: {selectedSide === 'BUY' ? 'Unlimited*' : `₹${Math.round(selectedPremium * selectedQty).toLocaleString('en-IN')}`}
          </span>
          <span className="rh-mono text-[#FF5000]">
            Max Loss: {selectedSide === 'BUY' ? `₹${Math.round(selectedPremium * selectedQty).toLocaleString('en-IN')}` : 'Uncapped (Set SL!)'}
          </span>
        </div>
      </div>
    </div>
  );
}
