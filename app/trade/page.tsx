'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import type { User as FirebaseUser } from 'firebase/auth';
import {
  Activity,
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  BookOpen,
  Brain,
  Check,
  Cloud,
  FastForward,
  Flame,
  History,
  Laptop,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  SkipForward,
  Sparkles,
  Target,
  Trash2,
  Trophy,
} from 'lucide-react';
import InteractiveCandleChart from '@/components/trading/InteractiveCandleChart';
import OptionChainPanel from '@/components/trading/OptionChainPanel';
import DeskUpgradeModal from '@/components/commerce/DeskUpgradeModal';
import { canResetCapital, isAccountWipedOut } from '@/lib/commerce/entitlements';
import { subscribeAuthState, syncFirebaseSession } from '@/lib/firebase/client';
import {
  DEFAULT_VIRTUAL_CAPITAL,
  TRADE_INSTRUMENTS,
  calculateRoundTripCharges,
  computeOptionExpirySettlement,
  estimateMarginRequired,
  inferExchangeFromSymbol,
  simulateOrderExecution,
  type InstrumentType,
} from '@/lib/trading/instruments';
import {
  defaultExpiryForUnderlying,
  formatFutureSymbol,
  formatOptionSymbol,
  freezeQtyForSymbol,
  getMarketSession,
  isContractExpiryDay,
  isOptionChainUnderlying,
  isStockFoUnderlying,
  listExpiriesForUnderlying,
  stockFoLotSize,
  lotSizeForSymbol,
  lotsFromQuantity,
  misSquareOffDue,
  parseContractSymbol,
  strikeStepForUnderlying,
  type ExpiryChoice,
  type OrderTicketType,
  type ProductType,
} from '@/lib/trading/contracts';
import {
  CANDLE_PATTERN_OPTIONS,
  EMOTION_OPTIONS,
  SETUP_OPTIONS,
  analyzeTraderBehavior,
  auditTradeMistakes,
  coachSingleTrade,
  decodeTradeNotes,
  encodeTradeNotes,
  getTodaysChallenge,
  type PaperTradeLike,
  type TraderEmotion,
} from '@/lib/trading/coach';
import { REPLAY_SESSIONS, type CandleBar } from '@/lib/trading/replay-sessions';

interface LiveQuote {
  symbol: string;
  price: number;
  previousClose: number;
  change: number;
  pctChange: number;
  live: boolean;
  sourceLabel: string;
}

interface TradeAccount {
  virtual_balance: number;
  total_pnl: number;
  total_trades: number;
  winning_trades: number;
}

const LOCAL_STORAGE_KEY = 'paperpe_demo_trades_v1';
const PENDING_ORDERS_KEY = 'paperpe_pending_orders_v1';

function findUnderlyingInstrument(symbol: string) {
  const parsed = parseContractSymbol(symbol);
  const indexId = `${parsed.underlying}_FUT`;
  if (['NIFTY', 'BANKNIFTY', 'FINNIFTY', 'MIDCPNIFTY', 'NIFTYNXT50'].includes(parsed.underlying)) {
    return TRADE_INSTRUMENTS.find((i) => i.id === indexId);
  }
  if (parsed.kind === 'FUTURE' || parsed.kind === 'OPTION') {
    return (
      TRADE_INSTRUMENTS.find((i) => i.symbol === `${parsed.underlying} MCX FUT`) ||
      TRADE_INSTRUMENTS.find((i) => i.symbol === `${parsed.underlying} FUT`) ||
      TRADE_INSTRUMENTS.find((i) => i.symbol === parsed.underlying)
    );
  }
  return TRADE_INSTRUMENTS.find((i) => i.symbol === parsed.underlying);
}

function instrumentForChainUnderlying(und: string) {
  return (
    TRADE_INSTRUMENTS.find((i) => i.id === `${und}_FUT`) ||
    TRADE_INSTRUMENTS.find((i) => i.symbol === und) ||
    TRADE_INSTRUMENTS.find((i) => i.symbol === `${und} MCX FUT`)
  );
}

function watchlistUnderlying(inst: (typeof TRADE_INSTRUMENTS)[number]) {
  if (inst.instrumentType === 'EQUITY') return inst.symbol;
  return inst.symbol.split(' ')[0];
}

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
  const [premium, setPremium] = useState(false);
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [upgradeReason, setUpgradeReason] = useState(
    'Premium ₹399/month unlocks AI Coach diagnosis, weekly digest, and ₹10L refill after a wipeout.'
  );
  const [pendingOrders, setPendingOrders] = useState<
    Array<{
      id: string;
      symbol: string;
      side: 'BUY' | 'SELL';
      type: OrderTicketType;
      qty: number;
      trigger: number;
      limit?: number;
    }>
  >([]);

  const [deskMode, setDeskMode] = useState<'LIVE' | 'REPLAY'>('LIVE');
  const [quotes, setQuotes] = useState<Record<string, LiveQuote>>({});
  const [quotesUpdatedAt, setQuotesUpdatedAt] = useState<string>('');
  const [quotesLoading, setQuotesLoading] = useState(true);
  const [liveCandles, setLiveCandles] = useState<CandleBar[]>(REPLAY_SESSIONS[0].candles);
  const [liveCandleSource, setLiveCandleSource] = useState('Loading intraday structure...');

  // Replay Mode controls
  const [replaySessionId, setReplaySessionId] = useState<string>(REPLAY_SESSIONS[0].id);
  const [replayIndex, setReplayIndex] = useState<number>(REPLAY_SESSIONS[0].revealStartIndex);
  const [replayPlaying, setReplayPlaying] = useState(false);
  const [replaySpeedMs, setReplaySpeedMs] = useState<number>(1200);

  const [trades, setTrades] = useState<PaperTradeLike[]>([]);
  const [account, setAccount] = useState<TradeAccount>({
    virtual_balance: DEFAULT_VIRTUAL_CAPITAL,
    total_pnl: 0,
    total_trades: 0,
    winning_trades: 0,
  });

  // Order ticket state
  const [orderMode, setOrderMode] = useState<'WATCHLIST' | 'OPTION_CUSTOM'>('WATCHLIST');
  const [selectedId, setSelectedId] = useState<string>(TRADE_INSTRUMENTS[0].id);
  const [watchQuery, setWatchQuery] = useState('');
  const [watchTab, setWatchTab] = useState<'FO' | 'CASH' | 'MCX' | 'INDEX' | 'ALL'>('FO');
  const [pendingHydrated, setPendingHydrated] = useState(false);
  const [optionSymbol, setOptionSymbol] = useState(() =>
    formatOptionSymbol('NIFTY', defaultExpiryForUnderlying('NIFTY').ymd, 25900, 'CE')
  );
  const [optionLotSize, setOptionLotSize] = useState(65);
  const [optionPremium, setOptionPremium] = useState('145');
  const [selectedExpiry, setSelectedExpiry] = useState<ExpiryChoice>(
    () => listExpiriesForUnderlying('NIFTY', undefined, { weekly: false })[0]
  );
  const [productType, setProductType] = useState<ProductType>('MIS');
  const [orderTicketType, setOrderTicketType] = useState<OrderTicketType>('MARKET');
  const [limitPriceInput, setLimitPriceInput] = useState('');
  const [triggerPriceInput, setTriggerPriceInput] = useState('');
  const [sessionTick, setSessionTick] = useState(() => Date.now());

  const [side, setSide] = useState<'BUY' | 'SELL'>('BUY');
  const [lotsOrShares, setLotsOrShares] = useState(1);
  const [stopLossInput, setStopLossInput] = useState('');
  const [targetInput, setTargetInput] = useState('');
  const [setupTag, setSetupTag] = useState<string>(SETUP_OPTIONS[0]);
  const [candlePatternTag, setCandlePatternTag] = useState<string>(CANDLE_PATTERN_OPTIONS[0]);
  const [noteInput, setNoteInput] = useState('');

  const [activeLedgerTab, setActiveLedgerTab] = useState<'OPEN' | 'CLOSED' | 'ORDERS' | 'FUNDS' | 'COACH'>('OPEN');
  const [submitting, setSubmitting] = useState(false);
  const [closingId, setClosingId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [optionMarks, setOptionMarks] = useState<Record<string, number>>({});
  const [customExitPrices, setCustomExitPrices] = useState<Record<string, string>>({});
  const [digestSending, setDigestSending] = useState(false);
  const [realisticMode, setRealisticMode] = useState(true);
  const [battleRoom, setBattleRoom] = useState<string>('');
  const [battleHost, setBattleHost] = useState<string>('');
  const [battleCup, setBattleCup] = useState<string>('');

  useEffect(() => {
    const t = setInterval(() => setSessionTick(Date.now()), 15_000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(PENDING_ORDERS_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) setPendingOrders(parsed);
    } catch {
      // ignore corrupt pending-order cache
    } finally {
      setPendingHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!pendingHydrated) return;
    try {
      localStorage.setItem(PENDING_ORDERS_KEY, JSON.stringify(pendingOrders));
    } catch {
      // ignore storage quota errors
    }
  }, [pendingOrders, pendingHydrated]);

  useEffect(() => {
    const next = expiryChoices[0] || defaultExpiryForUnderlying('NIFTY');
    setSelectedExpiry((prev) => (expiryChoices.some((e) => e.ymd === prev.ymd) ? prev : next));
    if (orderMode === 'OPTION_CUSTOM') {
      setProductType((prev) => (prev === 'CNC' ? 'MIS' : prev));
      const und =
        selectedInstrument.instrumentType === 'EQUITY' && isStockFoUnderlying(selectedInstrument.symbol)
          ? selectedInstrument.symbol
          : isOptionChainUnderlying(selectedUnderlying)
            ? selectedUnderlying
            : parseContractSymbol(optionSymbol).underlying || 'NIFTY';
      const exp = listExpiriesForUnderlying(und, undefined, { weekly: und === 'NIFTY' })[0];
      const spot = quotes[selectedInstrument.id]?.price ?? selectedInstrument.fallbackPrice;
      const step = strikeStepForUnderlying(und, spot);
      const atm = Math.round(spot / step) * step;
      setOptionLotSize(lotSizeForSymbol(formatOptionSymbol(und, exp.ymd, atm, 'CE'), 65, exp.ymd));
      setOptionSymbol((prev) => {
        const parsed = parseContractSymbol(prev);
        if (parsed.underlying === und && parsed.kind === 'OPTION') return prev;
        return formatOptionSymbol(und, exp.ymd, atm, 'CE');
      });
    } else if (selectedInstrument.instrumentType === 'EQUITY') setProductType('CNC');
    else setProductType((prev) => (prev === 'CNC' ? 'MIS' : prev));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId, orderMode]);

  useEffect(() => {
    if (orderMode !== 'OPTION_CUSTOM') return;
    setOptionLotSize((prev) => lotSizeForSymbol(optionSymbol, prev, selectedExpiry.ymd));
  }, [optionSymbol, selectedExpiry.ymd, orderMode]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const sp = new URLSearchParams(window.location.search);
    if (sp.get('panel') === 'options') {
      setDeskMode('LIVE');
      setOrderMode('OPTION_CUSTOM');
    }
    if (sp.get('tab') === 'coach') setActiveLedgerTab('COACH');
    const rawRoom = sp.get('room') || window.sessionStorage.getItem('paperpe_battle_room') || '';
    const cleanRoom = rawRoom.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 24);
    const rawHost = sp.get('host') || window.sessionStorage.getItem('paperpe_battle_host') || '';
    const rawCup = sp.get('cup') || window.sessionStorage.getItem('paperpe_battle_cup') || '';
    if (cleanRoom) {
      setBattleRoom(cleanRoom);
      window.sessionStorage.setItem('paperpe_battle_room', cleanRoom);
      if (rawHost.trim()) {
        const cleanHost = rawHost.trim().slice(0, 48);
        setBattleHost(cleanHost);
        window.sessionStorage.setItem('paperpe_battle_host', cleanHost);
      }
      if (rawCup.trim()) {
        const cleanCup = rawCup.trim().slice(0, 40);
        setBattleCup(cleanCup);
        window.sessionStorage.setItem('paperpe_battle_cup', cleanCup);
      }
    }
  }, []);

  // Post-trade Emotion + Coach loop
  const [pendingEmotionTrade, setPendingEmotionTrade] = useState<PaperTradeLike | null>(null);
  const [latestCoachDebrief, setLatestCoachDebrief] = useState<ReturnType<typeof coachSingleTrade> | null>(null);

  // Personal Rule Lockout Mode
  const [lockEarlyChop, setLockEarlyChop] = useState(false);
  const [lockRevengeCooldown, setLockRevengeCooldown] = useState(false);
  const [lockRequireStrictRisk, setLockRequireStrictRisk] = useState(false);
  const [nowTickMs, setNowTickMs] = useState<number>(() => Date.now());

  useEffect(() => {
    try {
      const saved = localStorage.getItem('paperpe_rule_lockout_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        setLockEarlyChop(Boolean(parsed.early));
        setLockRevengeCooldown(Boolean(parsed.revenge));
        setLockRequireStrictRisk(Boolean(parsed.strict));
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        'paperpe_rule_lockout_v1',
        JSON.stringify({ early: lockEarlyChop, revenge: lockRevengeCooldown, strict: lockRequireStrictRisk })
      );
    } catch {
      // ignore
    }
  }, [lockEarlyChop, lockRevengeCooldown, lockRequireStrictRisk]);

  useEffect(() => {
    if (!lockRevengeCooldown && !lockEarlyChop) return;
    const t = setInterval(() => setNowTickMs(Date.now()), 1000);
    return () => clearInterval(t);
  }, [lockRevengeCooldown, lockEarlyChop]);

  const closingInFlightRef = useRef<Set<string>>(new Set());

  const activeReplaySession = useMemo(
    () => REPLAY_SESSIONS.find((s) => s.id === replaySessionId) || REPLAY_SESSIONS[0],
    [replaySessionId]
  );

  const visibleReplayCandles = useMemo(
    () => activeReplaySession.candles.slice(0, Math.min(activeReplaySession.candles.length, replayIndex + 1)),
    [activeReplaySession, replayIndex]
  );

  const currentReplayBar = visibleReplayCandles[visibleReplayCandles.length - 1] || activeReplaySession.candles[0];

  const loadLocalDemoTrades = useCallback(() => {
    try {
      const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (!raw) {
        setTrades([]);
        setAccount({ virtual_balance: DEFAULT_VIRTUAL_CAPITAL, total_pnl: 0, total_trades: 0, winning_trades: 0 });
        return;
      }
      const parsed: PaperTradeLike[] = JSON.parse(raw);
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

  const persistLocalDemoTrades = useCallback((nextTrades: PaperTradeLike[]) => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(nextTrades));
    } catch {
      // ignore storage quota errors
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
      const res = await fetch('/api/trade', { headers: { Authorization: `Bearer ${token}` } });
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
          const me = await fetch('/api/account/me', { headers: { Authorization: `Bearer ${token}` } });
          if (me.ok) {
            const payload = await me.json();
            setPremium(Boolean(payload.premium) || Boolean(payload.deskPro));
          }
        } catch {
          const fallbackToken = await user.getIdToken();
          setIdToken(fallbackToken);
          await fetchAccountTrades(fallbackToken);
        }
      } else {
        setIdToken(null);
        setPremium(false);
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
      // ignore transient failures
    } finally {
      setQuotesLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLiveQuotes();
    const poll = setInterval(fetchLiveQuotes, 25_000);
    return () => clearInterval(poll);
  }, [fetchLiveQuotes]);

  // Fetch 5m intraday candles when switching selected Live instrument
  useEffect(() => {
    if (deskMode !== 'LIVE') return;
    let cancelled = false;
    fetch(`/api/trade/quotes?candles=${encodeURIComponent(selectedId)}`, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!cancelled && data?.candles?.length) {
          setLiveCandles(data.candles);
          setLiveCandleSource(data.sourceLabel || 'Intraday 5m');
        }
      })
      .catch(() => {
        // retain current candles
      });
    return () => {
      cancelled = true;
    };
  }, [deskMode, selectedId]);

  // Replay Mode timer loop
  useEffect(() => {
    if (deskMode !== 'REPLAY' || !replayPlaying) return;
    const timer = setInterval(() => {
      setReplayIndex((prev) => {
        if (prev >= activeReplaySession.candles.length - 1) {
          setReplayPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, replaySpeedMs);
    return () => clearInterval(timer);
  }, [deskMode, replayPlaying, replaySpeedMs, activeReplaySession]);

  const selectedInstrument = useMemo(
    () => TRADE_INSTRUMENTS.find((i) => i.id === selectedId) || TRADE_INSTRUMENTS[0],
    [selectedId]
  );

  const filteredWatchlist = useMemo(() => {
    const q = watchQuery.trim().toUpperCase();
    return TRADE_INSTRUMENTS.filter((inst) => {
      if (watchTab === 'INDEX' && !(inst.instrumentType === 'FUTURES' && inst.exchange === 'NSE' && !isStockFoUnderlying(watchlistUnderlying(inst)))) {
        return false;
      }
      if (watchTab === 'FO' && !(inst.instrumentType === 'FUTURES' && inst.exchange === 'NSE')) return false;
      if (watchTab === 'CASH' && inst.instrumentType !== 'EQUITY') return false;
      if (watchTab === 'MCX' && inst.exchange !== 'MCX') return false;
      if (!q) return true;
      return (
        inst.symbol.toUpperCase().includes(q) ||
        inst.shortName.toUpperCase().includes(q) ||
        inst.id.toUpperCase().includes(q)
      );
    });
  }, [watchQuery, watchTab]);

  const symbolQuoteMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const [k, v] of Object.entries(optionMarks)) {
      map.set(k.toUpperCase(), v);
    }
    for (const inst of TRADE_INSTRUMENTS) {
      map.set(inst.symbol, quotes[inst.id]?.price ?? inst.fallbackPrice);
    }
    if (deskMode === 'REPLAY' && currentReplayBar) {
      map.set(activeReplaySession.symbol, currentReplayBar.close);
    }
    for (const inst of TRADE_INSTRUMENTS) {
      if (inst.instrumentType !== 'FUTURES') continue;
      const und = watchlistUnderlying(inst);
      const px = quotes[inst.id]?.price ?? inst.fallbackPrice;
      for (const exp of listExpiriesForUnderlying(und)) {
        map.set(formatFutureSymbol(und, exp.ymd), px);
      }
    }
    return map;
  }, [quotes, optionMarks, deskMode, currentReplayBar, activeReplaySession.symbol]);

  const selectedUnderlying = watchlistUnderlying(selectedInstrument);

  const optionChainUnderlying = (() => {
    if (orderMode !== 'OPTION_CUSTOM') return selectedUnderlying;
    const parsedUnd = parseContractSymbol(optionSymbol).underlying;
    if (isOptionChainUnderlying(parsedUnd)) {
      return parsedUnd;
    }
    if (isOptionChainUnderlying(selectedUnderlying)) {
      return selectedUnderlying;
    }
    return 'NIFTY';
  })();

  const expiryChoices = useMemo(
    () =>
      listExpiriesForUnderlying(optionChainUnderlying, undefined, {
        weekly: orderMode === 'OPTION_CUSTOM' && optionChainUnderlying === 'NIFTY',
      }),
    [orderMode, optionChainUnderlying, sessionTick]
  );

  const activeSymbol =
    deskMode === 'REPLAY'
      ? activeReplaySession.symbol
      : orderMode === 'OPTION_CUSTOM'
        ? optionSymbol.trim().toUpperCase() || formatOptionSymbol('NIFTY', selectedExpiry.ymd, 25900, 'CE')
        : selectedInstrument.instrumentType === 'FUTURES'
          ? formatFutureSymbol(selectedUnderlying, selectedExpiry.ymd)
          : selectedInstrument.symbol;

  const expiryDayMode = deskMode === 'REPLAY' ? false : isContractExpiryDay(activeSymbol);

  const nseSession = getMarketSession('NSE', new Date(sessionTick));
  const mcxSession = getMarketSession('MCX', new Date(sessionTick));
  const activeSession = selectedInstrument.exchange === 'MCX' && orderMode !== 'OPTION_CUSTOM' ? mcxSession : nseSession;

  const activeLotSize =
    deskMode === 'REPLAY'
      ? activeReplaySession.lotSize
      : orderMode === 'OPTION_CUSTOM'
        ? Math.max(1, optionLotSize)
        : lotSizeForSymbol(activeSymbol, selectedInstrument.lotSize, selectedExpiry.ymd);

  const activeInstrumentType: InstrumentType =
    deskMode === 'REPLAY'
      ? activeReplaySession.instrumentType
      : orderMode === 'OPTION_CUSTOM'
        ? 'OPTIONS'
        : selectedInstrument.instrumentType;

  const activePrice = useMemo(() => {
    if (deskMode === 'REPLAY' && currentReplayBar) {
      return currentReplayBar.close;
    }
    if (orderMode === 'OPTION_CUSTOM') {
      const parsed = Number(optionPremium);
      return Number.isFinite(parsed) && parsed > 0 ? parsed : 100;
    }
    return quotes[selectedInstrument.id]?.price ?? selectedInstrument.fallbackPrice;
  }, [deskMode, currentReplayBar, orderMode, optionPremium, quotes, selectedInstrument]);

  const totalQuantity = Math.max(1, lotsOrShares) * activeLotSize;

  const executionSim = useMemo(
    () =>
      simulateOrderExecution({
        signalPrice: activePrice,
        side,
        instrumentType: activeInstrumentType,
        symbol: activeSymbol,
        requestedUnits: totalQuantity,
        lotSize: activeLotSize,
        realisticMode,
        expiryDayMode,
      }),
    [activePrice, side, activeInstrumentType, activeSymbol, totalQuantity, activeLotSize, realisticMode, expiryDayMode]
  );

  const effectiveEntryPrice = executionSim.fillPrice;
  const effectiveQuantity = executionSim.executedUnits;
  const notionalValue = effectiveEntryPrice * effectiveQuantity;

  const estMargin = useMemo(
    () =>
      estimateMarginRequired({
        instrumentType: activeInstrumentType,
        symbol: activeSymbol,
        price: effectiveEntryPrice,
        totalUnits: effectiveQuantity,
        direction: side === 'BUY' ? 'LONG' : 'SHORT',
        lotSize: activeLotSize,
        spotPrice: (() => {
          const und = findUnderlyingInstrument(activeSymbol);
          return und ? quotes[und.id]?.price ?? und.fallbackPrice : selectedInstrument.fallbackPrice;
        })(),
        expiryDayMode,
      }),
    [activeInstrumentType, activeSymbol, effectiveEntryPrice, effectiveQuantity, side, activeLotSize, quotes, selectedInstrument, expiryDayMode]
  );

  const estCharges = useMemo(
    () =>
      calculateRoundTripCharges({
        notionalEntry: notionalValue,
        notionalExit: notionalValue,
        exchange: inferExchangeFromSymbol(activeSymbol),
        instrumentType: activeInstrumentType,
      }),
    [notionalValue, activeSymbol, activeInstrumentType]
  );

  const riskReward = useMemo(() => {
    const sl = Number(stopLossInput);
    const tgt = Number(targetInput);
    if (!sl || !tgt || !effectiveEntryPrice) return null;
    const risk = side === 'BUY' ? effectiveEntryPrice - sl : sl - effectiveEntryPrice;
    const reward = side === 'BUY' ? tgt - effectiveEntryPrice : effectiveEntryPrice - tgt;
    if (risk <= 0 || reward <= 0) return null;
    return Number((reward / risk).toFixed(2));
  }, [stopLossInput, targetInput, effectiveEntryPrice, side]);

  // Pre-trade Mistake Guardrail Preview
  const preTradeAudit = useMemo(() => {
    const simulatedTime = deskMode === 'REPLAY' ? currentReplayBar?.time : undefined;
    const draftTrade: PaperTradeLike = {
      id: 'draft',
      symbol: activeSymbol,
      instrument_type: activeInstrumentType,
      direction: side === 'BUY' ? 'LONG' : 'SHORT',
      quantity: effectiveQuantity,
      lot_size: activeLotSize,
      entry_price: effectiveEntryPrice,
      stop_loss: stopLossInput ? Number(stopLossInput) : null,
      target: targetInput ? Number(targetInput) : null,
      status: 'OPEN',
      created_at: new Date().toISOString(),
      notes: encodeTradeNotes({
        note: noteInput,
        setup: setupTag,
        candlePattern: candlePatternTag,
        mode: deskMode,
        simulatedTimeIst: simulatedTime,
      }),
    };
    return auditTradeMistakes(draftTrade, trades, Number(account.virtual_balance || DEFAULT_VIRTUAL_CAPITAL));
  }, [
    deskMode,
    currentReplayBar,
    activeSymbol,
    activeInstrumentType,
    side,
    effectiveQuantity,
    activeLotSize,
    effectiveEntryPrice,
    stopLossInput,
    targetInput,
    noteInput,
    setupTag,
    candlePatternTag,
    trades,
    account.virtual_balance,
  ]);

  const openTrades = useMemo(() => trades.filter((t) => t.status === 'OPEN'), [trades]);
  const closedTrades = useMemo(() => trades.filter((t) => t.status === 'CLOSED'), [trades]);

  const activeLockoutReason = useMemo(() => {
    if (lockEarlyChop) {
      let minsFromMidnight: number;
      if (deskMode === 'REPLAY' && currentReplayBar?.time) {
        const [hh, mm] = currentReplayBar.time.split(':').map(Number);
        minsFromMidnight = (hh || 0) * 60 + (mm || 0);
      } else {
        const hm = new Date(nowTickMs).toLocaleTimeString('en-GB', {
          timeZone: 'Asia/Kolkata',
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        });
        const [hh, mm] = hm.split(':').map(Number);
        minsFromMidnight = (hh || 0) * 60 + (mm || 0);
      }
      if (minsFromMidnight >= 555 && minsFromMidnight <= 570) {
        return 'Rule Lockout: 09:15–09:30 AM opening chop is blocked.';
      }
    }

    if (lockRevengeCooldown) {
      const latestLoss = closedTrades.find((t) => Number(t.pnl || 0) < 0);
      if (latestLoss) {
        const closedAtMs = new Date(latestLoss.closed_at || latestLoss.created_at).getTime();
        const remainingMs = 15 * 60 * 1000 - (nowTickMs - closedAtMs);
        if (remainingMs > 0) {
          const mins = Math.floor(remainingMs / 60000);
          const secs = Math.floor((remainingMs % 60000) / 1000);
          return `Revenge Cooldown Active: ${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')} remaining after red trade.`;
        }
      }
    }

    if (lockRequireStrictRisk) {
      if (!stopLossInput || Number(stopLossInput) <= 0) {
        return 'Rule Lockout: Stop-Loss is required before placing any order.';
      }
      if (riskReward !== null && riskReward < 1.5) {
        return `Rule Lockout: Planned R:R (1:${riskReward}) is below minimum 1:1.5.`;
      }
    }

    return null;
  }, [
    lockEarlyChop,
    lockRevengeCooldown,
    lockRequireStrictRisk,
    deskMode,
    currentReplayBar,
    nowTickMs,
    closedTrades,
    stopLossInput,
    riskReward,
  ]);
  const todaysChallenge = useMemo(
    () => getTodaysChallenge(trades, Number(account.virtual_balance || DEFAULT_VIRTUAL_CAPITAL)),
    [trades, account.virtual_balance]
  );
  const behaviorReport = useMemo(
    () => analyzeTraderBehavior(trades, DEFAULT_VIRTUAL_CAPITAL),
    [trades]
  );

  const getMarkPrice = useCallback(
    (trade: PaperTradeLike) => symbolQuoteMap.get(trade.symbol) ?? Number(trade.entry_price),
    [symbolQuoteMap]
  );

  const usedMargin = useMemo(
    () =>
      openTrades.reduce(
        (sum, t) =>
          sum +
          estimateMarginRequired({
            instrumentType: t.instrument_type as InstrumentType,
            symbol: t.symbol,
            price: Number(t.entry_price),
            totalUnits: Number(t.quantity),
            direction: t.direction,
            lotSize: Number(t.lot_size || 1),
            expiryDayMode,
          }),
        0
      ),
    [openTrades, expiryDayMode]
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

  const mtmMarginBuffer = realisticMode ? Math.max(0, -unrealizedMtm) : 0;
  const availableMargin = Math.max(0, Number(account.virtual_balance) - usedMargin - mtmMarginBuffer);
  const hasMarginShortfall = realisticMode && openTrades.length > 0 && usedMargin + mtmMarginBuffer > Number(account.virtual_balance);

  const activeChartOverlayTrade = useMemo(
    () => openTrades.find((t) => t.symbol === activeSymbol) || null,
    [openTrades, activeSymbol]
  );

  const handleCloseTrade = useCallback(
    async (trade: PaperTradeLike, rawExitPrice: number, closeReason = 'MANUAL') => {
      if (closingInFlightRef.current.has(trade.id)) return;
      closingInFlightRef.current.add(trade.id);
      setClosingId(trade.id);

      const exitSim = simulateOrderExecution({
        signalPrice: rawExitPrice,
        side: trade.direction === 'LONG' ? 'SELL' : 'BUY',
        instrumentType: (trade.instrument_type || 'FUTURES') as InstrumentType,
        symbol: trade.symbol,
        requestedUnits: Number(trade.quantity),
        lotSize: Number(trade.lot_size || 1),
        realisticMode: realisticMode && closeReason !== 'TARGET' && closeReason !== 'STOP_LOSS',
        expiryDayMode,
      });
      const exitPrice = exitSim.fillPrice;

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
          if (data.trade) setPendingEmotionTrade(data.trade);
          if (data.coach) setLatestCoachDebrief(data.coach);
          setNotice({
            type: 'ok',
            text: `Squared off ${trade.symbol} (${closeReason}) · Net P&L ${formatInr(Number(data.trade?.pnl || 0), true)}`,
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
            instrumentType: (trade.instrument_type || 'FUTURES') as InstrumentType,
          });
          const netPnl = Number((gross - charges.total).toFixed(2));
          const existingMeta = decodeTradeNotes(trade.notes);
          const closedItem: PaperTradeLike = {
            ...trade,
            status: 'CLOSED',
            exit_price: exitPrice,
            pnl: netPnl,
            closed_at: new Date().toISOString(),
              notes: encodeTradeNotes({
              ...existingMeta,
              chargesText: `Closed (${closeReason}) · Exit Slip ₹${exitSim.slippageCostInr.toFixed(0)} · Charges ₹${charges.total.toFixed(0)}`,
            }),
          };
          const updated = trades.map((t) => (t.id === trade.id ? closedItem : t));
          persistLocalDemoTrades(updated);
          setPendingEmotionTrade(closedItem);
          if (premium) setLatestCoachDebrief(coachSingleTrade(closedItem, updated, Number(account.virtual_balance)));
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
    [fbUser, idToken, persistLocalDemoTrades, trades, account.virtual_balance, realisticMode, expiryDayMode]
  );

  // Auto-check SL, Target, MIS square-off & expiry settlement
  useEffect(() => {
    const isReplayPastCutoff =
      deskMode === 'REPLAY' &&
      Boolean(currentReplayBar?.time) &&
      currentReplayBar.time >= '15:15';

    for (const trade of openTrades) {
      const mark = symbolQuoteMap.get(trade.symbol) ?? getMarkPrice(trade);
      const meta = decodeTradeNotes(trade.notes);
      const product = meta.product || (trade.instrument_type === 'EQUITY' ? 'CNC' : 'MIS');
      if (isReplayPastCutoff && inferExchangeFromSymbol(trade.symbol) === 'NSE') {
        handleCloseTrade(trade, mark, 'AUTO_MIS_1515');
        break;
      }
      if (deskMode === 'LIVE' && product === 'MIS' && misSquareOffDue(trade.symbol)) {
        handleCloseTrade(trade, mark, 'AUTO_MIS_1515');
        break;
      }
      if (
        deskMode === 'LIVE' &&
        trade.instrument_type === 'OPTIONS' &&
        isContractExpiryDay(trade.symbol) &&
        getMarketSession('NSE').minutes >= 15 * 60 + 30
      ) {
        const underlyingInst = findUnderlyingInstrument(trade.symbol);
        const spot = underlyingInst
          ? quotes[underlyingInst.id]?.price ?? underlyingInst.fallbackPrice
          : 24350;
        const settled = computeOptionExpirySettlement({ symbol: trade.symbol, underlyingSpot: spot });
        handleCloseTrade(trade, settled.settlementPrice, settled.isItm ? 'EXPIRY_SETTLE_ITM' : 'EXPIRY_SETTLE_OTM');
        break;
      }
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
  }, [openTrades, symbolQuoteMap, handleCloseTrade, deskMode, currentReplayBar, getMarkPrice, quotes, sessionTick]);

  const handleTagEmotion = async (trade: PaperTradeLike, emotion: TraderEmotion) => {
    if (idToken && fbUser) {
      const freshToken = await fbUser.getIdToken();
      const res = await fetch('/api/trade', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${freshToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: 'UPDATE_EMOTION',
          tradeId: trade.id,
          emotion,
        }),
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data.trades)) {
        setTrades(data.trades);
      }
    } else {
      const updated = trades.map((t) => {
        if (t.id !== trade.id) return t;
        const meta = decodeTradeNotes(t.notes);
        return { ...t, notes: encodeTradeNotes({ ...meta, emotion }) };
      });
      persistLocalDemoTrades(updated);
    }
    setPendingEmotionTrade(null);
    setNotice({ type: 'ok', text: `Emotion "${emotion}" logged to your Trading Coach & Journal.` });
  };

  const openUpgrade = (reason: string) => {
    setUpgradeReason(reason);
    setUpgradeOpen(true);
  };

  const todaysTradeCount = useMemo(() => {
    const start = new Date(new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' }) + 'T00:00:00+05:30').getTime();
    return trades.filter((t) => new Date(t.created_at).getTime() >= start).length;
  }, [trades]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const sp = new URLSearchParams(window.location.search);
    if (sp.get('mode') === 'replay') setDeskMode('REPLAY');
  }, []);

  useEffect(() => {
    if (!authReady || typeof window === 'undefined') return;
    const sp = new URLSearchParams(window.location.search);
    if (sp.get('upgraded') === '1') {
      setNotice({ type: 'ok', text: 'Premium payment verified. AI Coach and capital refill unlock after the subscription is saved.' });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authReady, premium]);

  const handlePlaceOrder = async () => {
    setNotice(null);
    if (fbUser && isAccountWipedOut(Number(account.virtual_balance), availableMargin)) {
      if (premium) {
        setNotice({ type: 'err', text: 'This ₹10L book is wiped out. Refill capital to keep trading.' });
      } else {
        openUpgrade('This ₹10L book is wiped out. Buy Premium ₹399/month to refill and continue.');
      }
      return;
    }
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
    const freezeQty = freezeQtyForSymbol(activeSymbol);
    if (freezeQty && totalQuantity > freezeQty) {
      setNotice({
        type: 'err',
        text: `Freeze quantity breach: ${activeSymbol} max ${freezeQty} qty (${lotsFromQuantity(freezeQty, activeLotSize)} lots) per order.`,
      });
      return;
    }
    if (productType === 'CNC' && activeInstrumentType === 'EQUITY' && side === 'SELL') {
      setNotice({ type: 'err', text: 'CNC equity is delivery-only. Use MIS to short cash stocks on this paper desk.' });
      return;
    }
    if (orderTicketType === 'LIMIT' || orderTicketType === 'SL' || orderTicketType === 'SL-M') {
      const triggerPx = Number(orderTicketType === 'LIMIT' ? limitPriceInput : triggerPriceInput);
      if (!Number.isFinite(triggerPx) || triggerPx <= 0) {
        setNotice({
          type: 'err',
          text: orderTicketType === 'LIMIT' ? 'Enter a valid limit price.' : 'Enter a valid trigger price.',
        });
        return;
      }
      const waiting =
        (orderTicketType === 'LIMIT' && side === 'BUY' && activePrice > triggerPx) ||
        (orderTicketType === 'LIMIT' && side === 'SELL' && activePrice < triggerPx) ||
        ((orderTicketType === 'SL' || orderTicketType === 'SL-M') && side === 'BUY' && activePrice < triggerPx) ||
        ((orderTicketType === 'SL' || orderTicketType === 'SL-M') && side === 'SELL' && activePrice > triggerPx);
      if (waiting) {
        setPendingOrders((prev) => [
          {
            id: `pend_${Date.now()}`,
            symbol: activeSymbol,
            side,
            type: orderTicketType,
            qty: effectiveQuantity,
            trigger: triggerPx,
            limit: orderTicketType === 'SL' ? Number(limitPriceInput) || triggerPx : undefined,
          },
          ...prev,
        ]);
        setActiveLedgerTab('ORDERS');
        setNotice({
          type: 'ok',
          text: `${orderTicketType} order queued at ₹${triggerPx}. It stays in Orders until the trigger trades.`,
        });
        return;
      }
    }

    const direction = side === 'BUY' ? 'LONG' : 'SHORT';
    const slNum = stopLossInput ? Number(stopLossInput) : null;
    const tgtNum = targetInput ? Number(targetInput) : null;
    const simulatedTimeIst = deskMode === 'REPLAY' ? currentReplayBar?.time : undefined;
    const entrySlippageNote = realisticMode
      ? `Entry Slip ₹${executionSim.slippageCostInr.toFixed(0)}${executionSim.partialFillApplied ? ' (Partial)' : ''}${expiryDayMode ? ' · Expiry Stress' : ''}`
      : 'Ideal Fill (Slippage Off)';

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
            quantity: effectiveQuantity,
            lot_size: activeLotSize,
            entry_price: effectiveEntryPrice,
            stop_loss: slNum,
            target: tgtNum,
            notes: noteInput.trim(),
            setup: setupTag,
            candlePattern: candlePatternTag,
            mode: deskMode,
            replaySessionId: deskMode === 'REPLAY' ? activeReplaySession.id : undefined,
            challengeId: battleRoom ? `room:${battleRoom}` : todaysChallenge.id,
            simulatedTimeIst,
            chargesText: entrySlippageNote,
            product: productType,
            orderType: orderTicketType,
            expiry: selectedExpiry.label,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          setNotice({ type: 'err', text: data.error || 'Failed to place virtual order.' });
          return;
        }
        if (data.account) setAccount(data.account);
        if (Array.isArray(data.trades)) setTrades(data.trades);
        if (data.coach) setLatestCoachDebrief(data.coach);
      } else {
        const newTrade: PaperTradeLike = {
          id: `demo_${Date.now()}`,
          symbol: activeSymbol,
          instrument_type: activeInstrumentType,
          direction,
          quantity: effectiveQuantity,
          lot_size: activeLotSize,
          entry_price: effectiveEntryPrice,
          stop_loss: slNum,
          target: tgtNum,
          status: 'OPEN',
          notes: encodeTradeNotes({
            note: noteInput.trim(),
            setup: setupTag,
            candlePattern: candlePatternTag,
            mode: deskMode,
            replaySessionId: deskMode === 'REPLAY' ? activeReplaySession.id : undefined,
            challengeId: battleRoom ? `room:${battleRoom}` : todaysChallenge.id,
            simulatedTimeIst,
            chargesText: entrySlippageNote,
            product: productType,
            orderType: orderTicketType,
            expiry: selectedExpiry.label,
          }),
          created_at: new Date().toISOString(),
        };
        const nextTrades = [newTrade, ...trades];
        persistLocalDemoTrades(nextTrades);
        if (premium) setLatestCoachDebrief(coachSingleTrade(newTrade, nextTrades, Number(account.virtual_balance)));
      }

      setStopLossInput('');
      setTargetInput('');
      setNoteInput('');
      setActiveLedgerTab('OPEN');
      setNotice({
        type: 'ok',
        text: `${productType} ${orderTicketType} ${direction} ${lotsFromQuantity(effectiveQuantity, activeLotSize)} lot / ${effectiveQuantity} qty ${activeSymbol} filled @ ₹${effectiveEntryPrice.toLocaleString('en-IN')}${
          executionSim.slippageCostInr > 0 ? ` (Slippage ₹${executionSim.slippageCostInr.toFixed(0)})` : ''
        }${deskMode === 'LIVE' && activeSession.status !== 'OPEN' ? ' · after-hours paper fill at last price' : ''}. Square off from Open positions when you are done.`,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetAccount = async () => {
    if (fbUser && !canResetCapital(premium)) {
      openUpgrade('Free accounts cannot reset the ₹10L book. Buy Premium ₹399/month to refill capital.');
      return;
    }
    if (!window.confirm('Reset your virtual account back to ₹10,00,000 and clear recorded trades?')) {
      return;
    }
    if (idToken && fbUser) {
      const freshToken = await fbUser.getIdToken();
      const res = await fetch('/api/trade', {
        method: 'POST',
        headers: { Authorization: `Bearer ${freshToken}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'RESET' }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice({ type: 'err', text: data.error || 'Could not reset this book.' });
        return;
      }
      if (data.account) setAccount(data.account);
      if (Array.isArray(data.trades)) setTrades(data.trades);
    } else {
      persistLocalDemoTrades([]);
    }
    setPendingOrders([]);
    setLatestCoachDebrief(null);
    setPendingEmotionTrade(null);
    setNotice({ type: 'ok', text: 'Virtual trading desk reset cleanly to ₹10,00,000.' });
  };

  const handleLoadCoachDemoTrades = () => {
    if (idToken && fbUser && trades.length > 0) {
      setActiveLedgerTab('COACH');
      setNotice({
        type: 'ok',
        text: 'Your real journal is already feeding AI Coach. Square off more tagged trades to sharpen the diagnosis.',
      });
      return;
    }
    const sample: PaperTradeLike[] = [
      {
        id: 'demo_coach_1',
        symbol: 'NIFTY FUT',
        instrument_type: 'FUTURES',
        direction: 'LONG',
        quantity: 65,
        lot_size: 65,
        entry_price: 25680,
        exit_price: 25765,
        stop_loss: 25630,
        target: 25765,
        status: 'CLOSED',
        pnl: 5412,
        created_at: '2026-12-10T04:45:00Z',
        closed_at: '2026-12-10T05:35:00Z',
        notes: encodeTradeNotes({
          note: 'Liquidity sweep hammer above VWAP',
          setup: 'Liquidity Sweep Reversal',
          candlePattern: 'Liquidity Sweep Wick',
          emotion: 'calm',
          simulatedTimeIst: '10:15',
        }),
      },
      {
        id: 'demo_coach_2',
        symbol: 'BANKNIFTY FUT',
        instrument_type: 'FUTURES',
        direction: 'SHORT',
        quantity: 30,
        lot_size: 30,
        entry_price: 63920,
        exit_price: 63790,
        stop_loss: 63990,
        target: 63780,
        status: 'CLOSED',
        pnl: 3810,
        created_at: '2026-12-11T05:10:00Z',
        closed_at: '2026-12-11T06:00:00Z',
        notes: encodeTradeNotes({
          note: 'VWAP pullback rejection',
          setup: 'VWAP Pullback',
          candlePattern: 'Shooting Star Rejection',
          emotion: 'confident',
          simulatedTimeIst: '10:40',
        }),
      },
      {
        id: 'demo_coach_3',
        symbol: 'NIFTY FUT',
        instrument_type: 'FUTURES',
        direction: 'LONG',
        quantity: 65,
        lot_size: 65,
        entry_price: 25890,
        exit_price: 25835,
        stop_loss: null,
        target: 25920,
        status: 'CLOSED',
        pnl: -3680,
        created_at: '2026-12-14T03:48:00Z',
        closed_at: '2026-12-14T04:02:00Z',
        notes: encodeTradeNotes({
          note: 'Chased 9:18 AM opening spike without stop loss',
          setup: 'Impulse Scalp',
          candlePattern: 'Extended Chase Candle',
          emotion: 'fomo',
          simulatedTimeIst: '09:18',
        }),
      },
      {
        id: 'demo_coach_4',
        symbol: 'NIFTY FUT',
        instrument_type: 'FUTURES',
        direction: 'SHORT',
        quantity: 130,
        lot_size: 65,
        entry_price: 25825,
        exit_price: 25860,
        stop_loss: 25905,
        target: 25805,
        status: 'CLOSED',
        pnl: -4690,
        created_at: '2026-12-14T04:10:00Z',
        closed_at: '2026-12-14T04:24:00Z',
        notes: encodeTradeNotes({
          note: 'Revenge doubled size after opening loss',
          setup: 'Impulse Scalp',
          candlePattern: 'Extended Chase Candle',
          emotion: 'angry',
          simulatedTimeIst: '09:40',
        }),
      },
    ];
    persistLocalDemoTrades(sample);
    setActiveLedgerTab('COACH');
    setNotice({ type: 'ok', text: 'Loaded 4 sample practice trades into your local AI Coach & Fitbit Journal.' });
  };

  const handleSendSelfDigest = async () => {
    if (!premium) {
      openUpgrade('Weekly AI Coach digest is a Premium ₹399/month feature.');
      return;
    }
    if (!idToken || !fbUser) {
      setNotice({ type: 'err', text: 'Sign in first so we know which email to send your Weekly AI Coach Digest to.' });
      return;
    }
    setDigestSending(true);
    try {
      const freshToken = await fbUser.getIdToken();
      const res = await fetch('/api/trade/weekly-digest?self=1', {
        method: 'POST',
        headers: { Authorization: `Bearer ${freshToken}` },
      });
      const data = await res.json().catch(() => ({}));
      setNotice(
        res.ok
          ? { type: 'ok', text: `Weekly AI Coach Digest sent to ${fbUser.email}!` }
          : { type: 'err', text: data.error || 'Could not send weekly digest email right now.' }
      );
    } finally {
      setDigestSending(false);
    }
  };

  const scorecardUrl = useMemo(() => {
    const params = new URLSearchParams({
      name: fbUser?.displayName || fbUser?.email?.split('@')[0] || 'PaperPe Trader',
      score: String(behaviorReport.disciplineScore),
      winRate: String(behaviorReport.winRate),
      dd: String(behaviorReport.maxDrawdownPct),
      pnl: String(Math.round(behaviorReport.totalPnl)),
      trades: String(behaviorReport.closedTrades),
      setup: behaviorReport.setupStats[0]?.setup || 'VWAP Pullback',
    });
    return `/api/trade/scorecard?${params.toString()}`;
  }, [fbUser, behaviorReport]);

  useEffect(() => {
    if (pendingOrders.length === 0 || submitting) return;
    const fills: typeof pendingOrders = [];
    const remain: typeof pendingOrders = [];
    for (const order of pendingOrders) {
      const mark = symbolQuoteMap.get(order.symbol) ?? symbolQuoteMap.get(order.symbol.toUpperCase()) ?? 0;
      if (!mark) {
        remain.push(order);
        continue;
      }
      const hit =
        (order.type === 'LIMIT' && order.side === 'BUY' && mark <= order.trigger) ||
        (order.type === 'LIMIT' && order.side === 'SELL' && mark >= order.trigger) ||
        ((order.type === 'SL' || order.type === 'SL-M') && order.side === 'BUY' && mark >= order.trigger) ||
        ((order.type === 'SL' || order.type === 'SL-M') && order.side === 'SELL' && mark <= order.trigger);
      if (hit) fills.push(order);
      else remain.push(order);
    }
    if (fills.length === 0) return;
    setPendingOrders(remain);
    void (async () => {
      for (const order of fills) {
        const parsed = parseContractSymbol(order.symbol);
        const instrument_type: InstrumentType =
          parsed.kind === 'OPTION' ? 'OPTIONS' : parsed.kind === 'FUTURE' ? 'FUTURES' : 'EQUITY';
        const mark = symbolQuoteMap.get(order.symbol) ?? order.trigger;
        const direction = order.side === 'BUY' ? 'LONG' : 'SHORT';
        if (idToken && fbUser) {
          try {
            const freshToken = await fbUser.getIdToken();
            const res = await fetch('/api/trade', {
              method: 'POST',
              headers: { Authorization: `Bearer ${freshToken}`, 'Content-Type': 'application/json' },
              body: JSON.stringify({
                action: 'OPEN',
                symbol: order.symbol,
                instrument_type,
                direction,
                quantity: order.qty,
                lot_size: lotSizeForSymbol(order.symbol, 1),
                entry_price: mark,
                notes: `${order.type} trigger filled`,
                product: instrument_type === 'EQUITY' ? 'CNC' : 'MIS',
                orderType: order.type,
              }),
            });
            const data = await res.json();
            if (!res.ok) {
              setPendingOrders((prev) => [order, ...prev]);
              setNotice({ type: 'err', text: data.error || `Could not fill ${order.symbol}.` });
              continue;
            }
            if (data.account) setAccount(data.account);
            if (Array.isArray(data.trades)) setTrades(data.trades);
            if (data.coach) setLatestCoachDebrief(data.coach);
            setNotice({ type: 'ok', text: `${order.type} ${order.side} ${order.symbol} filled @ ₹${mark.toLocaleString('en-IN')}.` });
          } catch {
            setPendingOrders((prev) => [order, ...prev]);
          }
        } else {
          const newTrade: PaperTradeLike = {
            id: `demo_${Date.now()}_${order.id}`,
            symbol: order.symbol,
            instrument_type,
            direction,
            quantity: order.qty,
            lot_size: lotSizeForSymbol(order.symbol, 1),
            entry_price: mark,
            status: 'OPEN',
            notes: encodeTradeNotes({ note: `${order.type} trigger filled`, orderType: order.type }),
            created_at: new Date().toISOString(),
          };
          setTrades((prev) => {
            const next = [newTrade, ...prev];
            persistLocalDemoTrades(next);
            return next;
          });
          setNotice({ type: 'ok', text: `${order.type} ${order.side} ${order.symbol} filled @ ₹${mark.toLocaleString('en-IN')}.` });
        }
      }
    })();
  }, [pendingOrders, symbolQuoteMap, submitting, idToken, fbUser]);

  return (
    <div className="min-h-screen bg-theme-soft text-theme-ink">
      {/* Header, Mode Switch & Daily Challenge */}
      <section className="border-b border-theme-border bg-theme-bg px-6 py-9">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="rh-kicker">Paper terminal · Replay · ₹10,00,000 Virtual Desk</p>
              <h1 className="rh-serif mt-2 text-3xl font-normal md:text-5xl">
                Practice F&amp;O like a Groww or Dhan desk.
              </h1>
              <p className="mt-2 text-xs text-theme-muted">
                Delayed market data for educational simulation: Yahoo Finance public quotes (20s cache), COMEX/WTI INR parity, NSE index and stock option chains, &amp; session replay.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-full border border-theme-border bg-theme-card p-1">
                <button
                  type="button"
                  onClick={() => {
                    setDeskMode('LIVE');
                    setReplayPlaying(false);
                  }}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    deskMode === 'LIVE' ? 'bg-[#CCFF00] text-black' : 'text-theme-muted hover:text-theme-ink'
                  }`}
                >
                  Market Desk
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDeskMode('REPLAY');
                    setReplayPlaying(false);
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    deskMode === 'REPLAY' ? 'bg-[#CCFF00] text-black' : 'text-theme-muted hover:text-theme-ink'
                  }`}
                >
                  <History className="h-3.5 w-3.5" /> Replay Mode
                </button>
              </div>

              {authReady &&
                (fbUser ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#00C805]/40 bg-[#00C805]/10 px-3.5 py-1.5 text-xs font-medium text-[#008f04] dark:text-[#CCFF00]">
                    <Cloud className="h-3.5 w-3.5" /> {fbUser.email}
                  </span>
                ) : (
                  <Link
                    href="/login?redirect=/trade"
                    className="inline-flex items-center gap-1.5 rounded-full border border-theme-border bg-theme-card px-3.5 py-1.5 text-xs font-medium text-theme-ink hover:border-[#CCFF00]"
                  >
                    <Laptop className="h-3.5 w-3.5" /> Sign in to save Cloud Journal
                  </Link>
                ))}

              <button
                type="button"
                onClick={handleResetAccount}
                className="inline-flex items-center gap-1 rounded-full border border-theme-border bg-theme-card px-3 py-1.5 text-xs font-medium text-theme-muted hover:text-[#FF5000]"
              >
                <RotateCcw className="h-3.5 w-3.5" /> {premium || !fbUser ? 'Reset ₹10L' : 'Refill · Premium'}
              </button>
              <a
                href="https://t.me/paperpe_in"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-full border border-theme-border bg-theme-card px-3 py-1.5 text-xs font-medium text-theme-muted hover:border-[#CCFF00] hover:text-theme-ink"
              >
                @paperpe_in Briefs
              </a>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2 text-[11px]">
            <span
              className={`rounded-full px-3 py-1 font-semibold ${
                nseSession.status === 'OPEN'
                  ? 'bg-[#00C805]/15 text-[#009E04] dark:text-[#00C805]'
                  : 'bg-[#FF5000]/15 text-[#e04400] dark:text-[#FF5000]'
              }`}
            >
              {nseSession.label} · {nseSession.istClock}
            </span>
            <span
              className={`rounded-full px-3 py-1 font-semibold ${
                mcxSession.status === 'OPEN'
                  ? 'bg-[#00C805]/15 text-[#009E04] dark:text-[#00C805]'
                  : 'bg-theme-card text-theme-muted'
              }`}
            >
              {mcxSession.label}
            </span>
            <span className="rounded-full bg-theme-card px-3 py-1 text-theme-muted">
              Next NIFTY weekly {defaultExpiryForUnderlying('NIFTY').label} · lot 65
            </span>
          </div>

          {/* Today's AI Challenge Banner */}
          <div className="mt-5 flex flex-col justify-between gap-3 rounded-2xl border border-[#CCFF00]/30 bg-theme-soft px-4 py-3 md:flex-row md:items-center">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#CCFF00] text-black">
                <Flame className="h-4 w-4" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#008f04] dark:text-[#CCFF00]">
                    Today&apos;s AI Challenge · +{todaysChallenge.xpReward} XP
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                      todaysChallenge.status === 'completed'
                        ? 'bg-[#00C805]/20 text-[#009E04] dark:text-[#00C805]'
                        : todaysChallenge.status === 'failed'
                          ? 'bg-[#FF5000]/20 text-[#e04400] dark:text-[#FF5000]'
                          : 'bg-theme-card text-theme-muted'
                    }`}
                  >
                    {todaysChallenge.status}
                  </span>
                </div>
                <p className="text-sm font-semibold">{todaysChallenge.title}</p>
                <p className="text-xs text-theme-muted">{todaysChallenge.ruleSummary}</p>
              </div>
            </div>
            <div className="text-left md:text-right">
              <div className="flex flex-wrap items-center gap-2 md:justify-end">
                {battleRoom && (
                  <Link
                    href={`/contests?room=${encodeURIComponent(battleRoom)}`}
                    className="rounded-full bg-[#0d0f0d] px-2.5 py-0.5 text-[10px] font-bold text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black"
                  >
                    Room: {battleRoom}
                  </Link>
                )}
                <p className="text-xs font-medium text-theme-ink">{todaysChallenge.progressText}</p>
              </div>
              <Link
                href={
                  battleRoom
                    ? `/contests?room=${encodeURIComponent(battleRoom)}${battleHost ? `&host=${encodeURIComponent(battleHost)}` : ''}${battleCup ? `&cup=${encodeURIComponent(battleCup)}` : ''}`
                    : '/contests'
                }
                className="text-[11px] font-semibold text-[#008f04] hover:underline dark:text-[#CCFF00]"
              >
                {battleRoom ? `View ${battleRoom} Standings →` : 'Join Campus / Weekly Battle →'}
              </Link>
            </div>
          </div>

          {/* Active Campus / Creator Custom Room Banner */}
          {battleRoom && (
            <div className="mt-3 flex flex-col justify-between gap-2 rounded-2xl border border-[#009E04]/35 bg-[#00C805]/10 px-4 py-2.5 text-xs dark:border-[#CCFF00]/35 dark:bg-[#CCFF00]/10 sm:flex-row sm:items-center">
              <div className="flex flex-wrap items-center gap-2">
                <Trophy className="h-4 w-4 text-[#009E04] dark:text-[#CCFF00]" />
                <span>
                  Competing in{' '}
                  <strong className="text-theme-ink">{battleHost || battleRoom}</strong>{' '}
                  (<span className="rh-mono font-semibold">{battleRoom}</span>
                  {battleCup ? ` · ${battleCup}` : ''}) — orders you place now count toward this room&apos;s standings.
                </span>
              </div>
              <div className="flex shrink-0 items-center gap-3">
                <Link
                  href={`/contests?room=${encodeURIComponent(battleRoom)}${battleHost ? `&host=${encodeURIComponent(battleHost)}` : ''}${battleCup ? `&cup=${encodeURIComponent(battleCup)}` : ''}`}
                  className="font-semibold text-[#009E04] hover:underline dark:text-[#CCFF00]"
                >
                  Standings →
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setBattleRoom('');
                    setBattleHost('');
                    setBattleCup('');
                    window.sessionStorage.removeItem('paperpe_battle_room');
                    window.sessionStorage.removeItem('paperpe_battle_host');
                    window.sessionStorage.removeItem('paperpe_battle_cup');
                  }}
                  className="rounded-full border border-theme-border bg-theme-card px-2.5 py-0.5 text-[11px] text-theme-muted hover:text-theme-ink"
                >
                  Leave Room
                </button>
              </div>
            </div>
          )}

          {trades.length === 0 && (
            <div className="mt-5 flex flex-col justify-between gap-3 rounded-2xl border border-[#00C805]/35 bg-[#00C805]/10 px-4 py-3 md:flex-row md:items-center">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#008f04] dark:text-[#CCFF00]">First paper trade</p>
                <p className="mt-1 text-sm text-theme-ink">
                  Buy 1 NIFTY lot now. After it fills, square it off from Open positions to finish the loop.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setDeskMode('LIVE');
                  setOrderMode('WATCHLIST');
                  setSelectedId('NIFTY_FUT');
                  setSide('BUY');
                  setLotsOrShares(1);
                  setProductType('MIS');
                  setOrderTicketType('MARKET');
                  const px = quotes.NIFTY_FUT?.price ?? 24350;
                  setStopLossInput(String(Math.round(px - 40)));
                  setTargetInput(String(Math.round(px + 80)));
                  setNotice({ type: 'ok', text: 'Ticket ready: BUY 1 NIFTY lot with SL and target. Press the order button on the right.' });
                }}
                className="rounded-full bg-[#0d0f0d] px-4 py-2 text-xs font-semibold text-[#CCFF00]"
              >
                Prepare 1-lot NIFTY buy
              </button>
            </div>
          )}

          {!premium && (
            <div className="mt-5 flex flex-col justify-between gap-3 rounded-2xl border border-[#0d0f0d] bg-[#0d0f0d] px-4 py-3 text-white dark:border-[#CCFF00]/40 md:flex-row md:items-center">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#CCFF00]">Free terminal · one ₹10L book</p>
                <p className="mt-1 text-sm">
                  Full paper terminal is free. AI Coach diagnosis, weekly digest, and refill after a wipeout need Premium ₹399/month. Pine Scripts are sold separately.
                </p>
              </div>
              <button
                type="button"
                onClick={() => openUpgrade('Premium ₹399/month unlocks AI Coach diagnosis, weekly digest, and ₹10L refill after a wipeout.')}
                className="rounded-full bg-[#CCFF00] px-4 py-2 text-xs font-semibold text-black"
              >
                Get Premium · ₹399/month
              </button>
            </div>
          )}

          {fbUser && isAccountWipedOut(Number(account.virtual_balance), availableMargin) && (
            <div className="mt-4 rounded-2xl border border-[#FF5000]/40 bg-[#FF5000]/10 px-4 py-3 text-sm">
              <p className="font-semibold text-[#e04400] dark:text-[#FF5000]">₹10L book wiped out</p>
              <p className="mt-1 text-theme-muted">
                {premium
                  ? 'Premium can refill this book to ₹10,00,000 and keep trading.'
                  : 'Free accounts cannot reset. Buy Premium ₹399/month to refill ₹10L.'}
              </p>
              <button
                type="button"
                onClick={() => (premium ? handleResetAccount() : openUpgrade('Buy Premium ₹399/month to refill ₹10L.'))}
                className="mt-3 rounded-full bg-[#CCFF00] px-4 py-1.5 text-xs font-semibold text-black"
              >
                {premium ? 'Refill ₹10L' : 'Buy Premium to refill'}
              </button>
            </div>
          )}

          {/* 5 KPI Cards */}
          <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-5">
            <div className="rh-surface-panel p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-theme-muted">Net Capital</p>
              <p className="rh-mono mt-1 text-xl font-semibold">{formatInr(Number(account.virtual_balance))}</p>
            </div>
            <div className="rh-surface-panel p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-theme-muted">Free Margin</p>
              <p className="rh-mono mt-1 text-xl font-semibold text-[#009E04] dark:text-[#CCFF00]">
                {formatInr(availableMargin)}
              </p>
            </div>
            <div className="rh-surface-panel p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-theme-muted">Live MTM</p>
              <p
                className={`rh-mono mt-1 text-xl font-semibold ${
                  unrealizedMtm >= 0 ? 'text-[#009E04] dark:text-[#00C805]' : 'text-[#e04400] dark:text-[#FF5000]'
                }`}
              >
                {formatInr(unrealizedMtm, true)}
              </p>
            </div>
            <div className="rh-surface-panel p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-theme-muted">Realized Net P&amp;L</p>
              <p
                className={`rh-mono mt-1 text-xl font-semibold ${
                  Number(account.total_pnl) >= 0 ? 'text-[#009E04] dark:text-[#00C805]' : 'text-[#e04400] dark:text-[#FF5000]'
                }`}
              >
                {formatInr(Number(account.total_pnl), true)}
              </p>
            </div>
            <div className="rh-surface-panel col-span-2 p-4 md:col-span-1">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-theme-muted">Discipline · Streak</p>
              <p className="rh-mono mt-1 text-xl font-semibold text-[#009E04] dark:text-[#CCFF00]">
                {behaviorReport.disciplineScore}/100 · {behaviorReport.consistencyStreakDays}d
              </p>
            </div>
          </div>

          {/* 12 AI Trading OS Features Quick-Launch Strip */}
          <div className="mt-5 rounded-2xl border border-theme-border bg-theme-card p-3.5">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#008f04] dark:text-[#CCFF00]">
                All 12 AI Trading OS Tools · 1-Click Jump
              </span>
              <span className="text-[11px] text-theme-muted">Click any module below to open or focus it</span>
            </div>
            <div className="flex flex-wrap gap-1.5 text-[11px]">
              <button type="button" onClick={() => setActiveLedgerTab('COACH')} className="rounded-full border border-theme-border bg-theme-soft px-2.5 py-1 font-medium hover:border-[#CCFF00]">01 AI Coach{premium ? '' : ' · Premium'}</button>
              <Link href="/journal" className="rounded-full border border-theme-border bg-theme-soft px-2.5 py-1 font-medium hover:border-[#CCFF00]">02 Fitbit Journal</Link>
              <button type="button" onClick={() => setDeskMode('REPLAY')} className="rounded-full border border-theme-border bg-theme-soft px-2.5 py-1 font-medium hover:border-[#CCFF00]">03 Replay Mode</button>
              <button type="button" onClick={() => setActiveLedgerTab('OPEN')} className="rounded-full border border-theme-border bg-theme-soft px-2.5 py-1 font-medium hover:border-[#CCFF00]">04 Daily Challenge</button>
              <Link href="/contests" className="rounded-full border border-theme-border bg-theme-soft px-2.5 py-1 font-medium hover:border-[#CCFF00]">05 Community Battles</Link>
              <Link href="/journal" className="rounded-full border border-theme-border bg-theme-soft px-2.5 py-1 font-medium hover:border-[#CCFF00]">06 Emotion Tracker</Link>
              <button type="button" onClick={() => setActiveLedgerTab('COACH')} className="rounded-full border border-theme-border bg-theme-soft px-2.5 py-1 font-medium hover:border-[#CCFF00]">07 Mistake Detector</button>
              <button type="button" onClick={() => setDeskMode('REPLAY')} className="rounded-full border border-theme-border bg-theme-soft px-2.5 py-1 font-medium hover:border-[#CCFF00]">08 Click-Candle X-Ray</button>
              <button type="button" onClick={() => { setDeskMode('LIVE'); setOrderMode('OPTION_CUSTOM'); }} className="rounded-full border border-theme-border bg-theme-soft px-2.5 py-1 font-medium hover:border-[#CCFF00]">09 Option Chain + Payoff</button>
              <button
                type="button"
                onClick={() => {
                  if (!premium) {
                    openUpgrade('Scorecard diagnosis is a Premium ₹399/month feature.');
                    return;
                  }
                  window.open(scorecardUrl, '_blank', 'noopener,noreferrer');
                }}
                className="rounded-full border border-theme-border bg-theme-soft px-2.5 py-1 font-medium hover:border-[#CCFF00]"
              >
                10 Scorecard PNG{premium ? '' : ' · Premium'}
              </button>
              <button type="button" onClick={handleSendSelfDigest} className="rounded-full border border-theme-border bg-theme-soft px-2.5 py-1 font-medium hover:border-[#CCFF00]">11 Coach Email Digest{premium ? '' : ' · Premium'}</button>
              <button type="button" onClick={() => setLockEarlyChop(true)} className="rounded-full border border-theme-border bg-theme-soft px-2.5 py-1 font-medium hover:border-[#CCFF00]">12 Rule Lockout</button>
            </div>
          </div>
        </div>
      </section>

      {/* Main Trading + Coach Layout */}
      <section className="mx-auto max-w-7xl px-6 py-7">
        {notice && (
          <div
            className={`mb-5 flex items-center justify-between rounded-2xl border px-4 py-3 text-sm ${
              notice.type === 'ok'
                ? 'border-[#00C805]/40 bg-[#00C805]/10 text-[#008f04] dark:text-[#CCFF00]'
                : 'border-[#FF5000]/40 bg-[#FF5000]/10 text-[#e04400] dark:text-[#FF5000]'
            }`}
          >
            <span className="flex items-center gap-2 font-medium">
              <Check className="h-4 w-4 shrink-0" /> {notice.text}
            </span>
            <button type="button" onClick={() => setNotice(null)} className="text-xs opacity-70 hover:opacity-100">
              Dismiss
            </button>
          </div>
        )}

        {/* Post-Trade Emotion Check-in & Instant Mentor Debrief */}
        {(pendingEmotionTrade || latestCoachDebrief) && (
          <div className="mb-6 grid gap-4 md:grid-cols-2">
            {pendingEmotionTrade && (
              <div className="rounded-2xl border border-[#CCFF00]/40 bg-theme-card p-5">
                <p className="text-xs font-bold uppercase tracking-wider text-[#008f04] dark:text-[#CCFF00]">
                  Emotion Check-In · {pendingEmotionTrade.symbol}
                </p>
                <p className="mt-1 text-sm font-medium">
                  How did you feel executing this trade? (Correlated in your Journal)
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {EMOTION_OPTIONS.map((em) => (
                    <button
                      key={em.id}
                      type="button"
                      onClick={() => handleTagEmotion(pendingEmotionTrade, em.id)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-theme-border bg-theme-soft px-3.5 py-2 text-xs font-semibold hover:border-[#CCFF00] hover:bg-[#CCFF00]/15"
                    >
                      <span className="text-base">{em.emoji}</span> {em.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {premium && latestCoachDebrief && (
              <div className="rounded-2xl border border-theme-border bg-theme-card p-5">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#008f04] dark:text-[#CCFF00]">
                    <Brain className="h-4 w-4" /> AI Trading Coach Debrief
                  </span>
                  <span className="rh-mono rounded-full bg-theme-soft px-2.5 py-0.5 text-xs font-semibold">
                    Score {latestCoachDebrief.score}/100
                  </span>
                </div>
                <p className="mt-1.5 text-sm font-semibold">{latestCoachDebrief.headline}</p>
                <ul className="mt-2 space-y-1 text-xs text-theme-muted">
                  {latestCoachDebrief.bullets.map((b, i) => (
                    <li key={i}>• {b}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left 7 cols: Replay Controls + Interactive Candlestick + Watchlist + Positions */}
          <div className="space-y-6 lg:col-span-7">
            {/* Replay Mode Bar */}
            {deskMode === 'REPLAY' && (
              <div className="rh-surface-panel p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#008f04] dark:text-[#CCFF00]">
                      Historical Session Replay
                    </p>
                    <select
                      value={replaySessionId}
                      onChange={(e) => {
                        const nextId = e.target.value;
                        const s = REPLAY_SESSIONS.find((x) => x.id === nextId) || REPLAY_SESSIONS[0];
                        setReplaySessionId(nextId);
                        setReplayIndex(s.revealStartIndex);
                        setReplayPlaying(false);
                      }}
                      className="mt-1 rounded-xl border border-theme-border bg-theme-soft px-3 py-1.5 text-sm font-semibold text-theme-ink"
                    >
                      {REPLAY_SESSIONS.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.title}
                        </option>
                      ))}
                    </select>
                    <p className="mt-1 text-xs text-theme-muted">{activeReplaySession.hint}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setReplayPlaying((p) => !p)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#CCFF00] px-3.5 py-1.5 text-xs font-semibold text-black"
                    >
                      {replayPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                      {replayPlaying ? 'Pause' : 'Play'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setReplayIndex((i) => Math.min(activeReplaySession.candles.length - 1, i + 1))
                      }
                      className="inline-flex items-center gap-1 rounded-full border border-theme-border bg-theme-soft px-3 py-1.5 text-xs font-semibold"
                    >
                      <SkipForward className="h-3.5 w-3.5" /> +1 Candle
                    </button>
                    <button
                      type="button"
                      onClick={() => setReplaySpeedMs((ms) => (ms === 1200 ? 600 : ms === 600 ? 300 : 1200))}
                      className="rh-mono rounded-full border border-theme-border bg-theme-soft px-3 py-1.5 text-xs font-semibold"
                    >
                      {replaySpeedMs === 1200 ? '1x' : replaySpeedMs === 600 ? '2x' : '4x'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setReplayPlaying(false);
                        setReplayIndex(activeReplaySession.candles.length - 1);
                      }}
                      className="inline-flex items-center gap-1 rounded-full border border-theme-border bg-theme-soft px-3 py-1.5 text-xs font-semibold text-[#008f04] dark:text-[#CCFF00]"
                    >
                      <FastForward className="h-3.5 w-3.5" /> Reveal All
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setReplayPlaying(false);
                        setReplayIndex(activeReplaySession.revealStartIndex);
                      }}
                      className="rounded-full border border-theme-border bg-theme-soft px-3 py-1.5 text-xs text-theme-muted"
                    >
                      Restart
                    </button>
                  </div>
                </div>
                <p className="rh-mono mt-2 text-[11px] text-theme-muted">
                  Candle {replayIndex + 1}/{activeReplaySession.candles.length} · Simulated Clock: {currentReplayBar?.time} IST · Price: ₹{currentReplayBar?.close.toLocaleString('en-IN')}
                </p>
              </div>
            )}

            {/* Interactive Candlestick + VWAP + RSI + Click-a-Candle AI X-Ray */}
            <InteractiveCandleChart
              candles={deskMode === 'REPLAY' ? visibleReplayCandles : liveCandles}
              symbol={deskMode === 'REPLAY' ? activeReplaySession.symbol : selectedInstrument.symbol}
              subtitle={deskMode === 'REPLAY' ? activeReplaySession.theme : liveCandleSource}
              activeEntry={activeChartOverlayTrade ? Number(activeChartOverlayTrade.entry_price) : null}
              activeStopLoss={activeChartOverlayTrade?.stop_loss ? Number(activeChartOverlayTrade.stop_loss) : null}
              activeTarget={activeChartOverlayTrade?.target ? Number(activeChartOverlayTrade.target) : null}
            />

            {/* Watchlist (shown cleanly in Live Mode) */}
            {deskMode === 'LIVE' && (
              <div className="rh-surface-panel p-5">
                <div className="mb-3 flex items-center justify-between">
                  <div>
                    <h2 className="text-sm font-semibold uppercase tracking-wider">Indian Market Watchlist</h2>
                    <p className="text-xs text-theme-muted">
                      Click to switch chart &amp; ticket
                      {quotesUpdatedAt ? ` · ${new Date(quotesUpdatedAt).toLocaleTimeString('en-IN')}` : ''}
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

                <div className="mb-3 flex flex-wrap gap-1.5">
                  {(['FO', 'CASH', 'MCX', 'INDEX', 'ALL'] as const).map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setWatchTab(tab)}
                      className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                        watchTab === tab
                          ? 'bg-[#0d0f0d] text-white dark:bg-[#CCFF00] dark:text-black'
                          : 'bg-theme-soft text-theme-muted'
                      }`}
                    >
                      {tab === 'FO' ? 'F&O' : tab}
                    </button>
                  ))}
                </div>
                <input
                  value={watchQuery}
                  onChange={(e) => setWatchQuery(e.target.value)}
                  placeholder="Search NIFTY, RELIANCE, GOLDM, NATURALGAS..."
                  className="mb-3 w-full rounded-xl border border-theme-border bg-theme-soft px-3 py-2 text-xs text-theme-ink outline-none placeholder:text-theme-muted"
                />

                <div className="grid max-h-[28rem] grid-cols-1 gap-2 overflow-y-auto sm:grid-cols-2">
                  {filteredWatchlist.map((inst) => {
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
                        className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition ${
                          isActive
                            ? 'border-[#0d0f0d] bg-[#0d0f0d] text-white dark:border-[#CCFF00] dark:bg-[#CCFF00]/10'
                            : 'border-theme-border bg-theme-soft hover:border-theme-ink/30'
                        }`}
                      >
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-sm font-semibold">{inst.symbol}</span>
                            <span className="rounded bg-black/20 px-1.5 py-0.5 text-[10px] uppercase opacity-75">
                              {inst.exchange}
                            </span>
                          </div>
                          <p className="text-[11px] opacity-70">
                            {inst.instrumentType === 'EQUITY'
                              ? isStockFoUnderlying(inst.symbol)
                                ? `Cash · F&O lot ${stockFoLotSize(inst.symbol)}`
                                : 'Cash · CNC/MIS'
                              : `Lot ${inst.lotSize} · ${
                                  listExpiriesForUnderlying(watchlistUnderlying(inst), undefined, {
                                    weekly: false,
                                  })[0].label
                                }`}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="rh-mono text-sm font-semibold">₹{price.toLocaleString('en-IN')}</p>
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
            )}

            {/* Open Positions / Closed Ledger / Live AI Coach Tab */}
            <div className="rh-surface-panel p-5">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-theme-border pb-3">
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveLedgerTab('OPEN')}
                    className={`rounded-full px-4 py-1.5 text-xs font-semibold ${
                      activeLedgerTab === 'OPEN'
                        ? 'bg-[#0d0f0d] text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black'
                        : 'bg-theme-soft text-theme-muted'
                    }`}
                  >
                    Open ({openTrades.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveLedgerTab('CLOSED')}
                    className={`rounded-full px-4 py-1.5 text-xs font-semibold ${
                      activeLedgerTab === 'CLOSED'
                        ? 'bg-[#0d0f0d] text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black'
                        : 'bg-theme-soft text-theme-muted'
                    }`}
                  >
                    Closed ({closedTrades.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveLedgerTab('ORDERS')}
                    className={`rounded-full px-4 py-1.5 text-xs font-semibold ${
                      activeLedgerTab === 'ORDERS'
                        ? 'bg-[#0d0f0d] text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black'
                        : 'bg-theme-soft text-theme-muted'
                    }`}
                  >
                    Orders ({pendingOrders.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveLedgerTab('FUNDS')}
                    className={`rounded-full px-4 py-1.5 text-xs font-semibold ${
                      activeLedgerTab === 'FUNDS'
                        ? 'bg-[#0d0f0d] text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black'
                        : 'bg-theme-soft text-theme-muted'
                    }`}
                  >
                    Funds
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveLedgerTab('COACH')}
                    className={`inline-flex items-center gap-1 rounded-full px-4 py-1.5 text-xs font-semibold ${
                      activeLedgerTab === 'COACH'
                        ? 'bg-[#0d0f0d] text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black'
                        : 'bg-theme-soft text-theme-muted'
                    }`}
                  >
                    <Brain className="h-3.5 w-3.5" /> AI Coach Insights
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {activeLedgerTab === 'OPEN' && openTrades.some((t) => t.instrument_type === 'OPTIONS') && (
                    <button
                      type="button"
                      onClick={async () => {
                        for (const openTrade of openTrades) {
                          if (openTrade.instrument_type !== 'OPTIONS') continue;
                          const underlyingInst = findUnderlyingInstrument(openTrade.symbol);
                          const spot =
                            (underlyingInst ? quotes[underlyingInst.id]?.price ?? underlyingInst.fallbackPrice : 24350);
                          const settled = computeOptionExpirySettlement({
                            symbol: openTrade.symbol,
                            underlyingSpot: spot,
                          });
                          await handleCloseTrade(
                            openTrade,
                            settled.settlementPrice,
                            settled.isItm ? 'EXPIRY_SETTLE_ITM' : 'EXPIRY_SETTLE_OTM'
                          );
                        }
                      }}
                      className="rounded-full border border-amber-500/40 bg-amber-500/10 px-3 py-1 text-[11px] font-semibold text-amber-600 hover:bg-amber-500/20 dark:text-amber-400"
                    >
                      Settle Expiry (ITM/OTM)
                    </button>
                  )}
                  {activeLedgerTab === 'OPEN' && openTrades.length > 0 && (
                    <button
                      type="button"
                      onClick={async () => {
                        for (const openTrade of openTrades) {
                          await handleCloseTrade(openTrade, getMarkPrice(openTrade), 'MANUAL');
                        }
                      }}
                      className="rounded-full bg-[#FF5000] px-3 py-1 text-[11px] font-semibold text-white"
                    >
                      Square off all open
                    </button>
                  )}
                  {activeLedgerTab === 'OPEN' && openTrades.length > 0 && (
                    <button
                      type="button"
                      onClick={async () => {
                        for (const openTrade of openTrades) {
                          await handleCloseTrade(openTrade, getMarkPrice(openTrade), 'MIS_315_SQ_OFF');
                        }
                      }}
                      className="rounded-full border border-[#FF5000]/40 bg-[#FF5000]/10 px-3 py-1 text-[11px] font-semibold text-[#e04400] hover:bg-[#FF5000]/20 dark:text-[#FF5000]"
                    >
                      Simulate 3:15 PM MIS Square-Off
                    </button>
                  )}
                  <Link
                    href="/journal"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#008f04] hover:underline dark:text-[#CCFF00]"
                  >
                    <BookOpen className="h-3.5 w-3.5" /> Full Fitbit Journal →
                  </Link>
                </div>
              </div>
              {hasMarginShortfall && (
                <div className="mb-3 rounded-xl border border-[#FF5000]/40 bg-[#FF5000]/10 px-3.5 py-2 text-xs font-medium text-[#e04400] dark:text-[#FF5000]">
                  Margin Shock Alert: Open margin + MTM drawdown exceeds virtual capital. Square off or trim exposure.
                </div>
              )}

              {activeLedgerTab === 'OPEN' &&
                (openTrades.length === 0 ? (
                  <div className="rounded-xl bg-theme-soft px-5 py-7 text-center text-xs text-theme-muted">
                    No open positions yet — place a LONG or SHORT trade using the ticket on the right.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {openTrades.map((t) => {
                      const liveMark = getMarkPrice(t);
                      const customStr = customExitPrices[t.id];
                      const effectiveExit =
                        customStr && Number(customStr) > 0 ? Number(customStr) : liveMark;
                      const diff =
                        t.direction === 'LONG'
                          ? effectiveExit - Number(t.entry_price)
                          : Number(t.entry_price) - effectiveExit;
                      const livePnl = diff * Number(t.quantity);
                      const meta = decodeTradeNotes(t.notes);
                      return (
                        <div
                          key={t.id}
                          className="flex flex-col justify-between gap-3 rounded-xl border border-theme-border bg-theme-soft p-4 sm:flex-row sm:items-center"
                        >
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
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
                              {meta.setup && (
                                <span className="rounded-full bg-theme-card px-2 py-0.5 text-[10px] text-theme-muted">
                                  {meta.setup}
                                </span>
                              )}
                            </div>
                            <p className="rh-mono mt-1 text-xs text-theme-muted">
                              {lotsFromQuantity(Number(t.quantity), Number(t.lot_size || 1))} lot · {Number(t.quantity)} qty
                              {meta.product ? ` · ${meta.product}` : ''}
                              {meta.expiry ? ` · Exp ${meta.expiry}` : ''}
                              {' · '}Entry ₹{Number(t.entry_price).toLocaleString('en-IN')} · Mark ₹{liveMark.toLocaleString('en-IN')}
                              {t.stop_loss ? ` · SL ₹${Number(t.stop_loss).toLocaleString('en-IN')}` : ' · NO SL ⚠️'}
                              {t.target ? ` · Tgt ₹${Number(t.target).toLocaleString('en-IN')}` : ''}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
                            <div className="w-24">
                              <label className="block text-[9px] uppercase text-theme-muted">Exit Price</label>
                              <input
                                type="number"
                                step="0.5"
                                placeholder={String(liveMark)}
                                value={customStr ?? ''}
                                onChange={(e) =>
                                  setCustomExitPrices((prev) => ({ ...prev, [t.id]: e.target.value }))
                                }
                                className="w-full rounded-lg border border-theme-border bg-theme-card px-2 py-1 text-xs rh-mono"
                              />
                            </div>
                            <div className="text-right">
                              <p
                                className={`rh-mono text-sm font-semibold ${
                                  livePnl >= 0 ? 'text-[#009E04] dark:text-[#00C805]' : 'text-[#e04400] dark:text-[#FF5000]'
                                }`}
                              >
                                {formatInr(livePnl, true)}
                              </p>
                              <p className="text-[11px] text-theme-muted">Est. MTM</p>
                            </div>
                            <button
                              type="button"
                              disabled={closingId === t.id}
                              onClick={() => handleCloseTrade(t, effectiveExit, 'MANUAL')}
                              className="inline-flex items-center gap-1 rounded-full bg-[#0d0f0d] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#FF5000] dark:bg-white/10"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              {closingId === t.id ? 'Closing...' : 'Square Off'}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ))}

              {activeLedgerTab === 'CLOSED' &&
                (closedTrades.length === 0 ? (
                  <div className="rounded-xl bg-theme-soft px-5 py-7 text-center text-xs text-theme-muted">
                    No closed trades recorded yet.
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {closedTrades.map((t) => {
                      const pnl = Number(t.pnl || 0);
                      const meta = decodeTradeNotes(t.notes);
                      const emObj = EMOTION_OPTIONS.find((e) => e.id === meta.emotion);
                      return (
                        <div
                          key={t.id}
                          className="flex flex-col justify-between gap-2 rounded-xl border border-theme-border bg-theme-soft p-3.5 sm:flex-row sm:items-center"
                        >
                          <div>
                            <div className="flex flex-wrap items-center gap-2 text-sm">
                              <span className="font-semibold">{t.symbol}</span>
                              <span className="text-xs text-theme-muted">
                                {t.direction} · Qty {t.quantity}
                              </span>
                              {emObj && <span className="text-xs">{emObj.emoji} {emObj.label}</span>}
                            </div>
                            <p className="rh-mono mt-0.5 text-xs text-theme-muted">
                              ₹{Number(t.entry_price).toLocaleString('en-IN')} → ₹{Number(t.exit_price || 0).toLocaleString('en-IN')}
                            </p>
                          </div>
                          <p
                            className={`rh-mono text-base font-semibold ${
                              pnl >= 0 ? 'text-[#009E04] dark:text-[#00C805]' : 'text-[#e04400] dark:text-[#FF5000]'
                            }`}
                          >
                            {formatInr(pnl, true)}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                ))}

              {activeLedgerTab === 'ORDERS' && (
                <div className="space-y-2 text-xs">
                  {pendingOrders.length === 0 ? (
                    <p className="rounded-xl bg-theme-soft p-4 text-theme-muted">No pending LIMIT or SL orders.</p>
                  ) : (
                    pendingOrders.map((order) => (
                      <div key={order.id} className="flex items-center justify-between rounded-xl border border-theme-border bg-theme-soft px-3 py-2">
                        <div>
                          <p className="font-semibold text-theme-ink">
                            {order.side} {order.type} · {order.symbol}
                          </p>
                          <p className="text-theme-muted">
                            Qty {order.qty} · Trigger ₹{order.trigger}
                            {order.limit ? ` · Limit ₹${order.limit}` : ''}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setPendingOrders((prev) => prev.filter((item) => item.id !== order.id))}
                          className="rounded-full border border-theme-border px-2.5 py-1 text-[11px] font-semibold"
                        >
                          Cancel
                        </button>
                      </div>
                    ))
                  )}
                </div>
              )}

              {activeLedgerTab === 'FUNDS' && (
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded-xl bg-theme-soft p-3">
                    <p className="text-theme-muted">Virtual capital</p>
                    <p className="rh-mono mt-1 font-semibold">{formatInr(Number(account.virtual_balance))}</p>
                  </div>
                  <div className="rounded-xl bg-theme-soft p-3">
                    <p className="text-theme-muted">Used margin</p>
                    <p className="rh-mono mt-1 font-semibold">{formatInr(usedMargin)}</p>
                  </div>
                  <div className="rounded-xl bg-theme-soft p-3">
                    <p className="text-theme-muted">Available margin</p>
                    <p className="rh-mono mt-1 font-semibold">{formatInr(availableMargin)}</p>
                  </div>
                  <div className="rounded-xl bg-theme-soft p-3">
                    <p className="text-theme-muted">Live MTM</p>
                    <p className="rh-mono mt-1 font-semibold">{formatInr(unrealizedMtm, true)}</p>
                  </div>
                </div>
              )}

              {activeLedgerTab === 'COACH' && (
                <div className="space-y-3 text-xs">
                  {!premium ? (
                    <div className="rounded-xl bg-theme-soft p-5">
                      <p className="font-semibold text-theme-ink">AI Coach diagnosis is Premium.</p>
                      <p className="mt-2 text-theme-muted">
                        Premium reviews closed trades for 9:15–9:30 leaks, revenge entries, emotion vs P&amp;L, and go-live readiness. Free keeps the terminal, Replay, and Rule Lockout.
                      </p>
                      <button
                        type="button"
                        onClick={() => openUpgrade('Premium ₹399/month unlocks AI Coach diagnosis and weekly digest.')}
                        className="mt-3 rounded-full bg-[#CCFF00] px-4 py-1.5 text-xs font-semibold text-black"
                      >
                        Unlock AI Coach · ₹399/month
                      </button>
                    </div>
                  ) : (
                    <>
                  {closedTrades.length < 2 && (
                    <div className="rounded-xl bg-theme-soft p-5">
                      <p className="font-semibold text-theme-ink">AI Coach is live on this Premium desk.</p>
                      <p className="mt-2 text-theme-muted">
                        Close trades with SL and emotion tags. Coach will score weekday, setup, and revenge patterns from your real journal.
                      </p>
                    </div>
                  )}
                  {behaviorReport.personalizedInsights.map((ins, idx) => (
                    <div key={idx} className="flex items-start gap-2.5 rounded-xl border border-theme-border bg-theme-soft p-3.5">
                      <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#008f04] dark:text-[#CCFF00]" />
                      <p className="leading-relaxed text-theme-ink">{ins}</p>
                    </div>
                  ))}
                  <div className="grid grid-cols-3 gap-2 pt-1">
                    <div className="rounded-xl bg-theme-soft p-3">
                      <p className="text-theme-muted">Max Drawdown</p>
                      <p className="rh-mono mt-1 font-semibold">{formatInr(behaviorReport.maxDrawdownInr)} ({behaviorReport.maxDrawdownPct}%)</p>
                    </div>
                    <div className="rounded-xl bg-theme-soft p-3">
                      <p className="text-theme-muted">Avg Hold</p>
                      <p className="rh-mono mt-1 font-semibold">{behaviorReport.avgHoldMinutes} min</p>
                    </div>
                    <div className="rounded-xl bg-theme-soft p-3">
                      <p className="text-theme-muted">Revenge Trades</p>
                      <p className="rh-mono mt-1 font-semibold text-[#FF5000]">{behaviorReport.revengeTradesCount}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-theme-border bg-theme-soft p-3">
                    <div className="flex flex-wrap gap-2">
                      <a
                        href={scorecardUrl}
                        download="paperpe-discipline-scorecard.png"
                        className="rounded-full bg-[#CCFF00] px-3.5 py-1.5 text-[11px] font-semibold text-black"
                      >
                        Download Discipline Scorecard PNG
                      </a>
                      <a
                        href={scorecardUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-full border border-theme-border bg-theme-card px-3.5 py-1.5 text-[11px] font-semibold"
                      >
                        Preview Card ↗
                      </a>
                    </div>
                    <button
                      type="button"
                      disabled={digestSending}
                      onClick={handleSendSelfDigest}
                      className="rounded-full border border-theme-border bg-theme-card px-3.5 py-1.5 text-[11px] font-semibold hover:border-[#CCFF00]"
                    >
                      {digestSending ? 'Sending...' : 'Email Weekly Coach Digest'}
                    </button>
                  </div>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right 5 cols: Order Ticket + Pre-Trade Mistake Guardrails */}
          <div className="lg:col-span-5">
            <div className="mb-4 rounded-2xl border border-theme-border bg-theme-card p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#008f04] dark:text-[#CCFF00]">
                  <Brain className="h-3.5 w-3.5" /> {premium ? 'AI Coach · Premium diagnosis' : 'AI Coach · locked on Free'}
                </p>
                <button
                  type="button"
                  onClick={() => setActiveLedgerTab('COACH')}
                  className="rounded-full border border-theme-border bg-theme-soft px-2.5 py-1 text-[11px] font-semibold hover:border-[#CCFF00]"
                >
                  {premium ? 'Open insights' : 'See what Coach reviews'}
                </button>
              </div>
              {premium ? (
                <>
                  <p className="mt-2 text-xs leading-relaxed text-theme-ink">
                    {behaviorReport.personalizedInsights[0] || 'Close tagged trades and Coach will diagnose weekday, setup, emotion, and revenge patterns.'}
                  </p>
                  <p className="mt-2 text-[11px] text-theme-muted">
                    Discipline {behaviorReport.disciplineScore}/100 · weekly digest and scorecard diagnosis stay on Premium.
                  </p>
                </>
              ) : (
                <>
                  <p className="mt-2 text-xs leading-relaxed text-theme-ink">
                    Premium reviews 9:15–9:30 leaks, revenge entries, emotion vs P&amp;L, and go-live readiness after you close trades.
                  </p>
                  <button
                    type="button"
                    onClick={() => openUpgrade('Premium ₹399/month unlocks AI Coach diagnosis and weekly digest.')}
                    className="mt-3 rounded-full bg-[#CCFF00] px-3.5 py-1.5 text-[11px] font-semibold text-black"
                  >
                    Unlock AI Coach · ₹399/month
                  </button>
                </>
              )}
            </div>
            <div className="rh-surface-panel sticky top-6 p-6">
              {deskMode === 'LIVE' && (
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
                      onClick={() => {
                        setOrderMode('OPTION_CUSTOM');
                      }}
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
                    Lot {activeLotSize} · {selectedExpiry.label}
                  </span>
                </div>
              )}

              {deskMode === 'LIVE' && orderMode === 'OPTION_CUSTOM' ? (
                <>
                  <OptionChainPanel
                    symbol={
                      isOptionChainUnderlying(selectedUnderlying) ? selectedUnderlying : optionChainUnderlying
                    }
                    spotPrice={quotes[selectedInstrument.id]?.price ?? selectedInstrument.fallbackPrice}
                    onUnderlyingChange={(und) => {
                      const inst = instrumentForChainUnderlying(und);
                      if (!inst) return;
                      setSelectedId(inst.id);
                      const exp = listExpiriesForUnderlying(und, undefined, { weekly: und === 'NIFTY' })[0];
                      const spot = quotes[inst.id]?.price ?? inst.fallbackPrice;
                      const step = strikeStepForUnderlying(und, spot);
                      const atm = Math.round(spot / step) * step;
                      setSelectedExpiry(exp);
                      setOptionLotSize(lotSizeForSymbol(formatOptionSymbol(und, exp.ymd, atm, 'CE'), 65, exp.ymd));
                      setOptionSymbol(formatOptionSymbol(und, exp.ymd, atm, 'CE'));
                    }}
                    selectedOptionSymbol={optionSymbol}
                    selectedPremium={Number(optionPremium) || 100}
                    selectedSide={side}
                    selectedQty={totalQuantity}
                    expiry={selectedExpiry}
                    expiries={expiryChoices}
                    onExpiryChange={(next) => {
                      setSelectedExpiry(next);
                      const parsed = parseContractSymbol(optionSymbol);
                      if (parsed.kind === 'OPTION' && parsed.strike && parsed.optionType) {
                        const nextSymbol = formatOptionSymbol(parsed.underlying, next.ymd, parsed.strike, parsed.optionType);
                        setOptionSymbol(nextSymbol);
                        setOptionLotSize(lotSizeForSymbol(nextSymbol, optionLotSize, next.ymd));
                      }
                    }}
                    onChainMarksUpdated={(marks) => setOptionMarks((prev) => ({ ...prev, ...marks }))}
                    onSelectContract={(picked) => {
                      setOptionSymbol(picked.symbol);
                      setOptionPremium(String(picked.premium));
                      setOptionLotSize(picked.lotSize);
                    }}
                  />
                  <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-[11px] uppercase tracking-wider text-theme-muted">Option Strike</label>
                      <input
                        type="text"
                        value={optionSymbol}
                        onChange={(e) => setOptionSymbol(e.target.value)}
                        className="rh-input rh-mono text-sm"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] uppercase tracking-wider text-theme-muted">Premium (₹)</label>
                      <input
                        type="number"
                        min={0.5}
                        step="0.5"
                        value={optionPremium}
                        onChange={(e) => setOptionPremium(e.target.value)}
                        className="rh-input rh-mono text-sm"
                      />
                    </div>
                  </div>
                </>
              ) : (
                <div className="mb-4 rounded-xl border border-theme-border bg-theme-soft px-4 py-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold">{activeSymbol}</p>
                      <p className="text-[11px] text-theme-muted">
                        {deskMode === 'REPLAY'
                          ? `Replay Candle (${currentReplayBar?.time} IST)`
                          : selectedInstrument.instrumentType === 'FUTURES'
                            ? `${selectedExpiry.kind} expiry ${selectedExpiry.label} · ${selectedExpiry.daysLeft}D left · lot ${activeLotSize}`
                            : quotes[selectedInstrument.id]?.sourceLabel || 'Reference Price'}
                      </p>
                    </div>
                    <p className="rh-mono text-xl font-semibold">₹{activePrice.toLocaleString('en-IN')}</p>
                  </div>
                </div>
              )}

              {deskMode === 'LIVE' && activeInstrumentType !== 'EQUITY' && orderMode !== 'OPTION_CUSTOM' && (
                <div className="mb-4 flex flex-wrap gap-1.5">
                  {expiryChoices.map((item) => (
                    <button
                      key={item.ymd}
                      type="button"
                      onClick={() => setSelectedExpiry(item)}
                      className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                        selectedExpiry.ymd === item.ymd
                          ? 'bg-[#0d0f0d] text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black'
                          : 'bg-theme-soft text-theme-muted'
                      }`}
                    >
                      {item.label} · {item.daysLeft}D
                    </button>
                  ))}
                </div>
              )}

              <div className="mb-4 grid grid-cols-3 gap-2">
                {(activeInstrumentType === 'EQUITY' ? (['CNC', 'MIS'] as ProductType[]) : (['MIS', 'NRML'] as ProductType[])).map(
                  (p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setProductType(p)}
                      className={`rounded-full py-1.5 text-[11px] font-semibold ${
                        productType === p ? 'bg-[#0d0f0d] text-white dark:bg-[#CCFF00] dark:text-black' : 'bg-theme-soft text-theme-muted'
                      }`}
                    >
                      {p}
                    </button>
                  )
                )}
                {(['MARKET', 'LIMIT', 'SL', 'SL-M'] as OrderTicketType[]).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setOrderTicketType(t)}
                    className={`rounded-full py-1.5 text-[11px] font-semibold ${
                      orderTicketType === t ? 'bg-[#0d0f0d] text-white dark:bg-white/15 dark:text-white' : 'bg-theme-soft text-theme-muted'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>

              {(orderTicketType === 'LIMIT' || orderTicketType === 'SL') && (
                <div className="mb-4">
                  <label className="mb-1 block text-[11px] uppercase tracking-wider text-theme-muted">Limit Price</label>
                  <input
                    type="number"
                    step="0.05"
                    value={limitPriceInput}
                    onChange={(e) => setLimitPriceInput(e.target.value)}
                    placeholder={String(activePrice)}
                    className="rh-input rh-mono text-sm"
                  />
                </div>
              )}

              {(orderTicketType === 'SL' || orderTicketType === 'SL-M') && (
                <div className="mb-4">
                  <label className="mb-1 block text-[11px] uppercase tracking-wider text-theme-muted">Trigger Price</label>
                  <input
                    type="number"
                    step="0.05"
                    value={triggerPriceInput}
                    onChange={(e) => setTriggerPriceInput(e.target.value)}
                    placeholder={String(activePrice)}
                    className="rh-input rh-mono text-sm"
                  />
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
                    <span className="block text-[11px] uppercase tracking-wider text-theme-muted">Total Qty</span>
                    <span className="rh-mono text-base font-semibold">{totalQuantity.toLocaleString('en-IN')}</span>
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
                      placeholder="Recommended"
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

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-[11px] uppercase tracking-wider text-theme-muted">Setup Tag</label>
                    <select
                      value={setupTag}
                      onChange={(e) => setSetupTag(e.target.value)}
                      className="rh-input text-xs"
                    >
                      {SETUP_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] uppercase tracking-wider text-theme-muted">Candle Pattern</label>
                    <select
                      value={candlePatternTag}
                      onChange={(e) => setCandlePatternTag(e.target.value)}
                      className="rh-input text-xs"
                    >
                      {CANDLE_PATTERN_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] uppercase tracking-wider text-theme-muted">Trade Thesis</label>
                  <input
                    type="text"
                    maxLength={140}
                    placeholder="Why are you taking this setup?"
                    value={noteInput}
                    onChange={(e) => setNoteInput(e.target.value)}
                    className="rh-input text-sm"
                  />
                </div>
              </div>

              {/* Pre-Trade Mistake Guardrail Preview */}
              <div className={`mt-4 space-y-1.5 rounded-xl border p-3 text-xs ${
                preTradeAudit.length > 0
                  ? 'border-[#FF5000]/35 bg-[#FF5000]/10'
                  : 'border-theme-border bg-theme-soft'
              }`}>
                <p className={`flex items-center gap-1.5 font-semibold ${
                  preTradeAudit.length > 0 ? 'text-[#e04400] dark:text-[#FF5000]' : 'text-theme-ink'
                }`}>
                  <AlertTriangle className="h-3.5 w-3.5" /> Mistake Detector
                </p>
                {preTradeAudit.length === 0 ? (
                  <p className="text-[11px] text-theme-muted">
                    Ticket looks clean. Detector still watches missing SL, weak R:R, revenge size, and 9:15–9:30 chop.
                  </p>
                ) : (
                  preTradeAudit.slice(0, 2).map((m) => (
                    <p key={m.code} className="text-[11px] text-theme-ink">
                      • <strong>{m.title}:</strong> {m.detail}
                    </p>
                  ))
                )}
              </div>

              {/* Cost, Slippage & Margin Breakdown */}
              <div className="mt-4 space-y-2 rounded-xl border border-theme-border bg-theme-soft p-3.5 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-theme-border pb-2">
                  <label className="flex cursor-pointer items-center gap-1.5 text-[11px] font-semibold text-theme-ink">
                    <input
                      type="checkbox"
                      checked={realisticMode}
                      onChange={(e) => setRealisticMode(e.target.checked)}
                      className="accent-[#CCFF00]"
                    />
                    Realism Engine (Slippage + Depth)
                  </label>
                  <span className={`text-[11px] font-semibold ${expiryDayMode ? 'text-[#e04400] dark:text-[#FF5000]' : 'text-theme-muted'}`}>
                    {expiryDayMode ? 'Expiry day · +25% ELM / wider spreads' : `${selectedExpiry.daysLeft}D to ${selectedExpiry.label} expiry`}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-theme-muted">Simulated Fill Price</span>
                  <span className="rh-mono font-semibold text-theme-ink">
                    ₹{effectiveEntryPrice.toLocaleString('en-IN')}
                    {realisticMode && executionSim.slippagePerUnit > 0
                      ? ` (${side === 'BUY' ? '+' : '-'}₹${executionSim.slippagePerUnit} slip)`
                      : ''}
                  </span>
                </div>
                {realisticMode && executionSim.slippageCostInr > 0 && (
                  <div className="flex justify-between">
                    <span className="text-theme-muted">Est. Entry Slippage Impact</span>
                    <span className="rh-mono text-[#e04400] dark:text-[#FF5000]">
                      -₹{executionSim.slippageCostInr.toFixed(2)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-theme-muted">
                    Required Margin{side === 'SELL' && activeInstrumentType === 'OPTIONS' ? ' (Short SPAN)' : ''}
                  </span>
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
                    <span
                      className={`rh-mono font-semibold ${
                        riskReward >= 1.5 ? 'text-[#00C805]' : 'text-[#FF5000]'
                      }`}
                    >
                      1 : {riskReward}
                    </span>
                  </div>
                )}
                {executionSim.liquidityNote && (
                  <p className="rounded-lg bg-[#FF5000]/10 px-2.5 py-1.5 text-[11px] font-medium text-[#e04400] dark:text-[#FF5000]">
                    {executionSim.liquidityNote}
                  </p>
                )}
                {expiryDayMode && activeInstrumentType === 'OPTIONS' && (
                  <p className="text-[11px] text-theme-muted">
                    0DTE Expiry Caution: gamma swings &amp; wider spreads active; avoid holding ITM options into 3:30 PM physical/STT risk.
                  </p>
                )}
              </div>

              {/* Personal Rule Lockout Guardrails */}
              <div className="mt-4 rounded-xl border border-theme-border bg-theme-soft p-3 text-xs">
                <p className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-theme-ink">
                  <ShieldAlert className="h-3.5 w-3.5 text-[#008f04] dark:text-[#CCFF00]" /> Rule Lockout Guardrails
                </p>
                <div className="space-y-1.5 text-[11px]">
                  <label className="flex cursor-pointer items-center justify-between gap-2">
                    <span className="text-theme-muted">Block 09:15–09:30 AM opening chop</span>
                    <input
                      type="checkbox"
                      checked={lockEarlyChop}
                      onChange={(e) => setLockEarlyChop(e.target.checked)}
                      className="accent-[#CCFF00]"
                    />
                  </label>
                  <label className="flex cursor-pointer items-center justify-between gap-2">
                    <span className="text-theme-muted">Enforce 15m revenge cooldown after loss</span>
                    <input
                      type="checkbox"
                      checked={lockRevengeCooldown}
                      onChange={(e) => setLockRevengeCooldown(e.target.checked)}
                      className="accent-[#CCFF00]"
                    />
                  </label>
                  <label className="flex cursor-pointer items-center justify-between gap-2">
                    <span className="text-theme-muted">Require Stop-Loss &amp; ≥ 1:1.5 R:R</span>
                    <input
                      type="checkbox"
                      checked={lockRequireStrictRisk}
                      onChange={(e) => setLockRequireStrictRisk(e.target.checked)}
                      className="accent-[#CCFF00]"
                    />
                  </label>
                </div>
              </div>

              {activeLockoutReason && (
                <div className="mt-3 rounded-xl border border-[#FF5000]/45 bg-[#FF5000]/15 px-3.5 py-2.5 text-xs font-semibold text-[#e04400] dark:text-[#FF5000]">
                  {activeLockoutReason}
                </div>
              )}

              <button
                type="button"
                disabled={submitting || Boolean(activeLockoutReason)}
                onClick={handlePlaceOrder}
                className="rh-pill-dark mt-4 w-full py-3.5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting
                  ? 'Executing...'
                  : fbUser && isAccountWipedOut(Number(account.virtual_balance), availableMargin)
                      ? premium
                        ? 'Book wiped out · Refill ₹10L'
                        : 'Book wiped out · Buy Premium'
                      : activeLockoutReason
                        ? 'Order Locked by Your Rule'
                        : `${deskMode === 'REPLAY' ? 'Replay ' : ''}${productType} ${orderTicketType} ${side} · ${lotsOrShares} ${
                            activeInstrumentType === 'EQUITY' ? 'sh' : `lot${lotsOrShares > 1 ? 's' : ''}`
                          } · ${totalQuantity.toLocaleString('en-IN')} qty`}
              </button>

              <div className="mt-4 flex flex-wrap justify-between gap-2 text-[11px] text-theme-muted">
                <Link href="/journal" className="hover:text-theme-ink hover:underline">
                  Fitbit Journal →
                </Link>
                <Link href="/analytics" className="hover:text-theme-ink hover:underline">
                  Edge Analytics →
                </Link>
                <Link href="/contests" className="inline-flex items-center gap-1 hover:text-theme-ink hover:underline">
                  <Trophy className="h-3 w-3" /> Community Battles →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
      <DeskUpgradeModal
        open={upgradeOpen}
        reason={upgradeReason}
        userName={fbUser?.displayName}
        userEmail={fbUser?.email}
        onClose={() => setUpgradeOpen(false)}
      />
    </div>
  );
}
