'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ChevronDown, ArrowUpRight, ArrowDownRight, Activity, RefreshCw, Check } from 'lucide-react';
import LightweightProChart from '@/components/trading/LightweightProChart';
import {
  TRADE_INSTRUMENTS,
  calculateRoundTripCharges,
  estimateMarginRequired,
  inferExchangeFromSymbol,
  simulateOrderExecution,
} from '@/lib/trading/instruments';
import { encodeTradeNotes, type PaperTradeLike } from '@/lib/trading/coach';
import { REPLAY_SESSIONS, type CandleBar } from '@/lib/trading/replay-sessions';

type ChartTimeframe = '5m' | '15m' | '1h' | '1d';

interface QuoteMeta {
  price: number;
  previousClose: number;
  pctChange: number;
  sourceLabel: string;
}

export default function ChartsPage() {
  const [selectedId, setSelectedId] = useState(TRADE_INSTRUMENTS[0].id);
  const [timeframe, setTimeframe] = useState<ChartTimeframe>('5m');
  const [candles, setCandles] = useState<CandleBar[]>(REPLAY_SESSIONS[0].candles);
  const [sourceLabel, setSourceLabel] = useState('Loading delayed reference structure...');
  const [quote, setQuote] = useState<QuoteMeta | null>(null);
  const [loading, setLoading] = useState(true);

  const [orderSide, setOrderSide] = useState<'BUY' | 'SELL'>('BUY');
  const [lots, setLots] = useState(1);
  const [stopLossInput, setStopLossInput] = useState('');
  const [targetInput, setTargetInput] = useState('');
  const [orderLogged, setOrderLogged] = useState(false);

  const inst = useMemo(
    () => TRADE_INSTRUMENTS.find((item) => item.id === selectedId) || TRADE_INSTRUMENTS[0],
    [selectedId]
  );

  const loadChartData = useCallback(
    async (instrumentId: string, tf: ChartTimeframe) => {
      setLoading(true);
      try {
        const [candlesRes, quotesRes] = await Promise.all([
          fetch(`/api/trade/quotes?candles=${encodeURIComponent(instrumentId)}&tf=${tf}`),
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
              sourceLabel: entry.sourceLabel || 'Yahoo Delayed (20s cache)',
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
    },
    [inst.fallbackPrice, inst.symbol]
  );

  useEffect(() => {
    loadChartData(selectedId, timeframe);
  }, [selectedId, timeframe, loadChartData]);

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

  const logPaperOrderLocally = () => {
    try {
      const existingRaw = localStorage.getItem('paperpe_demo_trades_v1');
      const existing: PaperTradeLike[] = existingRaw ? JSON.parse(existingRaw) : [];
      const newOrder: PaperTradeLike = {
        id: `demo_${Date.now()}`,
        symbol: inst.symbol,
        instrument_type: inst.instrumentType,
        direction: orderSide === 'BUY' ? 'LONG' : 'SHORT',
        quantity: execPreview.executedUnits,
        lot_size: inst.lotSize,
        entry_price: execPreview.fillPrice,
        stop_loss: stopLossInput ? Number(stopLossInput) : null,
        target: targetInput ? Number(targetInput) : null,
        status: 'OPEN',
        notes: encodeTradeNotes({
          note: `Chart Ticket (${timeframe})`,
          setup: 'Trend Continuation',
          mode: 'LIVE',
          chargesText: `Entry Slip ₹${execPreview.slippageCostInr.toFixed(0)}`,
        }),
        created_at: new Date().toISOString(),
      };
      localStorage.setItem('paperpe_demo_trades_v1', JSON.stringify([newOrder, ...existing]));
      setOrderLogged(true);
      setTimeout(() => setOrderLogged(false), 3000);
    } catch {
      // ignore quota/private storage errors
    }
  };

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

        {/* Real Multi-Timeframe Switcher */}
        <div className="flex items-center gap-1 rounded-full border border-theme-border bg-theme-soft p-1">
          {(['5m', '15m', '1h', '1d'] as ChartTimeframe[]).map((tf) => (
            <button
              key={tf}
              type="button"
              onClick={() => setTimeframe(tf)}
              className={`rh-mono rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                timeframe === tf
                  ? 'bg-[#0d0f0d] text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black'
                  : 'text-theme-muted hover:text-theme-ink'
              }`}
            >
              {tf.toUpperCase()}
            </button>
          ))}
        </div>

        <div className="ml-auto flex flex-wrap items-center gap-2">
          <span className="flex items-center gap-1.5 rounded-full border border-theme-border bg-theme-soft px-3 py-1.5 text-xs text-theme-muted">
            <Activity className="h-3.5 w-3.5 text-[#009E04] dark:text-[#CCFF00]" />
            {sourceLabel}
          </span>
          <button
            type="button"
            onClick={() => loadChartData(selectedId, timeframe)}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-full border border-theme-border bg-theme-soft px-3 py-1.5 text-xs font-medium text-theme-ink hover:border-theme-ink disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
          </button>
        </div>
      </div>

      <div className="flex flex-1 flex-col lg:flex-row">
        <div className="flex-1 p-4 md:p-6">
          <LightweightProChart
            candles={candles}
            symbol={`${inst.symbol} (${timeframe.toUpperCase()})`}
            subtitle={`${quote?.sourceLabel || sourceLabel} — delayed market data for educational simulation`}
            activeEntry={execPreview.fillPrice}
            activeStopLoss={stopLossInput ? Number(stopLossInput) : null}
            activeTarget={targetInput ? Number(targetInput) : null}
          />
        </div>

        <aside className="w-full border-t border-theme-border bg-theme-bg p-6 lg:w-80 lg:border-l lg:border-t-0">
          <p className="rh-kicker">Chart Order Ticket</p>
          <h3 className="mt-1 text-base font-semibold">{inst.symbol}</h3>
          <p className="mt-1 text-xs text-theme-muted">
            {inst.exchange} · {inst.instrumentType} · {inst.unitLabel}
          </p>

          <div className="mt-4 space-y-3.5">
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
              <label className="mb-1 block text-xs text-theme-muted">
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

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="mb-1 block text-[11px] text-theme-muted">Stop Loss (on chart)</label>
                <input
                  type="number"
                  step="0.5"
                  placeholder="Optional"
                  value={stopLossInput}
                  onChange={(e) => setStopLossInput(e.target.value)}
                  className="rh-input rh-mono text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] text-theme-muted">Target (on chart)</label>
                <input
                  type="number"
                  step="0.5"
                  placeholder="Optional"
                  value={targetInput}
                  onChange={(e) => setTargetInput(e.target.value)}
                  className="rh-input rh-mono text-xs"
                />
              </div>
            </div>

            <div className="space-y-1.5 rounded-2xl border border-theme-border bg-theme-soft p-4 text-xs">
              <div className="flex justify-between">
                <span className="text-theme-muted">Simulated Fill</span>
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

            <button
              type="button"
              onClick={logPaperOrderLocally}
              className="rh-pill-dark flex w-full items-center justify-center gap-2 py-3 text-xs"
            >
              {orderLogged ? (
                <>
                  <Check className="h-4 w-4 text-[#CCFF00]" /> Logged to Paper Desk
                </>
              ) : (
                `Simulate ${orderSide} ${inst.symbol}`
              )}
            </button>

            <Link
              href="/trade"
              className="rh-pill-outline-light flex w-full items-center justify-center gap-1.5 py-2.5 text-xs"
            >
              Full Option Chain &amp; AI Coach Desk <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>

            <p className="text-[11px] leading-5 text-theme-muted">
              Delayed Yahoo Finance public reference quotes (20s cache) for educational simulation — zero real-money execution.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
