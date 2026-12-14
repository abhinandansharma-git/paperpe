'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import type { User as FirebaseUser } from 'firebase/auth';
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  BookOpen,
  Check,
  Cloud,
  Laptop,
  Play,
  Pause,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  Target,
  Trash2,
} from 'lucide-react';
import { subscribeAuthState, syncFirebaseSession } from '@/lib/firebase/client';
import {
  DEFAULT_VIRTUAL_CAPITAL,
  TRADE_INSTRUMENTS,
  calculateRoundTripCharges,
  estimateMarginRequired,
  inferExchangeFromSymbol,
  type InstrumentType,
} from '@/lib/trading/instruments';

interface LiveQuote {
  symbol: string;
  price: number;
  previousClose: number;
  change: number;
  pctChange: number;
  live: boolean;
  sourceLabel: string;
}

interface PaperTradeRecord {
  id: string;
  symbol: string;
  instrument_type: InstrumentType;
  direction: 'LONG' | 'SHORT';
  quantity: number;
  lot_size: number;
  entry_price: number;
  exit_price?: number | null;
  stop_loss?: number | null;
  target?: number | null;
  status: 'OPEN' | 'CLOSED' | 'CANCELLED';
  pnl?: number | null;
  notes?: string | null;
  created_at: string;
  closed_at?: string | null;
}

interface TradeAccount {
  virtual_balance: number;
  total_pnl: number;
  total_trades: number;
  winning_trades: number;
}

const LOCAL_STORAGE_KEY = 'paperpe_demo_trades_v1';

const formatInr = (value: number, showSign = false): string => {
  const rounded = Math.round(value);
  const absFormatted = Math.abs(rounded).toLocaleString('en-IN');
  if (rounded < 0) return `-₹${absFormatted}`;
  if (showSign && rounded > 0) return `+₹${absFormatted}`;
  return `₹${absFormatted}`;
};

export default function TradePage() {
  const [fbUser, setFbUser] = useState<FirebaseUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [idToken, setIdToken] = useState<string | null>(null);

  const [quotes, setQuotes] = useState<Record<string, LiveQuote>>({});
  const [quotesUpdatedAt, setQuotesUpdatedAt] = useState<string>('');
  const [quotesLoading, setQuotesLoading] = useState(true);
  const [replayMode, setReplayMode] = useState(false);

  const [trades, setTrades] = useState<PaperTradeRecord[]>([]);
  const [account, setAccount] = useState<TradeAccount>({
    virtual_balance: DEFAULT_VIRTUAL_CAPITAL,
    total_pnl: 0,
    total_trades: 0,
    winning_trades: 0,
  });

  // Order ticket state
  const [orderMode, setOrderMode] = useState<'WATCHLIST' | 'OPTION_CUSTOM'>('WATCHLIST');
  const [selectedId, setSelectedId] = useState<string>(TRADE_INSTRUMENTS[0].id);
  const [optionSymbol, setOptionSymbol] = useState('NIFTY 24400 CE');
  const [optionLotSize, setOptionLotSize] = useState(65);
  const [optionPremium, setOptionPremium] = useState('145');

  const [side, setSide] = useState<'BUY' | 'SELL'>('BUY');
  const [lotsOrShares, setLotsOrShares] = useState(1);
  const [stopLossInput, setStopLossInput] = useState('');
  const [targetInput, setTargetInput] = useState('');
  const [noteInput, setNoteInput] = useState('');

  const [activeLedgerTab, setActiveLedgerTab] = useState<'OPEN' | 'CLOSED'>('OPEN');
  const [submitting, setSubmitting] = useState(false);
  const [closingId, setClosingId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const closingInFlightRef = useRef<Set<string>>(new Set());

  const loadLocalDemoTrades = useCallback(() => {
    try {
      const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (!raw) {
        setTrades([]);
        setAccount({
          virtual_balance: DEFAULT_VIRTUAL_CAPITAL,
          total_pnl: 0,
          total_trades: 0,
          winning_trades: 0,
        });
        return;
      }
      const parsed: PaperTradeRecord[] = JSON.parse(raw);
      const safe = Array.isArray(parsed) ? parsed : [];
      const closed = safe.filter((t) => t.status === 'CLOSED');
      const totalPnl = closed.reduce((s, t) => s + Number(t.pnl || 0), 0);
      setTrades(safe);
      setAccount({
        virtual_balance: DEFAULT_VIRTUAL_CAPITAL + totalPnl,
        total_pnl: totalPnl,
        total_trades: closed.length,
        winning_trades: closed.filter((t) => Number(t.pnl || 0) > 0).length,
      });
    } catch {
      setTrades([]);
    }
  }, []);

  const persistLocalDemoTrades = useCallback((nextTrades: PaperTradeRecord[]) => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(nextTrades));
    } catch {
      // ignore storage quota failures
    }
    const closed = nextTrades.filter((t) => t.status === 'CLOSED');
    const totalPnl = closed.reduce((s, t) => s + Number(t.pnl || 0), 0);
    setTrades(nextTrades);
    setAccount({
      virtual_balance: DEFAULT_VIRTUAL_CAPITAL + totalPnl,
      total_pnl: totalPnl,
      total_trades: closed.length,
      winning_trades: closed.filter((t) => Number(t.pnl || 0) > 0).length,
    });
  }, []);

  const fetchAccountTrades = useCallback(async (token: string) => {
    try {
      const res = await fetch('/api/trade', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) return;
      const data = await res.json();
      if (data.account) setAccount(data.account);
      if (Array.isArray(data.trades)) setTrades(data.trades);
    } catch {
      // non-blocking
    }
  }, []);

  useEffect(() => {
    const unsub = subscribeAuthState(async (user) => {
      setFbUser(user);
      setAuthReady(true);
      if (user) {
        try {
          const token = await syncFirebaseSession(user);
          setIdToken(token);
          await fetchAccountTrades(token);
        } catch {
          const fallbackToken = await user.getIdToken();
          setIdToken(fallbackToken);
          await fetchAccountTrades(fallbackToken);
        }
      } else {
        setIdToken(null);
        loadLocalDemoTrades();
      }
    });
    return () => unsub();
  }, [fetchAccountTrades, loadLocalDemoTrades]);

  const fetchLiveQuotes = useCallback(async () => {
    setQuotesLoading(true);
    try {
      const res = await fetch('/api/trade/quotes', { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      if (data?.quotes) {
        setQuotes(data.quotes);
        setQuotesUpdatedAt(data.updatedAt || new Date().toISOString());
      }
    } catch {
      // keep existing quotes on transient network issues
    } finally {
      setQuotesLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLiveQuotes();
    const poll = setInterval(fetchLiveQuotes, 25_000);
    return () => clearInterval(poll);
  }, [fetchLiveQuotes]);

  // Practice Replay Tick simulator (for after-hours / weekend drills)
  useEffect(() => {
    if (!replayMode) return;
    const timer = setInterval(() => {
      setQuotes((prev) => {
        const next: Record<string, LiveQuote> = {};
        for (const inst of TRADE_INSTRUMENTS) {
          const current = prev[inst.id];
          const basePrice = current?.price || inst.fallbackPrice;
          const prevClose = current?.previousClose || inst.fallbackPrice;
          const stepPct = (Math.random() - 0.495) * 0.0022;
          const rawNext = Math.max(1, basePrice * (1 + stepPct));
          const updatedPrice = Number(rawNext.toFixed(inst.tickSize >= 1 ? 0 : 2));
          const chg = Number((updatedPrice - prevClose).toFixed(2));
          const pct = prevClose > 0 ? Number(((chg / prevClose) * 100).toFixed(2)) : 0;
          next[inst.id] = {
            symbol: inst.symbol,
            price: updatedPrice,
            previousClose: prevClose,
            change: chg,
            pctChange: pct,
            live: current?.live ?? false,
            sourceLabel: 'Replay Tick Drill',
          };
        }
        return next;
      });
    }, 2500);
    return () => clearInterval(timer);
  }, [replayMode]);

  const selectedInstrument = useMemo(
    () => TRADE_INSTRUMENTS.find((i) => i.id === selectedId) || TRADE_INSTRUMENTS[0],
    [selectedId]
  );

  const symbolQuoteMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const inst of TRADE_INSTRUMENTS) {
      map.set(inst.symbol, quotes[inst.id]?.price ?? inst.fallbackPrice);
    }
    return map;
  }, [quotes]);

  const activePrice = useMemo(() => {
    if (orderMode === 'OPTION_CUSTOM') {
      const parsed = Number(optionPremium);
      return Number.isFinite(parsed) && parsed > 0 ? parsed : 100;
    }
    return quotes[selectedInstrument.id]?.price ?? selectedInstrument.fallbackPrice;
  }, [orderMode, optionPremium, quotes, selectedInstrument]);

  const activeSymbol = orderMode === 'OPTION_CUSTOM' ? optionSymbol.trim().toUpperCase() || 'NIFTY CE' : selectedInstrument.symbol;
  const activeLotSize = orderMode === 'OPTION_CUSTOM' ? Math.max(1, optionLotSize) : selectedInstrument.lotSize;
  const activeInstrumentType: InstrumentType =
    orderMode === 'OPTION_CUSTOM' ? 'OPTIONS' : selectedInstrument.instrumentType;
  const totalQuantity = Math.max(1, lotsOrShares) * activeLotSize;
  const notionalValue = activePrice * totalQuantity;

  const estMargin = useMemo(
    () =>
      estimateMarginRequired({
        instrumentType: activeInstrumentType,
        symbol: activeSymbol,
        price: activePrice,
        totalUnits: totalQuantity,
      }),
    [activeInstrumentType, activeSymbol, activePrice, totalQuantity]
  );

  const estCharges = useMemo(
    () =>
      calculateRoundTripCharges({
        notionalEntry: notionalValue,
        notionalExit: notionalValue,
        exchange: orderMode === 'OPTION_CUSTOM' ? 'NSE' : selectedInstrument.exchange,
        instrumentType: activeInstrumentType,
      }),
    [notionalValue, orderMode, selectedInstrument.exchange, activeInstrumentType]
  );

  const riskReward = useMemo(() => {
    const sl = Number(stopLossInput);
    const tgt = Number(targetInput);
    if (!sl || !tgt || !activePrice) return null;
    const risk = side === 'BUY' ? activePrice - sl : sl - activePrice;
    const reward = side === 'BUY' ? tgt - activePrice : activePrice - tgt;
    if (risk <= 0 || reward <= 0) return null;
    return Number((reward / risk).toFixed(2));
  }, [stopLossInput, targetInput, activePrice, side]);

  const openTrades = useMemo(() => trades.filter((t) => t.status === 'OPEN'), [trades]);
  const closedTrades = useMemo(() => trades.filter((t) => t.status === 'CLOSED'), [trades]);

  const getMarkPrice = useCallback(
    (trade: PaperTradeRecord) => {
      const matched = symbolQuoteMap.get(trade.symbol);
      return matched ?? Number(trade.entry_price);
    },
    [symbolQuoteMap]
  );

  const usedMargin = useMemo(
    () =>
      openTrades.reduce(
        (sum, t) =>
          sum +
          estimateMarginRequired({
            instrumentType: t.instrument_type,
            symbol: t.symbol,
            price: Number(t.entry_price),
            totalUnits: Number(t.quantity),
          }),
        0
      ),
    [openTrades]
  );

  const unrealizedMtm = useMemo(
    () =>
      openTrades.reduce((sum, t) => {
        const mark = getMarkPrice(t);
        const diff = t.direction === 'LONG' ? mark - Number(t.entry_price) : Number(t.entry_price) - mark;
        return sum + diff * Number(t.quantity);
      }, 0),
    [openTrades, getMarkPrice]
  );

  const availableMargin = Math.max(0, Number(account.virtual_balance) - usedMargin);
  const winRate =
    account.total_trades > 0 ? Math.round((account.winning_trades / account.total_trades) * 100) : 0;

  const handleCloseTrade = useCallback(
    async (trade: PaperTradeRecord, exitPrice: number, closeReason = 'MANUAL') => {
      if (closingInFlightRef.current.has(trade.id)) return;
      closingInFlightRef.current.add(trade.id);
      setClosingId(trade.id);

      try {
        if (idToken && fbUser) {
          const freshToken = await fbUser.getIdToken();
          const res = await fetch('/api/trade', {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${freshToken}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              action: 'CLOSE',
              tradeId: trade.id,
              exit_price: exitPrice,
              closeReason,
            }),
          });
          const data = await res.json();
          if (!res.ok) {
            setNotice({ type: 'err', text: data.error || 'Could not square off position.' });
            return;
          }
          if (data.account) setAccount(data.account);
          if (Array.isArray(data.trades)) setTrades(data.trades);
          const pnl = Number(data.trade?.pnl || 0);
          setNotice({
            type: 'ok',
            text: `Squared off ${trade.symbol} (${closeReason}) · Net P&L ${formatInr(pnl, true)}`,
          });
        } else {
          const entry = Number(trade.entry_price);
          const qty = Number(trade.quantity);
          const diff = trade.direction === 'LONG' ? exitPrice - entry : entry - exitPrice;
          const gross = diff * qty;
          const charges = calculateRoundTripCharges({
            notionalEntry: entry * qty,
            notionalExit: exitPrice * qty,
            exchange: inferExchangeFromSymbol(trade.symbol),
            instrumentType: trade.instrument_type,
          });
          const netPnl = Number((gross - charges.total).toFixed(2));
          const updated = trades.map((t) =>
            t.id === trade.id
              ? {
                  ...t,
                  status: 'CLOSED' as const,
                  exit_price: exitPrice,
                  pnl: netPnl,
                  closed_at: new Date().toISOString(),
                  notes: `${t.notes ? `${t.notes} · ` : ''}Closed (${closeReason}) · Charges ₹${charges.total.toFixed(0)}`,
                }
              : t
          );
          persistLocalDemoTrades(updated);
          setNotice({
            type: 'ok',
            text: `Squared off ${trade.symbol} (${closeReason}) · Net P&L ${formatInr(netPnl, true)}`,
          });
        }
      } finally {
        closingInFlightRef.current.delete(trade.id);
        setClosingId(null);
      }
    },
    [fbUser, idToken, persistLocalDemoTrades, trades]
  );

  // Auto-check Stop Loss & Target hits when live/replay marks move
  useEffect(() => {
    for (const trade of openTrades) {
      const mark = symbolQuoteMap.get(trade.symbol);
      if (!mark) continue;
      const sl = trade.stop_loss ? Number(trade.stop_loss) : null;
      const tgt = trade.target ? Number(trade.target) : null;
      if (trade.direction === 'LONG') {
        if (sl && mark <= sl) {
          handleCloseTrade(trade, sl, 'STOP_LOSS');
          break;
        }
        if (tgt && mark >= tgt) {
          handleCloseTrade(trade, tgt, 'TARGET');
          break;
        }
      } else {
        if (sl && mark >= sl) {
          handleCloseTrade(trade, sl, 'STOP_LOSS');
          break;
        }
        if (tgt && mark <= tgt) {
          handleCloseTrade(trade, tgt, 'TARGET');
          break;
        }
      }
    }
  }, [openTrades, symbolQuoteMap, handleCloseTrade]);

  const handlePlaceOrder = async () => {
    setNotice(null);
    if (!activeSymbol || activePrice <= 0) {
      setNotice({ type: 'err', text: 'Enter a valid contract symbol and positive price.' });
      return;
    }
    if (estMargin > availableMargin) {
      setNotice({
        type: 'err',
        text: `Insufficient free virtual margin (${formatInr(availableMargin)} available vs ${formatInr(estMargin)} needed).`,
      });
      return;
    }

    const direction = side === 'BUY' ? 'LONG' : 'SHORT';
    const slNum = stopLossInput ? Number(stopLossInput) : null;
    const tgtNum = targetInput ? Number(targetInput) : null;

    setSubmitting(true);
    try {
      if (idToken && fbUser) {
        const freshToken = await fbUser.getIdToken();
        const res = await fetch('/api/trade', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${freshToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            action: 'OPEN',
            symbol: activeSymbol,
            instrument_type: activeInstrumentType,
            direction,
            quantity: totalQuantity,
            lot_size: activeLotSize,
            entry_price: activePrice,
            stop_loss: slNum,
            target: tgtNum,
            notes: noteInput.trim() || null,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          setNotice({ type: 'err', text: data.error || 'Failed to place virtual order.' });
          return;
        }
        if (data.account) setAccount(data.account);
        if (Array.isArray(data.trades)) setTrades(data.trades);
      } else {
        const newTrade: PaperTradeRecord = {
          id: `demo_${Date.now()}`,
          symbol: activeSymbol,
          instrument_type: activeInstrumentType,
          direction,
          quantity: totalQuantity,
          lot_size: activeLotSize,
          entry_price: Number(activePrice.toFixed(2)),
          stop_loss: slNum,
          target: tgtNum,
          status: 'OPEN',
          notes: noteInput.trim() || null,
          created_at: new Date().toISOString(),
        };
        persistLocalDemoTrades([newTrade, ...trades]);
      }

      setStopLossInput('');
      setTargetInput('');
      setNoteInput('');
      setActiveLedgerTab('OPEN');
      setNotice({
        type: 'ok',
        text: `${direction} ${totalQuantity} qty ${activeSymbol} filled @ ₹${activePrice.toLocaleString('en-IN')}`,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetAccount = async () => {
    if (!window.confirm('Reset your virtual account back to ₹10,00,000 and clear recorded trades?')) {
      return;
    }
    if (idToken && fbUser) {
      const freshToken = await fbUser.getIdToken();
      const res = await fetch('/api/trade', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${freshToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ action: 'RESET' }),
      });
      const data = await res.json();
      if (res.ok) {
        if (data.account) setAccount(data.account);
        if (Array.isArray(data.trades)) setTrades(data.trades);
        setNotice({ type: 'ok', text: 'Virtual trading desk reset cleanly to ₹10,00,000.' });
      }
    } else {
      persistLocalDemoTrades([]);
      setNotice({ type: 'ok', text: 'Browser demo desk reset cleanly to ₹10,00,000.' });
    }
  };

  return (
    <div className="min-h-screen bg-theme-soft text-theme-ink">
      {/* Header & Account Status */}
      <section className="border-b border-theme-border bg-theme-bg px-6 py-10">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="rh-kicker">₹10,00,000 Virtual Practice Desk</p>
              <h1 className="rh-serif mt-2 text-4xl font-normal md:text-5xl">
                Trade NSE F&amp;O &amp; MCX with Zero Risk.
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-theme-muted">
                Live NIFTY, BANKNIFTY, GOLDM &amp; CRUDEOILM reference quotes, updated 2026 lot sizes, realistic ₹20 + STT charges, and Stop-Loss/Target enforcement.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {authReady && (fbUser ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#00C805]/40 bg-[#00C805]/10 px-3.5 py-1.5 text-xs font-medium text-[#008f04] dark:text-[#CCFF00]">
                  <Cloud className="h-3.5 w-3.5" /> Synced: {fbUser.email}
                </span>
              ) : (
                <Link
                  href="/login"
                  className="inline-flex items-center gap-1.5 rounded-full border border-theme-border bg-theme-card px-3.5 py-1.5 text-xs font-medium text-theme-ink hover:border-[#CCFF00]"
                >
                  <Laptop className="h-3.5 w-3.5" /> Local Demo · Sign in to cloud-sync
                </Link>
              ))}

              <button
                type="button"
                onClick={() => setReplayMode((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  replayMode
                    ? 'bg-[#CCFF00] text-black'
                    : 'border border-theme-border bg-theme-card text-theme-muted hover:text-theme-ink'
                }`}
              >
                {replayMode ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                {replayMode ? 'Replay Ticks On' : 'Practice Replay Ticks'}
              </button>

              <button
                type="button"
                onClick={handleResetAccount}
                className="inline-flex items-center gap-1.5 rounded-full border border-theme-border bg-theme-card px-3.5 py-1.5 text-xs font-medium text-theme-muted hover:text-[#e04400]"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reset ₹10L
              </button>
            </div>
          </div>

          {/* Account KPI Strip */}
          <div className="mt-7 grid grid-cols-2 gap-3 md:grid-cols-5">
            <div className="rh-surface-panel p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-theme-muted">Net Capital</p>
              <p className="rh-mono mt-1.5 text-xl font-semibold">{formatInr(Number(account.virtual_balance))}</p>
            </div>
            <div className="rh-surface-panel p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-theme-muted">Free Margin</p>
              <p className="rh-mono mt-1.5 text-xl font-semibold text-[#009E04] dark:text-[#CCFF00]">
                {formatInr(availableMargin)}
              </p>
            </div>
            <div className="rh-surface-panel p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-theme-muted">Unrealized MTM</p>
              <p
                className={`rh-mono mt-1.5 text-xl font-semibold ${
                  unrealizedMtm >= 0 ? 'text-[#009E04] dark:text-[#00C805]' : 'text-[#e04400] dark:text-[#FF5000]'
                }`}
              >
                {formatInr(unrealizedMtm, true)}
              </p>
            </div>
            <div className="rh-surface-panel p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-theme-muted">Realized Net P&amp;L</p>
              <p
                className={`rh-mono mt-1.5 text-xl font-semibold ${
                  Number(account.total_pnl) >= 0
                    ? 'text-[#009E04] dark:text-[#00C805]'
                    : 'text-[#e04400] dark:text-[#FF5000]'
                }`}
              >
                {formatInr(Number(account.total_pnl), true)}
              </p>
            </div>
            <div className="rh-surface-panel col-span-2 p-4 md:col-span-1">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-theme-muted">Closed · Win Rate</p>
              <p className="rh-mono mt-1.5 text-xl font-semibold">
                {account.total_trades} · {winRate}%
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Main Trading Desk */}
      <section className="mx-auto max-w-7xl px-6 py-8">
        {notice && (
          <div
            className={`mb-6 flex items-center justify-between rounded-2xl border px-4 py-3 text-sm ${
              notice.type === 'ok'
                ? 'border-[#00C805]/40 bg-[#00C805]/10 text-[#008f04] dark:text-[#CCFF00]'
                : 'border-[#FF5000]/40 bg-[#FF5000]/10 text-[#e04400] dark:text-[#FF5000]'
            }`}
          >
            <span className="flex items-center gap-2 font-medium">
              <Check className="h-4 w-4 shrink-0" /> {notice.text}
            </span>
            <button
              type="button"
              onClick={() => setNotice(null)}
              className="text-xs opacity-70 hover:opacity-100"
            >
              Dismiss
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left 7 cols: Live Watchlist + Positions/History */}
          <div className="space-y-6 lg:col-span-7">
            {/* Market Watchlist */}
            <div className="rh-surface-panel p-5">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-semibold uppercase tracking-wider text-theme-ink">
                    Indian Market Watchlist
                  </h2>
                  <p className="text-xs text-theme-muted">
                    Click any contract to load its quote &amp; lot size in the order ticket
                    {quotesUpdatedAt ? ` · Updated ${new Date(quotesUpdatedAt).toLocaleTimeString('en-IN')}` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={fetchLiveQuotes}
                  className="inline-flex items-center gap-1 rounded-full border border-theme-border px-3 py-1.5 text-xs font-medium text-theme-muted hover:text-theme-ink"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${quotesLoading ? 'animate-spin' : ''}`} /> Refresh
                </button>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {TRADE_INSTRUMENTS.map((inst) => {
                  const q = quotes[inst.id];
                  const price = q?.price ?? inst.fallbackPrice;
                  const pct = q?.pctChange ?? 0;
                  const isActive = orderMode === 'WATCHLIST' && selectedId === inst.id;
                  return (
                    <button
                      key={inst.id}
                      type="button"
                      onClick={() => {
                        setOrderMode('WATCHLIST');
                        setSelectedId(inst.id);
                      }}
                      className={`flex items-center justify-between rounded-xl border px-3.5 py-3 text-left transition ${
                        isActive
                          ? 'border-[#0d0f0d] bg-[#0d0f0d] text-white dark:border-[#CCFF00] dark:bg-[#CCFF00]/10'
                          : 'border-theme-border bg-theme-soft hover:border-theme-ink/30'
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold">{inst.symbol}</span>
                          <span className="rounded bg-black/20 px-1.5 py-0.5 text-[10px] font-medium uppercase opacity-75">
                            {inst.exchange}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[11px] opacity-70">
                          {inst.shortName} · Lot {inst.lotSize}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="rh-mono text-sm font-semibold">
                          ₹{price.toLocaleString('en-IN')}
                        </p>
                        <p
                          className={`rh-mono flex items-center justify-end gap-0.5 text-[11px] ${
                            pct >= 0 ? 'text-[#00C805]' : 'text-[#FF5000]'
                          }`}
                        >
                          {pct >= 0 ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
                          {pct >= 0 ? '+' : ''}
                          {pct}%
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Positions & Closed Ledger */}
            <div className="rh-surface-panel p-5">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-theme-border pb-3">
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveLedgerTab('OPEN')}
                    className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                      activeLedgerTab === 'OPEN'
                        ? 'bg-[#0d0f0d] text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black'
                        : 'bg-theme-soft text-theme-muted'
                    }`}
                  >
                    Open Positions ({openTrades.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveLedgerTab('CLOSED')}
                    className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                      activeLedgerTab === 'CLOSED'
                        ? 'bg-[#0d0f0d] text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black'
                        : 'bg-theme-soft text-theme-muted'
                    }`}
                  >
                    Closed Ledger ({closedTrades.length})
                  </button>
                </div>

                <Link
                  href="/journal"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#008f04] hover:underline dark:text-[#CCFF00]"
                >
                  <BookOpen className="h-3.5 w-3.5" /> Open Trade Journal →
                </Link>
              </div>

              {activeLedgerTab === 'OPEN' ? (
                openTrades.length === 0 ? (
                  <div className="rounded-xl bg-theme-soft px-5 py-8 text-center">
                    <Activity className="mx-auto h-7 w-7 text-theme-muted" />
                    <p className="mt-2 text-sm font-medium">No open positions yet</p>
                    <p className="mt-1 text-xs text-theme-muted">
                      Pick a contract from the Watchlist or enter an Option strike on the right to place your first virtual trade.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {openTrades.map((t) => {
                      const mark = getMarkPrice(t);
                      const diff = t.direction === 'LONG' ? mark - Number(t.entry_price) : Number(t.entry_price) - mark;
                      const livePnl = diff * Number(t.quantity);
                      return (
                        <div
                          key={t.id}
                          className="flex flex-col justify-between gap-3 rounded-xl border border-theme-border bg-theme-soft p-4 sm:flex-row sm:items-center"
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <span
                                className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                                  t.direction === 'LONG'
                                    ? 'bg-[#00C805]/20 text-[#009E04] dark:text-[#00C805]'
                                    : 'bg-[#FF5000]/20 text-[#e04400] dark:text-[#FF5000]'
                                }`}
                              >
                                {t.direction}
                              </span>
                              <span className="font-semibold">{t.symbol}</span>
                              <span className="rh-mono text-xs text-theme-muted">Qty {t.quantity}</span>
                            </div>
                            <p className="rh-mono mt-1 text-xs text-theme-muted">
                              Entry ₹{Number(t.entry_price).toLocaleString('en-IN')} · Mark ₹{mark.toLocaleString('en-IN')}
                              {t.stop_loss ? ` · SL ₹${Number(t.stop_loss).toLocaleString('en-IN')}` : ''}
                              {t.target ? ` · Tgt ₹${Number(t.target).toLocaleString('en-IN')}` : ''}
                            </p>
                          </div>

                          <div className="flex items-center justify-between gap-4 sm:justify-end">
                            <div className="text-right">
                              <p
                                className={`rh-mono text-sm font-semibold ${
                                  livePnl >= 0
                                    ? 'text-[#009E04] dark:text-[#00C805]'
                                    : 'text-[#e04400] dark:text-[#FF5000]'
                                }`}
                              >
                                {formatInr(livePnl, true)}
                              </p>
                              <p className="text-[11px] text-theme-muted">Live MTM</p>
                            </div>
                            <button
                              type="button"
                              disabled={closingId === t.id}
                              onClick={() => handleCloseTrade(t, mark, 'MANUAL')}
                              className="inline-flex items-center gap-1 rounded-full bg-[#0d0f0d] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#FF5000] dark:bg-white/10 dark:hover:bg-[#FF5000]"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              {closingId === t.id ? 'Closing...' : 'Square Off'}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )
              ) : closedTrades.length === 0 ? (
                <div className="rounded-xl bg-theme-soft px-5 py-8 text-center">
                  <p className="text-sm font-medium">No closed trades recorded yet</p>
                  <p className="mt-1 text-xs text-theme-muted">
                    When you square off an open position (or hit Stop Loss / Target), net P&amp;L after brokerage &amp; STT logs here.
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {closedTrades.map((t) => {
                    const pnl = Number(t.pnl || 0);
                    return (
                      <div
                        key={t.id}
                        className="flex flex-col justify-between gap-2 rounded-xl border border-theme-border bg-theme-soft p-3.5 sm:flex-row sm:items-center"
                      >
                        <div>
                          <div className="flex items-center gap-2 text-sm">
                            <span className="font-semibold">{t.symbol}</span>
                            <span className="text-xs text-theme-muted">
                              {t.direction} · Qty {t.quantity}
                            </span>
                          </div>
                          <p className="rh-mono mt-0.5 text-xs text-theme-muted">
                            ₹{Number(t.entry_price).toLocaleString('en-IN')} → ₹{Number(t.exit_price || 0).toLocaleString('en-IN')}
                          </p>
                          {t.notes && <p className="mt-1 text-[11px] text-theme-muted">{t.notes}</p>}
                        </div>
                        <p
                          className={`rh-mono text-base font-semibold ${
                            pnl >= 0
                              ? 'text-[#009E04] dark:text-[#00C805]'
                              : 'text-[#e04400] dark:text-[#FF5000]'
                          }`}
                        >
                          {formatInr(pnl, true)}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Right 5 cols: Order Execution Ticket */}
          <div className="lg:col-span-5">
            <div className="rh-surface-panel sticky top-6 p-6">
              <div className="mb-4 flex items-center justify-between border-b border-theme-border pb-3">
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setOrderMode('WATCHLIST')}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                      orderMode === 'WATCHLIST'
                        ? 'bg-[#0d0f0d] text-white dark:bg-[#CCFF00] dark:text-black'
                        : 'bg-theme-soft text-theme-muted'
                    }`}
                  >
                    Futures &amp; Cash
                  </button>
                  <button
                    type="button"
                    onClick={() => setOrderMode('OPTION_CUSTOM')}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                      orderMode === 'OPTION_CUSTOM'
                        ? 'bg-[#0d0f0d] text-white dark:bg-[#CCFF00] dark:text-black'
                        : 'bg-theme-soft text-theme-muted'
                    }`}
                  >
                    Options Strike
                  </button>
                </div>
                <span className="rh-mono text-xs text-theme-muted">
                  Lot: {activeLotSize}
                </span>
              </div>

              {orderMode === 'OPTION_CUSTOM' ? (
                <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-[11px] uppercase tracking-wider text-theme-muted">
                      Option Strike
                    </label>
                    <input
                      type="text"
                      value={optionSymbol}
                      onChange={(e) => setOptionSymbol(e.target.value)}
                      placeholder="NIFTY 24400 CE"
                      className="rh-input rh-mono text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] uppercase tracking-wider text-theme-muted">
                      Premium (₹)
                    </label>
                    <input
                      type="number"
                      min={0.5}
                      step="0.5"
                      value={optionPremium}
                      onChange={(e) => setOptionPremium(e.target.value)}
                      className="rh-input rh-mono text-sm"
                    />
                  </div>
                  <div className="sm:col-span-3 flex gap-2">
                    {[
                      { label: 'NIFTY (65)', lot: 65 },
                      { label: 'BANKNIFTY (30)', lot: 30 },
                      { label: 'FINNIFTY (60)', lot: 60 },
                    ].map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => setOptionLotSize(preset.lot)}
                        className={`rounded-full px-3 py-1 text-[11px] font-medium ${
                          optionLotSize === preset.lot
                            ? 'bg-[#0d0f0d] text-[#CCFF00]'
                            : 'border border-theme-border bg-theme-soft text-theme-muted'
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="mb-4 rounded-xl border border-theme-border bg-theme-soft px-4 py-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold">{selectedInstrument.symbol}</p>
                      <p className="text-[11px] text-theme-muted">
                        {quotes[selectedInstrument.id]?.sourceLabel || 'Reference Price'}
                      </p>
                    </div>
                    <p className="rh-mono text-xl font-semibold">
                      ₹{activePrice.toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>
              )}

              {/* BUY / SELL Switch */}
              <div className="mb-4 grid grid-cols-2 gap-2">
                {(['BUY', 'SELL'] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSide(s)}
                    className={`rounded-full py-2.5 text-sm font-semibold transition ${
                      side === s
                        ? s === 'BUY'
                          ? 'bg-[#00C805] text-black'
                          : 'bg-[#FF5000] text-white'
                        : 'bg-theme-soft text-theme-muted'
                    }`}
                  >
                    {s} ({s === 'BUY' ? 'LONG' : 'SHORT'})
                  </button>
                ))}
              </div>

              {/* Quantity & Risk Controls */}
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-[11px] uppercase tracking-wider text-theme-muted">
                      {activeInstrumentType === 'EQUITY' ? 'Shares' : `Lots (×${activeLotSize})`}
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={100}
                      value={lotsOrShares}
                      onChange={(e) => setLotsOrShares(Math.max(1, Number(e.target.value) || 1))}
                      className="rh-input rh-mono"
                    />
                  </div>
                  <div className="rounded-xl border border-theme-border bg-theme-soft px-3.5 py-2">
                    <span className="block text-[11px] uppercase tracking-wider text-theme-muted">
                      Total Qty
                    </span>
                    <span className="rh-mono text-base font-semibold">
                      {totalQuantity.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 flex items-center gap-1 text-[11px] uppercase tracking-wider text-theme-muted">
                      <ShieldAlert className="h-3 w-3 text-[#FF5000]" /> Stop Loss
                    </label>
                    <input
                      type="number"
                      step="0.5"
                      placeholder="Optional"
                      value={stopLossInput}
                      onChange={(e) => setStopLossInput(e.target.value)}
                      className="rh-input rh-mono text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 flex items-center gap-1 text-[11px] uppercase tracking-wider text-theme-muted">
                      <Target className="h-3 w-3 text-[#00C805]" /> Target
                    </label>
                    <input
                      type="number"
                      step="0.5"
                      placeholder="Optional"
                      value={targetInput}
                      onChange={(e) => setTargetInput(e.target.value)}
                      className="rh-input rh-mono text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] uppercase tracking-wider text-theme-muted">
                    Setup Note / Tag
                  </label>
                  <input
                    type="text"
                    maxLength={140}
                    placeholder="e.g. VWAP retest + PCR rising"
                    value={noteInput}
                    onChange={(e) => setNoteInput(e.target.value)}
                    className="rh-input text-sm"
                  />
                </div>
              </div>

              {/* Cost & Margin Breakdown */}
              <div className="mt-4 space-y-1.5 rounded-xl border border-theme-border bg-theme-soft p-3.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-theme-muted">Required Margin</span>
                  <span className="rh-mono font-semibold text-[#008f04] dark:text-[#CCFF00]">
                    {formatInr(estMargin)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-theme-muted">Est. Brokerage + STT/GST (RT)</span>
                  <span className="rh-mono text-theme-ink">₹{estCharges.total.toFixed(2)}</span>
                </div>
                {riskReward !== null && (
                  <div className="flex justify-between">
                    <span className="text-theme-muted">Planned Risk : Reward</span>
                    <span className="rh-mono font-semibold text-[#00C805]">1 : {riskReward}</span>
                  </div>
                )}
              </div>

              <button
                type="button"
                disabled={submitting}
                onClick={handlePlaceOrder}
                className="rh-pill-dark mt-4 w-full py-3.5 text-sm font-semibold disabled:opacity-60"
              >
                {submitting
                  ? 'Executing...'
                  : `Place Virtual ${side} · ${totalQuantity.toLocaleString('en-IN')} qty`}
              </button>

              <div className="mt-4 flex flex-wrap justify-between gap-2 text-[11px] text-theme-muted">
                <Link href="/position-sizing-calculator" className="hover:text-theme-ink hover:underline">
                  Position Sizing →
                </Link>
                <Link href="/brokerage-calculator" className="hover:text-theme-ink hover:underline">
                  Brokerage Tax Check →
                </Link>
                <Link href="/pcr" className="hover:text-theme-ink hover:underline">
                  Live PCR →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
