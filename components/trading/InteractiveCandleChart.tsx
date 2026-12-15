'use client';

import { useMemo, useState } from 'react';
import { Eye, Sparkles, TrendingDown, TrendingUp, Activity } from 'lucide-react';
import {
  computeIndicators,
  explainCandle,
  type CandleBar,
} from '@/lib/trading/replay-sessions';

interface InteractiveCandleChartProps {
  candles: CandleBar[];
  symbol: string;
  subtitle?: string;
  activeEntry?: number | null;
  activeStopLoss?: number | null;
  activeTarget?: number | null;
  onSelectCandlePrice?: (price: number, time: string) => void;
}

export default function InteractiveCandleChart({
  candles,
  symbol,
  subtitle,
  activeEntry,
  activeStopLoss,
  activeTarget,
  onSelectCandlePrice,
}: InteractiveCandleChartProps) {
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const safeCandles = useMemo(() => candles.slice(-60), [candles]);
  const indicators = useMemo(() => computeIndicators(safeCandles), [safeCandles]);

  const activeIdx =
    selectedIdx !== null && selectedIdx < safeCandles.length
      ? selectedIdx
      : safeCandles.length > 0
        ? safeCandles.length - 1
        : null;

  const inspectIdx = hoverIdx !== null && hoverIdx < safeCandles.length ? hoverIdx : activeIdx;
  const inspectBar = inspectIdx !== null ? safeCandles[inspectIdx] : null;
  const explanation = useMemo(
    () => (activeIdx !== null ? explainCandle(safeCandles, activeIdx) : null),
    [safeCandles, activeIdx]
  );

  const width = 760;
  const mainHeight = 250;
  const rsiTop = 266;
  const rsiHeight = 64;
  const padLeft = 10;
  const padRight = 66;
  const plotWidth = width - padLeft - padRight;

  const { minPrice, maxPrice, maxVol } = useMemo(() => {
    if (safeCandles.length === 0) return { minPrice: 0, maxPrice: 100, maxVol: 1 };
    let lo = Infinity;
    let hi = -Infinity;
    let mv = 1;
    for (const c of safeCandles) {
      if (c.low < lo) lo = c.low;
      if (c.high > hi) hi = c.high;
      if (c.volume > mv) mv = c.volume;
    }
    if (activeEntry && activeEntry > 0) {
      lo = Math.min(lo, activeEntry);
      hi = Math.max(hi, activeEntry);
    }
    if (activeStopLoss && activeStopLoss > 0) {
      lo = Math.min(lo, activeStopLoss);
      hi = Math.max(hi, activeStopLoss);
    }
    if (activeTarget && activeTarget > 0) {
      lo = Math.min(lo, activeTarget);
      hi = Math.max(hi, activeTarget);
    }
    const pad = Math.max(1, (hi - lo) * 0.08);
    return { minPrice: lo - pad, maxPrice: hi + pad, maxVol: mv };
  }, [safeCandles, activeEntry, activeStopLoss, activeTarget]);

  const stepX = safeCandles.length > 0 ? plotWidth / safeCandles.length : plotWidth;
  const candleBodyW = Math.max(3, Math.min(11, stepX * 0.62));
  const yForPrice = (p: number) =>
    16 + (1 - (p - minPrice) / Math.max(0.01, maxPrice - minPrice)) * (mainHeight - 28);
  const yForRsi = (r: number) => rsiTop + (1 - Math.max(0, Math.min(100, r)) / 100) * rsiHeight;

  const vwapPoints = safeCandles
    .map((_, i) => `${(padLeft + (i + 0.5) * stepX).toFixed(1)},${yForPrice(indicators.vwap[i]).toFixed(1)}`)
    .join(' ');

  const emaPoints = safeCandles
    .map((_, i) => `${(padLeft + (i + 0.5) * stepX).toFixed(1)},${yForPrice(indicators.ema20[i]).toFixed(1)}`)
    .join(' ');

  const rsiPoints = safeCandles
    .map((_, i) => `${(padLeft + (i + 0.5) * stepX).toFixed(1)},${yForRsi(indicators.rsi14[i]).toFixed(1)}`)
    .join(' ');

  const latestBar = safeCandles[safeCandles.length - 1];

  return (
    <div className="rh-surface-panel p-5">
      {/* Chart Header */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-theme-ink">
              {symbol} · 5m Structure Chart
            </h2>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#CCFF00]/15 px-2.5 py-0.5 text-[10px] font-semibold text-[#008f04] dark:text-[#CCFF00]">
              <Eye className="h-3 w-3" /> Click any candle for AI X-Ray
            </span>
          </div>
          {subtitle && <p className="mt-0.5 text-xs text-theme-muted">{subtitle}</p>}
        </div>

        <div className="flex flex-wrap items-center gap-3 text-[11px]">
          <span className="flex items-center gap-1 text-theme-muted">
            <span className="inline-block h-2 w-3 rounded-sm bg-[#CCFF00]" /> VWAP
          </span>
          <span className="flex items-center gap-1 text-theme-muted">
            <span className="inline-block h-2 w-3 rounded-sm bg-[#38BDF8]" /> EMA 20
          </span>
          {latestBar && (
            <span className="rh-mono font-semibold text-theme-ink">
              LTP ₹{latestBar.close.toLocaleString('en-IN')}
            </span>
          )}
        </div>
      </div>

      {/* OHLCV Live Bar Strip */}
      {inspectBar && inspectIdx !== null && (
        <div className="mb-2 flex flex-wrap items-center gap-x-4 gap-y-1 rounded-xl bg-theme-soft px-3 py-1.5 text-[11px]">
          <span className="rh-mono font-semibold text-theme-ink">{inspectBar.time}</span>
          <span className="rh-mono text-theme-muted">O ₹{inspectBar.open.toLocaleString('en-IN')}</span>
          <span className="rh-mono text-theme-muted">H ₹{inspectBar.high.toLocaleString('en-IN')}</span>
          <span className="rh-mono text-theme-muted">L ₹{inspectBar.low.toLocaleString('en-IN')}</span>
          <span className="rh-mono font-semibold text-theme-ink">C ₹{inspectBar.close.toLocaleString('en-IN')}</span>
          <span className="rh-mono text-[#008f04] dark:text-[#CCFF00]">
            VWAP ₹{(indicators.vwap[inspectIdx] || inspectBar.close).toLocaleString('en-IN')}
          </span>
          <span className="rh-mono text-[#38BDF8]">
            RSI {indicators.rsi14[inspectIdx] ?? 50}
          </span>
        </div>
      )}

      {/* SVG Candle + Volume + RSI Pane */}
      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} 342`}
          className="h-auto w-full min-w-[520px] select-none rounded-2xl border border-theme-border bg-[#070907]"
          onMouseLeave={() => setHoverIdx(null)}
        >
          {/* Horizontal Price Grid */}
          {[0.15, 0.4, 0.65, 0.9].map((ratio) => {
            const y = 16 + ratio * (mainHeight - 28);
            const priceLabel = maxPrice - ratio * (maxPrice - minPrice);
            return (
              <g key={ratio}>
                <line x1={padLeft} x2={width - padRight} y1={y} y2={y} stroke="#1b201b" strokeDasharray="3 4" />
                <text x={width - padRight + 6} y={y + 4} fill="#858f84" fontSize="10" fontFamily="monospace">
                  {priceLabel >= 1000 ? Math.round(priceLabel).toLocaleString('en-IN') : priceLabel.toFixed(1)}
                </text>
              </g>
            );
          })}

          {/* Open Trade Price Overlays (Entry, SL, Target) */}
          {activeEntry && activeEntry > 0 && (
            <g>
              <line
                x1={padLeft}
                x2={width - padRight}
                y1={yForPrice(activeEntry)}
                y2={yForPrice(activeEntry)}
                stroke="#CCFF00"
                strokeWidth="1.2"
                strokeDasharray="5 3"
              />
              <text x={width - padRight + 4} y={yForPrice(activeEntry) + 3} fill="#CCFF00" fontSize="9" fontFamily="monospace">
                ENTRY
              </text>
            </g>
          )}
          {activeStopLoss && activeStopLoss > 0 && (
            <g>
              <line
                x1={padLeft}
                x2={width - padRight}
                y1={yForPrice(activeStopLoss)}
                y2={yForPrice(activeStopLoss)}
                stroke="#FF5000"
                strokeWidth="1.2"
                strokeDasharray="4 3"
              />
              <text x={width - padRight + 4} y={yForPrice(activeStopLoss) + 3} fill="#FF5000" fontSize="9" fontFamily="monospace">
                SL
              </text>
            </g>
          )}
          {activeTarget && activeTarget > 0 && (
            <g>
              <line
                x1={padLeft}
                x2={width - padRight}
                y1={yForPrice(activeTarget)}
                y2={yForPrice(activeTarget)}
                stroke="#00C805"
                strokeWidth="1.2"
                strokeDasharray="4 3"
              />
              <text x={width - padRight + 4} y={yForPrice(activeTarget) + 3} fill="#00C805" fontSize="9" fontFamily="monospace">
                TGT
              </text>
            </g>
          )}

          {/* VWAP & EMA Curves */}
          {safeCandles.length > 1 && (
            <>
              <polyline fill="none" stroke="#38BDF8" strokeWidth="1.3" strokeOpacity="0.85" points={emaPoints} />
              <polyline fill="none" stroke="#CCFF00" strokeWidth="1.6" strokeOpacity="0.92" points={vwapPoints} />
            </>
          )}

          {/* Candles + Subtle Volume */}
          {safeCandles.map((bar, i) => {
            const cx = padLeft + (i + 0.5) * stepX;
            const isUp = bar.close >= bar.open;
            const color = isUp ? '#00C805' : '#FF5000';
            const yHigh = yForPrice(bar.high);
            const yLow = yForPrice(bar.low);
            const yOpen = yForPrice(bar.open);
            const yClose = yForPrice(bar.close);
            const topBody = Math.min(yOpen, yClose);
            const bodyH = Math.max(2, Math.abs(yClose - yOpen));
            const volH = Math.max(2, (bar.volume / maxVol) * 28);
            const isSelected = activeIdx === i;

            return (
              <g
                key={`${bar.time}-${i}`}
                className="cursor-pointer"
                onMouseEnter={() => setHoverIdx(i)}
                onClick={() => {
                  setSelectedIdx(i);
                  onSelectCandlePrice?.(bar.close, bar.time);
                }}
              >
                {/* Invisible wider hit column for smooth clicking */}
                <rect x={cx - stepX / 2} y={8} width={stepX} height={mainHeight + rsiHeight} fill="transparent" />

                {isSelected && (
                  <rect
                    x={cx - stepX / 2 + 1}
                    y={10}
                    width={Math.max(4, stepX - 2)}
                    height={mainHeight - 14}
                    fill="#CCFF00"
                    fillOpacity="0.1"
                    stroke="#CCFF00"
                    strokeOpacity="0.55"
                    rx="3"
                  />
                )}

                {/* Volume Bar */}
                <rect
                  x={cx - candleBodyW / 2}
                  y={mainHeight - volH}
                  width={candleBodyW}
                  height={volH}
                  fill={color}
                  fillOpacity="0.22"
                />

                {/* Wick + Body */}
                <line x1={cx} x2={cx} y1={yHigh} y2={yLow} stroke={color} strokeWidth="1.35" />
                <rect
                  x={cx - candleBodyW / 2}
                  y={topBody}
                  width={candleBodyW}
                  height={bodyH}
                  fill={color}
                  rx="1"
                />
              </g>
            );
          })}

          {/* RSI(14) Separator & Guides */}
          <line x1={padLeft} x2={width - padRight} y1={rsiTop - 6} y2={rsiTop - 6} stroke="#1f251f" />
          <line x1={padLeft} x2={width - padRight} y1={yForRsi(70)} y2={yForRsi(70)} stroke="#2d342d" strokeDasharray="2 3" />
          <line x1={padLeft} x2={width - padRight} y1={yForRsi(30)} y2={yForRsi(30)} stroke="#2d342d" strokeDasharray="2 3" />
          <text x={width - padRight + 6} y={yForRsi(70) + 3} fill="#6f796e" fontSize="9" fontFamily="monospace">
            RSI 70
          </text>
          <text x={width - padRight + 6} y={yForRsi(30) + 3} fill="#6f796e" fontSize="9" fontFamily="monospace">
            RSI 30
          </text>
          {safeCandles.length > 1 && (
            <polyline fill="none" stroke="#A78BFA" strokeWidth="1.4" points={rsiPoints} />
          )}
        </svg>
      </div>

      {/* Learn While Trading: AI Candle X-Ray Card */}
      {explanation && (
        <div className="mt-4 rounded-2xl border border-[#CCFF00]/30 bg-theme-soft p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#008f04] dark:text-[#CCFF00]" />
              <span className="text-xs font-bold uppercase tracking-wider text-theme-ink">
                Candle AI X-Ray · {explanation.time} ({explanation.patternName})
              </span>
            </div>
            <div className="flex items-center gap-2 text-[11px]">
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-semibold ${
                  explanation.bias === 'Bullish'
                    ? 'bg-[#00C805]/15 text-[#009E04] dark:text-[#00C805]'
                    : explanation.bias === 'Bearish'
                      ? 'bg-[#FF5000]/15 text-[#e04400] dark:text-[#FF5000]'
                      : 'bg-theme-card text-theme-muted'
                }`}
              >
                {explanation.bias === 'Bullish' ? (
                  <TrendingUp className="h-3 w-3" />
                ) : explanation.bias === 'Bearish' ? (
                  <TrendingDown className="h-3 w-3" />
                ) : (
                  <Activity className="h-3 w-3" />
                )}
                {explanation.bias}
              </span>
              <span className="rh-mono rounded-full bg-theme-card px-2.5 py-0.5 text-theme-muted">
                Vol {explanation.volumeRatio}x
              </span>
              <span className="rh-mono rounded-full bg-theme-card px-2.5 py-0.5 text-theme-muted">
                RSI {explanation.rsi14}
              </span>
            </div>
          </div>

          <div className="mt-3 grid gap-2.5 text-xs md:grid-cols-3">
            <div className="rounded-xl border border-theme-border bg-theme-card p-3">
              <p className="font-semibold text-theme-ink">Why Buyers/Sellers Won</p>
              <p className="mt-1 leading-relaxed text-theme-muted">{explanation.whySideWon}</p>
            </div>
            <div className="rounded-xl border border-theme-border bg-theme-card p-3">
              <p className="font-semibold text-theme-ink">Liquidity &amp; VWAP Context</p>
              <p className="mt-1 leading-relaxed text-theme-muted">{explanation.liquidityNote}</p>
            </div>
            <div className="rounded-xl border border-theme-border bg-theme-card p-3">
              <p className="font-semibold text-theme-ink">RSI &amp; Setup Lesson</p>
              <p className="mt-1 leading-relaxed text-theme-muted">{explanation.rsiNote}</p>
            </div>
          </div>

          <p className="mt-2.5 text-xs font-medium text-[#008f04] dark:text-[#CCFF00]">
            Mentor Takeaway: {explanation.coachAction}
          </p>
        </div>
      )}
    </div>
  );
}
