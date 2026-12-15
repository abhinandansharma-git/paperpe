'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CandlestickSeries,
  ColorType,
  HistogramSeries,
  LineSeries,
  LineStyle,
  createChart,
  type IChartApi,
  type IPriceLine,
  type ISeriesApi,
  type UTCTimestamp,
} from 'lightweight-charts';
import { Eye, Minus, MousePointer, Trash2, TrendingUp } from 'lucide-react';
import { computeIndicators, explainCandle, type CandleBar } from '@/lib/trading/replay-sessions';

type DrawTool = 'INSPECT' | 'HLINE' | 'TRENDLINE';

interface DrawnHLine {
  id: string;
  price: number;
}

interface TrendPoint {
  time: UTCTimestamp;
  value: number;
}

interface DrawnTrendline {
  id: string;
  p1: TrendPoint;
  p2: TrendPoint;
}

interface LightweightProChartProps {
  candles: CandleBar[];
  symbol: string;
  subtitle?: string;
  activeEntry?: number | null;
  activeStopLoss?: number | null;
  activeTarget?: number | null;
}

/** Synthesize monotonic IST-offset UTC timestamps when bars only carry `HH:MM` labels. */
function buildChartSeriesData(candles: CandleBar[]) {
  const baseDay = Math.floor(Date.UTC(2026, 5, 18, 3, 45, 0) / 1000);
  const seen = new Set<number>();

  return candles.map((c, idx) => {
    let ts = c.ts && Number.isFinite(c.ts) ? Math.floor(c.ts) : baseDay + idx * 300;
    while (seen.has(ts)) {
      ts += 60;
    }
    seen.add(ts);
    return {
      bar: c,
      idx,
      time: ts as UTCTimestamp,
    };
  });
}

export default function LightweightProChart({
  candles,
  symbol,
  subtitle,
  activeEntry,
  activeStopLoss,
  activeTarget,
}: LightweightProChartProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const candleSeriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null);
  const priceLinesRef = useRef<IPriceLine[]>([]);
  const trendSeriesRef = useRef<ISeriesApi<'Line'>[]>([]);

  const [drawTool, setDrawTool] = useState<DrawTool>('INSPECT');
  const [hLines, setHLines] = useState<DrawnHLine[]>([]);
  const [trendlines, setTrendlines] = useState<DrawnTrendline[]>([]);
  const [pendingTrendStart, setPendingTrendStart] = useState<TrendPoint | null>(null);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);

  const seriesRows = useMemo(() => buildChartSeriesData(candles), [candles]);
  const indicators = useMemo(() => computeIndicators(candles), [candles]);

  const drawToolRef = useRef(drawTool);
  drawToolRef.current = drawTool;
  const pendingTrendRef = useRef(pendingTrendStart);
  pendingTrendRef.current = pendingTrendStart;
  const rowsRef = useRef(seriesRows);
  rowsRef.current = seriesRows;

  // Create & populate TradingView Lightweight Charts instance
  useEffect(() => {
    const el = containerRef.current;
    if (!el || seriesRows.length === 0) return;

    const isDark = document.documentElement.classList.contains('dark');
    const chart = createChart(el, {
      width: el.clientWidth,
      height: 410,
      layout: {
        background: { type: ColorType.Solid, color: isDark ? '#121512' : '#ffffff' },
        textColor: isDark ? '#a3a8a0' : '#4b5248',
        fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
      },
      grid: {
        vertLines: { color: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' },
        horzLines: { color: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' },
      },
      crosshair: { mode: 1 },
      rightPriceScale: { borderColor: isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.12)' },
      timeScale: {
        borderColor: isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.12)',
        timeVisible: true,
        secondsVisible: false,
      },
    });

    const candleSeries = chart.addSeries(CandlestickSeries, {
      upColor: '#00C805',
      downColor: '#FF5000',
      borderVisible: false,
      wickUpColor: '#00C805',
      wickDownColor: '#FF5000',
    });

    candleSeries.setData(
      seriesRows.map((r) => ({
        time: r.time,
        open: r.bar.open,
        high: r.bar.high,
        low: r.bar.low,
        close: r.bar.close,
      }))
    );

    const emaSeries = chart.addSeries(LineSeries, {
      color: '#38bdf8',
      lineWidth: 2,
      priceLineVisible: false,
      lastValueVisible: false,
    });
    emaSeries.setData(
      seriesRows.map((r, i) => ({
        time: r.time,
        value: indicators.ema20[i] ?? r.bar.close,
      }))
    );

    const volumeSeries = chart.addSeries(HistogramSeries, {
      priceFormat: { type: 'volume' },
      priceScaleId: '',
    });
    volumeSeries.priceScale().applyOptions({
      scaleMargins: { top: 0.82, bottom: 0 },
    });
    volumeSeries.setData(
      seriesRows.map((r) => ({
        time: r.time,
        value: r.bar.volume,
        color: r.bar.close >= r.bar.open ? 'rgba(0,200,5,0.28)' : 'rgba(255,80,0,0.28)',
      }))
    );

    chart.timeScale().fitContent();

    chart.subscribeClick((param) => {
      if (!param.time) return;
      const clickTs = Number(param.time);
      const matched = rowsRef.current.find((r) => Number(r.time) === clickTs);
      if (!matched) return;

      setSelectedIdx(matched.idx);

      const priceAtPoint =
        param.point && candleSeries.coordinateToPrice(param.point.y) !== null
          ? Number(candleSeries.coordinateToPrice(param.point.y)!.toFixed(2))
          : matched.bar.close;

      if (drawToolRef.current === 'HLINE') {
        setHLines((prev) => [...prev, { id: `hl_${Date.now()}`, price: priceAtPoint }]);
      } else if (drawToolRef.current === 'TRENDLINE') {
        const pt: TrendPoint = { time: matched.time, value: priceAtPoint };
        const start = pendingTrendRef.current;
        if (!start) {
          setPendingTrendStart(pt);
        } else {
          const ordered = Number(start.time) <= Number(pt.time) ? [start, pt] : [pt, start];
          if (Number(ordered[0].time) !== Number(ordered[1].time)) {
            setTrendlines((prev) => [
              ...prev,
              { id: `tl_${Date.now()}`, p1: ordered[0], p2: ordered[1] },
            ]);
          }
          setPendingTrendStart(null);
        }
      }
    });

    chartRef.current = chart;
    candleSeriesRef.current = candleSeries;
    priceLinesRef.current = [];
    trendSeriesRef.current = [];

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.contentRect.width > 0) {
          chart.applyOptions({ width: entry.contentRect.width });
        }
      }
    });
    resizeObserver.observe(el);

    return () => {
      resizeObserver.disconnect();
      chart.remove();
      chartRef.current = null;
      candleSeriesRef.current = null;
      priceLinesRef.current = [];
      trendSeriesRef.current = [];
    };
  }, [seriesRows, indicators]);

  // Sync user Horizontal S/R drawings + Order SL/Target price lines
  useEffect(() => {
    const cs = candleSeriesRef.current;
    if (!cs) return;
    for (const pl of priceLinesRef.current) {
      try {
        cs.removePriceLine(pl);
      } catch {
        // ignore disposed chart
      }
    }
    priceLinesRef.current = [];

    const attach = (price: number, color: string, title: string, dashed = true) => {
      const pl = cs.createPriceLine({
        price,
        color,
        lineWidth: 2,
        lineStyle: dashed ? LineStyle.Dashed : LineStyle.Solid,
        axisLabelVisible: true,
        title,
      });
      priceLinesRef.current.push(pl);
    };

    for (const hl of hLines) {
      attach(hl.price, '#eab308', 'S/R', true);
    }
    if (activeEntry) attach(activeEntry, '#38bdf8', 'Entry', false);
    if (activeStopLoss) attach(activeStopLoss, '#FF5000', 'SL', true);
    if (activeTarget) attach(activeTarget, '#00C805', 'Target', true);
  }, [hLines, activeEntry, activeStopLoss, activeTarget, seriesRows]);

  // Sync user 2-point Trendlines
  useEffect(() => {
    const chart = chartRef.current;
    if (!chart) return;
    for (const ts of trendSeriesRef.current) {
      try {
        chart.removeSeries(ts);
      } catch {
        // ignore
      }
    }
    trendSeriesRef.current = [];

    for (const tl of trendlines) {
      const line = chart.addSeries(LineSeries, {
        color: '#a855f7',
        lineWidth: 2,
        priceLineVisible: false,
        lastValueVisible: false,
      });
      line.setData([tl.p1, tl.p2]);
      trendSeriesRef.current.push(line);
    }
  }, [trendlines, seriesRows]);

  const activeIdx =
    selectedIdx !== null && selectedIdx < candles.length
      ? selectedIdx
      : candles.length > 0
        ? candles.length - 1
        : null;
  const explanation = useMemo(() => {
    if (activeIdx === null) return null;
    return explainCandle(candles, activeIdx);
  }, [candles, activeIdx]);

  return (
    <div className="rh-surface-panel p-5">
      {/* Toolbar */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-semibold">{symbol}</h2>
            <span className="rounded-full bg-[#0d0f0d] px-2.5 py-0.5 text-[10px] font-semibold text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black">
              TradingView Lightweight Charts
            </span>
          </div>
          {subtitle && <p className="text-xs text-theme-muted">{subtitle}</p>}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <button
            type="button"
            onClick={() => {
              setDrawTool('INSPECT');
              setPendingTrendStart(null);
            }}
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 font-medium transition ${
              drawTool === 'INSPECT'
                ? 'bg-[#0d0f0d] text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black'
                : 'border border-theme-border bg-theme-soft text-theme-muted hover:text-theme-ink'
            }`}
          >
            <MousePointer className="h-3.5 w-3.5" /> Inspect &amp; X-Ray
          </button>
          <button
            type="button"
            onClick={() => {
              setDrawTool('HLINE');
              setPendingTrendStart(null);
            }}
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 font-medium transition ${
              drawTool === 'HLINE'
                ? 'bg-amber-500 text-black'
                : 'border border-theme-border bg-theme-soft text-theme-muted hover:text-theme-ink'
            }`}
          >
            <Minus className="h-3.5 w-3.5" /> Horizontal S/R
          </button>
          <button
            type="button"
            onClick={() => {
              setDrawTool('TRENDLINE');
              setPendingTrendStart(null);
            }}
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 font-medium transition ${
              drawTool === 'TRENDLINE'
                ? 'bg-purple-500 text-white'
                : 'border border-theme-border bg-theme-soft text-theme-muted hover:text-theme-ink'
            }`}
          >
            <TrendingUp className="h-3.5 w-3.5" /> Trendline {pendingTrendStart ? '(Pick 2nd pt)' : ''}
          </button>
          {(hLines.length > 0 || trendlines.length > 0) && (
            <button
              type="button"
              onClick={() => {
                setHLines([]);
                setTrendlines([]);
                setPendingTrendStart(null);
              }}
              className="inline-flex items-center gap-1 rounded-full border border-[#FF5000]/40 bg-[#FF5000]/10 px-3 py-1.5 font-medium text-[#e04400] dark:text-[#FF5000]"
            >
              <Trash2 className="h-3.5 w-3.5" /> Clear ({hLines.length + trendlines.length})
            </button>
          )}
        </div>
      </div>

      {/* TradingView Lightweight Charts Canvas */}
      <div
        ref={containerRef}
        className="w-full overflow-hidden rounded-2xl border border-theme-border"
        style={{ minHeight: 410 }}
      />

      {/* Legend */}
      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-theme-muted">
        <div className="flex flex-wrap items-center gap-3">
          <span className="flex items-center gap-1">
            <span className="inline-block h-0.5 w-3 bg-[#38bdf8]" /> EMA 20
          </span>
          <span className="flex items-center gap-1">
            <span className="inline-block h-0.5 w-3 bg-amber-500" /> S/R ({hLines.length})
          </span>
          <span className="flex items-center gap-1">
            <span className="inline-block h-0.5 w-3 bg-purple-500" /> Trendlines ({trendlines.length})
          </span>
        </div>
        <span>
          {drawTool === 'HLINE'
            ? 'Click any price level on the chart to drop a Horizontal S/R line.'
            : drawTool === 'TRENDLINE'
              ? pendingTrendStart
                ? 'Click a second candle to connect your Trendline.'
                : 'Click two candles on the chart to plot a Trendline.'
              : 'Scroll/pinch to zoom · Drag to pan · Click any candle for AI X-Ray.'}
        </span>
      </div>

      {/* Learn While Trading: Click-Candle X-Ray */}
      {explanation && (
        <div className="mt-4 rounded-2xl border border-[#CCFF00]/30 bg-theme-soft p-4">
          <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-[#008f04] dark:text-[#CCFF00]">
              <Eye className="h-3.5 w-3.5" /> Candle X-Ray ({explanation.time}) — {explanation.patternName} ({explanation.bias})
            </span>
            <span className="rh-mono text-[11px] text-theme-muted">
              RSI {explanation.rsi14} · VWAP ₹{explanation.vwap.toLocaleString('en-IN')} · Vol {explanation.volumeRatio}x
            </span>
          </div>
          <div className="grid gap-1.5 text-xs leading-5 text-theme-muted md:grid-cols-2">
            <p>• <strong className="text-theme-ink">Order Flow:</strong> {explanation.whySideWon}</p>
            <p>• <strong className="text-theme-ink">Liquidity:</strong> {explanation.liquidityNote}</p>
            <p>• <strong className="text-theme-ink">RSI Context:</strong> {explanation.rsiNote}</p>
            <p>• <strong className="text-theme-ink">Coach Plan:</strong> {explanation.coachAction}</p>
          </div>
        </div>
      )}
    </div>
  );
}
