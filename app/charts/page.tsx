'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ChevronDown, ArrowUpRight, ArrowDownRight, Activity, RefreshCw } from 'lucide-react';
import InteractiveCandleChart from '@/components/trading/InteractiveCandleChart';
import {
  TRADE_INSTRUMENTS,
  calculateRoundTripCharges,
  estimateMarginRequired,
  inferExchangeFromSymbol,
  simulateOrderExecution,
} from '@/lib/trading/instruments';
import { REPLAY_SESSIONS, type CandleBar } from '@/lib/trading/replay-sessions';

interface QuoteMeta {
  price: number;
  previousClose: number;
  pctChange: number;
  sourceLabel: string;
}

export default function ChartsPage() {
  const [selectedId, setSelectedId] = useState(TRADE_INSTRUMENTS[0].id);
  const [candles, setCandles] = useState<CandleBar[]>(REPLAY_SESSIONS[0].candles);
  const [sourceLabel, setSourceLabel] = useState('Loading reference structure...');
  const [quote, setQuote] = useState<QuoteMeta | null>(null);
  const [loading, setLoading] = useState(true);

  const [orderSide, setOrderSide] = useState<'BUY' | 'SELL'>('BUY');
  const [lots, setLots] = useState(1);

  const inst = useMemo(
    () => TRADE_INSTRUMENTS.find((item) => item.id === selectedId) || TRADE_INSTRUMENTS[0],
    [selectedId]
  );

  const loadChartData = async (instrumentId: string) => {
    setLoading(true);
    try {
      const [candlesRes, quotesRes] = await Promise.all([
        fetch(`/api/trade/quotes?candles=${encodeURIComponent(instrumentId)}`),
        fetch('/api/trade/quotes'),
      ]);

      if (candlesRes.ok) {
        const cData = await candlesRes.json();
        if (Array.isArray(cData.candles) && cData.candles.length > 0) {
          setCandles(cData.candles);
        }
        if (cData.sourceLabel) {
          setSourceLabel(cData.sourceLabel);
        }
      }

      if (quotesRes.ok) {
        const qData = await quotesRes.json();
        const entry = qData?.quotes?.[instrumentId];
        if (entry) {
          setQuote({
            price: Number(entry.price || inst.fallbackPrice),
            previousClose: Number(entry.previousClose || inst.fallbackPrice),
            pctChange: Number(entry.pctChange || 0),
            sourceLabel: entry.sourceLabel || 'Yahoo Reference Feed',
          });
        }
      }
    } catch {
      const fallback = REPLAY_SESSIONS.find((s) => s.symbol === inst.symbol) || REPLAY_SESSIONS[0];
      setCandles(fallback.candles);
      setSourceLabel('Reference Session Structure');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadChartData(selectedId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId]);

  const currentPrice =
    quote?.price ?? candles[candles.length - 1]?.close ?? inst.fallbackPrice;
  const pctChange = quote?.pctChange ?? 0;
  const totalUnits = Math.max(1, lots) * inst.lotSize;

  const execPreview = useMemo(
    () =>
      simulateOrderExecution({
        signalPrice: currentPrice,
        side: orderSide,
        instrumentType: inst.instrumentType,
        symbol: inst.symbol,
        requestedUnits: totalUnits,
        lotSize: inst.lotSize,
        realisticMode: true,
      }),
    [currentPrice, orderSide, inst.instrumentType, inst.symbol, totalUnits, inst.lotSize]
  );

  const marginPreview = useMemo(
    () =>
      estimateMarginRequired({
        instrumentType: inst.instrumentType,
        symbol: inst.symbol,
        price: execPreview.fillPrice,
        totalUnits: execPreview.executedUnits,
        direction: orderSide === 'BUY' ? 'LONG' : 'SHORT',
        lotSize: inst.lotSize,
        spotPrice: currentPrice,
      }),
    [inst.instrumentType, inst.symbol, execPreview, orderSide, inst.lotSize, currentPrice]
  );

  const chargesPreview = useMemo(
    () =>
      calculateRoundTripCharges({
        notionalEntry: execPreview.fillPrice * execPreview.executedUnits,
        notionalExit: execPreview.fillPrice * execPreview.executedUnits,
        exchange: inferExchangeFromSymbol(inst.symbol),
        instrumentType: inst.instrumentType,
      }),
    [execPreview, inst.symbol, inst.instrumentType]
  );

  return (
    <div className="flex min-h-[calc(100vh-4.5rem)] flex-col bg-theme-soft text-theme-ink">
      <div className="flex flex-wrap items-center gap-4 border-b border-theme-border bg-theme-bg px-5 py-3">
        <div className="relative flex items-center gap-2">
          <select
            value={selectedId}
            onChange={(e) => setSelectedId(e.target.value)}
            className="appearance-none rounded-full border border-theme-border bg-theme-soft py-1.5 pl-4 pr-8 text-sm font-semibold text-theme-ink focus:border-theme-ink focus:outline-none"
          >
            {TRADE_INSTRUMENTS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.symbol} · {s.unitLabel}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none -ml-7 h-4 w-4 text-theme-muted" />
        </div>

        <div className="flex items-center gap-3">
          <span className="rh-mono text-xl font-semibold">
            ₹{currentPrice.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
          <span
            className={`rh-mono flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
              pctChange >= 0
                ? 'bg-[#00C805]/15 text-[#009E04] dark:text-[#00C805]'
                : 'bg-[#FF5000]/15 text-[#e04400] dark:text-[#FF5000]'
            }`}
          >
            {pctChange >= 0 ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
            {pctChange >= 0 ? '+' : ''}
            {pctChange.toFixed(2)}%
          </span>
        </div>

        <div className="ml-auto flex flex-wrap items-center gap-2">
          <span className="flex items-center gap-1.5 rounded-full border border-theme-border bg-theme-soft px-3 py-1.5 text-xs text-theme-muted">
            <Activity className="h-3.5 w-3.5 text-[#009E04] dark:text-[#CCFF00]" />
            {sourceLabel} · 5m + VWAP + EMA20 + RSI(14)
          </span>
          <button
            type="button"
            onClick={() => loadChartData(selectedId)}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-full border border-theme-border bg-theme-soft px-3 py-1.5 text-xs font-medium text-theme-ink hover:border-theme-ink disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
          </button>
        </div>
      </div>

      <div className="flex flex-1 flex-col lg:flex-row">
        <div className="flex-1 p-4 md:p-6">
          <InteractiveCandleChart
            candles={candles}
            symbol={inst.symbol}
            subtitle={`${quote?.sourceLabel || sourceLabel} — click any bar for AI Candle X-Ray`}
          />
        </div>

        <aside className="w-full border-t border-theme-border bg-theme-bg p-6 lg:w-80 lg:border-l lg:border-t-0">
          <p className="rh-kicker">Cost &amp; Slippage Estimator</p>
          <h3 className="mt-1 text-base font-semibold">{inst.symbol}</h3>
          <p className="mt-1 text-xs text-theme-muted">
            {inst.exchange} · {inst.instrumentType} · {inst.unitLabel}
          </p>

          <div className="mt-4 space-y-4">
            <div className="grid grid-cols-2 gap-1.5 rounded-full bg-theme-soft p-1">
              {(['BUY', 'SELL'] as const).map((side) => (
                <button
                  key={side}
                  type="button"
                  onClick={() => setOrderSide(side)}
                  className={`rounded-full py-2 text-xs font-semibold transition-all ${
                    orderSide === side
                      ? side === 'BUY'
                        ? 'bg-[#00C805] text-black'
                        : 'bg-[#FF5000] text-white'
                      : 'text-theme-muted hover:text-theme-ink'
                  }`}
                >
                  {side}
                </button>
              ))}
            </div>

            <div>
              <label className="mb-1.5 block text-xs text-theme-muted">
                {inst.instrumentType === 'EQUITY' ? 'Shares' : `Lots (×${inst.lotSize} qty = ${totalUnits})`}
              </label>
              <input
                type="number"
                min={1}
                max={100}
                value={lots}
                onChange={(e) => setLots(Math.max(1, Number(e.target.value) || 1))}
                className="rh-input rh-mono"
              />
            </div>

            <div className="space-y-1.5 rounded-2xl border border-theme-border bg-theme-soft p-4 text-xs">
              <div className="flex justify-between">
                <span className="text-theme-muted">Simulated Fill Price</span>
                <span className="rh-mono font-semibold">₹{execPreview.fillPrice.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-theme-muted">Bid-Ask Slippage</span>
                <span className="rh-mono text-[#e04400] dark:text-[#FF5000]">
                  -₹{execPreview.slippageCostInr.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-theme-muted">Est. Margin Required</span>
                <span className="rh-mono font-semibold text-[#008f04] dark:text-[#CCFF00]">
                  ₹{Math.round(marginPreview).toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-theme-muted">Brokerage + STT/GST (RT)</span>
                <span className="rh-mono">₹{chargesPreview.total.toFixed(2)}</span>
              </div>
            </div>

            <Link href="/trade" className="rh-pill-dark flex w-full items-center justify-center gap-2 py-3 text-xs">
              Place Order on Live &amp; Replay Desk <ArrowUpRight className="h-4 w-4" />
            </Link>

            <p className="text-[11px] leading-5 text-theme-muted">
              Educational reference chart backed by delayed public feeds &amp; historical sessions — zero real-money execution.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
