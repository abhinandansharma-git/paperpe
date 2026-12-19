import {
  INDEX_LOT_SIZE,
  MCX_FO_UNDERLYINGS,
  MCX_LOT_SIZE,
  STOCK_FO_META,
  STOCK_FO_UNDERLYINGS,
  instrumentIdForUnderlying,
  isMcxUnderlying,
  isStockFoUnderlying,
  parseContractSymbol,
  resolveUnderlyingKey,
  stockFoLotSize,
  type McxUnderlying,
} from './contracts';

export type InstrumentType = 'FUTURES' | 'OPTIONS' | 'EQUITY';
export type ExchangeType = 'NSE' | 'MCX';
export type FxAdjustKind = 'GOLD_10G' | 'GOLDM_10G' | 'SILVER_KG' | 'CRUDE_BBL' | 'NATGAS_MMBTU';

export interface TradeInstrumentSpec {
  id: string;
  symbol: string;
  shortName: string;
  exchange: ExchangeType;
  instrumentType: InstrumentType;
  lotSize: number;
  unitLabel: string;
  marginPct: number;
  yahooSymbol: string;
  fxAdjusted?: FxAdjustKind;
  fallbackPrice: number;
  tickSize: number;
}

export function applyFxAdjustment(kind: FxAdjustKind | undefined, usdPrice: number, fxRate: number): number {
  if (!kind) return usdPrice;
  if (kind === 'GOLD_10G' || kind === 'GOLDM_10G') return (usdPrice * fxRate) / 31.1034768 * 10;
  if (kind === 'SILVER_KG') return usdPrice * fxRate * 32.1507466;
  return usdPrice * fxRate;
}

const MCX_SPECS: Record<
  McxUnderlying,
  { shortName: string; unitLabel: string; yahooSymbol: string; fxAdjusted: FxAdjustKind; fallbackPrice: number }
> = {
  GOLD: {
    shortName: 'GOLD (1 kg)',
    unitLabel: 'lot (1 kg)',
    yahooSymbol: 'GC=F',
    fxAdjusted: 'GOLD_10G',
    fallbackPrice: 99850,
  },
  GOLDM: {
    shortName: 'GOLD MINI (10g)',
    unitLabel: 'lot (100g)',
    yahooSymbol: 'GC=F',
    fxAdjusted: 'GOLD_10G',
    fallbackPrice: 99850,
  },
  SILVER: {
    shortName: 'SILVER (30 kg)',
    unitLabel: 'lot (30 kg)',
    yahooSymbol: 'SI=F',
    fxAdjusted: 'SILVER_KG',
    fallbackPrice: 117200,
  },
  SILVERM: {
    shortName: 'SILVER MINI (5 kg)',
    unitLabel: 'lot (5 kg)',
    yahooSymbol: 'SI=F',
    fxAdjusted: 'SILVER_KG',
    fallbackPrice: 117200,
  },
  CRUDEOIL: {
    shortName: 'CRUDE OIL (100 bbl)',
    unitLabel: 'lot (100 bbl)',
    yahooSymbol: 'CL=F',
    fxAdjusted: 'CRUDE_BBL',
    fallbackPrice: 6820,
  },
  CRUDEOILM: {
    shortName: 'CRUDE MINI (10 bbl)',
    unitLabel: 'lot (10 bbl)',
    yahooSymbol: 'CL=F',
    fxAdjusted: 'CRUDE_BBL',
    fallbackPrice: 6820,
  },
  NATURALGAS: {
    shortName: 'NATURAL GAS (1250)',
    unitLabel: 'lot (1250 mmBtu)',
    yahooSymbol: 'NG=F',
    fxAdjusted: 'NATGAS_MMBTU',
    fallbackPrice: 302,
  },
  NATGASMINI: {
    shortName: 'NAT GAS MINI (250)',
    unitLabel: 'lot (250 mmBtu)',
    yahooSymbol: 'NG=F',
    fxAdjusted: 'NATGAS_MMBTU',
    fallbackPrice: 302,
  },
};

export const DEFAULT_VIRTUAL_CAPITAL = 1_000_000;

export const TRADE_INSTRUMENTS: TradeInstrumentSpec[] = [
  {
    id: 'NIFTY_FUT',
    symbol: 'NIFTY FUT',
    shortName: 'NIFTY 50',
    exchange: 'NSE',
    instrumentType: 'FUTURES',
    lotSize: 65,
    unitLabel: 'lot (65 qty)',
    marginPct: 0.14,
    yahooSymbol: '^NSEI',
    fallbackPrice: 24350,
    tickSize: 0.05,
  },
  {
    id: 'BANKNIFTY_FUT',
    symbol: 'BANKNIFTY FUT',
    shortName: 'BANK NIFTY',
    exchange: 'NSE',
    instrumentType: 'FUTURES',
    lotSize: 30,
    unitLabel: 'lot (30 qty)',
    marginPct: 0.15,
    yahooSymbol: '^NSEBANK',
    fallbackPrice: 52180,
    tickSize: 0.05,
  },
  {
    id: 'FINNIFTY_FUT',
    symbol: 'FINNIFTY FUT',
    shortName: 'FIN NIFTY',
    exchange: 'NSE',
    instrumentType: 'FUTURES',
    lotSize: 60,
    unitLabel: 'lot (60 qty)',
    marginPct: 0.14,
    yahooSymbol: 'NIFTY_FIN_SERVICE.NS',
    fallbackPrice: 24100,
    tickSize: 0.05,
  },
  {
    id: 'MIDCPNIFTY_FUT',
    symbol: 'MIDCPNIFTY FUT',
    shortName: 'MIDCAP SELECT',
    exchange: 'NSE',
    instrumentType: 'FUTURES',
    lotSize: INDEX_LOT_SIZE.MIDCPNIFTY,
    unitLabel: `lot (${INDEX_LOT_SIZE.MIDCPNIFTY} qty)`,
    marginPct: 0.15,
    yahooSymbol: 'NIFTY_MID_SELECT.NS',
    fallbackPrice: 14635,
    tickSize: 0.05,
  },
  {
    id: 'NIFTYNXT50_FUT',
    symbol: 'NIFTYNXT50 FUT',
    shortName: 'NIFTY NEXT 50',
    exchange: 'NSE',
    instrumentType: 'FUTURES',
    lotSize: INDEX_LOT_SIZE.NIFTYNXT50,
    unitLabel: `lot (${INDEX_LOT_SIZE.NIFTYNXT50} qty)`,
    marginPct: 0.14,
    yahooSymbol: '^NSMIDCP',
    fallbackPrice: 73045,
    tickSize: 0.05,
  },
  ...MCX_FO_UNDERLYINGS.map((symbol) => {
    const spec = MCX_SPECS[symbol];
    const lot = MCX_LOT_SIZE[symbol];
    return {
      id: `${symbol}_FUT`,
      symbol: `${symbol} MCX FUT`,
      shortName: spec.shortName,
      exchange: 'MCX' as const,
      instrumentType: 'FUTURES' as const,
      lotSize: lot,
      unitLabel: spec.unitLabel,
      marginPct: symbol.includes('CRUDE') || symbol.includes('GAS') ? 0.14 : 0.1,
      yahooSymbol: spec.yahooSymbol,
      fxAdjusted: spec.fxAdjusted,
      fallbackPrice: spec.fallbackPrice,
      tickSize: 1,
    };
  }),
  ...STOCK_FO_UNDERLYINGS.map((symbol) => ({
    id: `${instrumentIdForUnderlying(symbol)}_EQ`,
    symbol,
    shortName: STOCK_FO_META[symbol].name,
    exchange: 'NSE' as const,
    instrumentType: 'EQUITY' as const,
    lotSize: 1,
    unitLabel: 'share',
    marginPct: 0.25,
    yahooSymbol: `${symbol}.NS`,
    fallbackPrice: STOCK_FO_META[symbol].fallbackPrice,
    tickSize: 0.05,
  })),
  ...STOCK_FO_UNDERLYINGS.map((symbol) => {
    const lot = stockFoLotSize(symbol);
    return {
      id: `${instrumentIdForUnderlying(symbol)}_FUT`,
      symbol: `${symbol} FUT`,
      shortName: `${STOCK_FO_META[symbol].name} FUT`,
      exchange: 'NSE' as const,
      instrumentType: 'FUTURES' as const,
      lotSize: lot,
      unitLabel: `lot (${lot} qty)`,
      marginPct: 0.18,
      yahooSymbol: `${symbol}.NS`,
      fallbackPrice: STOCK_FO_META[symbol].fallbackPrice,
      tickSize: 0.05,
    };
  }),
];

export function foLotForUnderlying(symbol: string, expiryYmd?: string | null): number {
  return stockFoLotSize(symbol, expiryYmd);
}

export interface ChargeBreakdown {
  brokerage: number;
  sttOrCtt: number;
  exchangeAndRegulatory: number;
  gst: number;
  stampDuty: number;
  total: number;
}

/** Estimate realistic Indian discount-broker round-trip charges (entry + exit). */
export function calculateRoundTripCharges(params: {
  notionalEntry: number;
  notionalExit: number;
  exchange: ExchangeType;
  instrumentType: InstrumentType;
}): ChargeBreakdown {
  const { notionalEntry, notionalExit, exchange, instrumentType } = params;
  const totalTurnover = Math.max(0, notionalEntry) + Math.max(0, notionalExit);
  const sellTurnover = Math.max(0, notionalExit);

  // ₹20 per executed order (entry + exit = ₹40), capped at 0.03% per side for tiny equity trades
  const entryBrok = Math.min(20, notionalEntry * 0.0003 + 1e-6);
  const exitBrok = Math.min(20, notionalExit * 0.0003 + 1e-6);
  const brokerage = Number((instrumentType === 'EQUITY' ? entryBrok + exitBrok : 40).toFixed(2));

  // Statutory STT/CTT rates
  const sttRate =
    exchange === 'MCX'
      ? 0.0001
      : instrumentType === 'OPTIONS'
        ? 0.001
        : instrumentType === 'FUTURES'
          ? 0.0002
          : 0.00025;
  const sttOrCtt = Number((sellTurnover * sttRate).toFixed(2));

  const txnRate = exchange === 'MCX' ? 0.000026 : instrumentType === 'OPTIONS' ? 0.00035 : 0.00003;
  const exchangeAndRegulatory = Number((totalTurnover * (txnRate + 0.000001)).toFixed(2));
  const gst = Number(((brokerage + exchangeAndRegulatory) * 0.18).toFixed(2));
  const stampDuty = Number((Math.max(0, notionalEntry) * (instrumentType === 'OPTIONS' ? 0.00003 : 0.00002)).toFixed(2));
  const total = Number((brokerage + sttOrCtt + exchangeAndRegulatory + gst + stampDuty).toFixed(2));

  return { brokerage, sttOrCtt, exchangeAndRegulatory, gst, stampDuty, total };
}

export function inferExchangeFromSymbol(symbol: string): ExchangeType {
  const key = resolveUnderlyingKey(symbol);
  if (isMcxUnderlying(key) || symbol.toUpperCase().includes('MCX')) return 'MCX';
  return 'NSE';
}

export function findInstrumentSpec(symbol: string): TradeInstrumentSpec | undefined {
  const exact = TRADE_INSTRUMENTS.find((item) => item.symbol === symbol);
  if (exact) return exact;
  const parsed = parseContractSymbol(symbol);
  const key = parsed.underlying;
  return (
    TRADE_INSTRUMENTS.find((item) => item.symbol === `${key} MCX FUT`) ||
    TRADE_INSTRUMENTS.find((item) => item.symbol === `${key} FUT`) ||
    TRADE_INSTRUMENTS.find((item) => item.symbol === key) ||
    TRADE_INSTRUMENTS.find((item) => item.id === `${instrumentIdForUnderlying(key)}_FUT`)
  );
}

export function findSpotInstrument(underlying: string): TradeInstrumentSpec | undefined {
  const key = underlying.toUpperCase();
  if (key === 'NIFTY') return TRADE_INSTRUMENTS.find((item) => item.id === 'NIFTY_FUT');
  if (key === 'BANKNIFTY') return TRADE_INSTRUMENTS.find((item) => item.id === 'BANKNIFTY_FUT');
  if (key === 'FINNIFTY') return TRADE_INSTRUMENTS.find((item) => item.id === 'FINNIFTY_FUT');
  if (key === 'MIDCPNIFTY') return TRADE_INSTRUMENTS.find((item) => item.id === 'MIDCPNIFTY_FUT');
  if (key === 'NIFTYNXT50') return TRADE_INSTRUMENTS.find((item) => item.id === 'NIFTYNXT50_FUT');
  return (
    TRADE_INSTRUMENTS.find((item) => item.symbol === key) ||
    TRADE_INSTRUMENTS.find((item) => item.symbol === `${key} MCX FUT`) ||
    TRADE_INSTRUMENTS.find((item) => item.symbol === `${key} FUT`)
  );
}

export function estimateMarginRequired(params: {
  instrumentType: InstrumentType;
  symbol: string;
  price: number;
  totalUnits: number;
  direction?: 'LONG' | 'SHORT';
  lotSize?: number;
  spotPrice?: number;
  expiryDayMode?: boolean;
}): number {
  const spec = findInstrumentSpec(params.symbol);
  const expiryBuffer = params.expiryDayMode ? 1.25 : 1;

  if (params.instrumentType === 'OPTIONS') {
    if (params.direction === 'SHORT') {
      const lotUnits = Math.max(1, params.lotSize || spec?.lotSize || 65);
      const lots = Math.max(1, Math.ceil(params.totalUnits / lotUnits));
      const stockOption = isStockFoUnderlying(resolveUnderlyingKey(params.symbol));
      const mcxOption = isMcxUnderlying(resolveUnderlyingKey(params.symbol));
      const underlyingSpot =
        params.spotPrice && params.spotPrice > 0
          ? params.spotPrice
          : stockOption || mcxOption
            ? spec?.fallbackPrice || params.price * 20
            : params.price * 150;
      const spanProxy = underlyingSpot * params.totalUnits * (stockOption || mcxOption ? 0.22 : 0.14);
      const floor = stockOption || mcxOption ? lots * underlyingSpot * lotUnits * 0.18 : lots * 110_000;
      return Number((Math.max(spanProxy, floor) * expiryBuffer).toFixed(2));
    }
    return Number((params.price * params.totalUnits).toFixed(2));
  }

  const marginPct = spec?.marginPct ?? (params.instrumentType === 'EQUITY' ? 0.25 : 0.15);
  return Number((params.price * params.totalUnits * marginPct * expiryBuffer).toFixed(2));
}

export interface ExecutionSimulation {
  signalPrice: number;
  fillPrice: number;
  slippagePerUnit: number;
  slippageCostInr: number;
  requestedUnits: number;
  executedUnits: number;
  partialFillApplied: boolean;
  liquidityNote: string | null;
}

/**
 * Deterministic microstructure slippage & market-depth simulator for realistic paper fills.
 * Applies adverse bid-ask spread + multi-lot impact + optional expiry-day widening and depth caps.
 */
export function simulateOrderExecution(params: {
  signalPrice: number;
  side: 'BUY' | 'SELL';
  instrumentType: InstrumentType;
  symbol: string;
  requestedUnits: number;
  lotSize: number;
  realisticMode: boolean;
  expiryDayMode?: boolean;
}): ExecutionSimulation {
  const {
    signalPrice,
    side,
    instrumentType,
    symbol,
    requestedUnits,
    lotSize,
    realisticMode,
    expiryDayMode = false,
  } = params;

  const safeLots = Math.max(1, Math.round(requestedUnits / Math.max(1, lotSize)));
  if (!realisticMode || signalPrice <= 0) {
    return {
      signalPrice,
      fillPrice: Number(signalPrice.toFixed(2)),
      slippagePerUnit: 0,
      slippageCostInr: 0,
      requestedUnits,
      executedUnits: requestedUnits,
      partialFillApplied: false,
      liquidityNote: null,
    };
  }

  const spec = findInstrumentSpec(symbol);
  const tick = spec?.tickSize ?? 0.05;

  // Enforce realistic order-book depth cap on extreme single-clip retail market orders
  const maxLiquidLots = instrumentType === 'OPTIONS' ? 20 : instrumentType === 'FUTURES' ? 12 : 5000;
  const partialFillApplied = safeLots > maxLiquidLots;
  const executedUnits = partialFillApplied ? maxLiquidLots * Math.max(1, lotSize) : requestedUnits;

  const baseBps =
    instrumentType === 'OPTIONS'
      ? signalPrice < 35
        ? 0.012
        : 0.0055
      : instrumentType === 'EQUITY'
        ? 0.0003
        : 0.0002;
  const sizeImpactBps = Math.max(0, safeLots - 3) * (instrumentType === 'OPTIONS' ? 0.0008 : 0.00004);
  const expiryMult = expiryDayMode ? 1.6 : 1;

  const rawSlip = Math.max(
    tick,
    signalPrice * (baseBps + sizeImpactBps) * expiryMult
  );
  const slippagePerUnit = Number((Math.round(rawSlip / tick) * tick).toFixed(2));
  const fillPriceRaw =
    side === 'BUY' ? signalPrice + slippagePerUnit : Math.max(tick, signalPrice - slippagePerUnit);
  const fillPrice = Number(fillPriceRaw.toFixed(2));
  const slippageCostInr = Number((Math.abs(fillPrice - signalPrice) * executedUnits).toFixed(2));

  const liquidityNote = partialFillApplied
    ? `Partial fill cap: top-of-book filled ${maxLiquidLots} of ${safeLots} lots (${executedUnits} qty) to model liquidity limits.`
    : null;

  return {
    signalPrice: Number(signalPrice.toFixed(2)),
    fillPrice,
    slippagePerUnit,
    slippageCostInr,
    requestedUnits,
    executedUnits,
    partialFillApplied,
    liquidityNote,
  };
}

export function isIstThursdayOrExpiryWindow(): boolean {
  const istWeekday = new Date().toLocaleDateString('en-US', {
    timeZone: 'Asia/Kolkata',
    weekday: 'short',
  });
  return istWeekday === 'Tue';
}

export function isNseIndexExpiryWeekday(): boolean {
  return isIstThursdayOrExpiryWindow();
}

export interface ExpirySettlementResult {
  isOption: boolean;
  underlying: string;
  strike: number | null;
  optionType: 'CE' | 'PE' | null;
  intrinsicValue: number;
  settlementPrice: number;
  isItm: boolean;
}

/**
 * Parse strike & option leg (`NIFTY 25900 CE`) and compute ITM/OTM expiry settlement price
 * against the underlying spot price. OTM settles at ₹0.05 minimum tick floor (worthless).
 */
export function computeOptionExpirySettlement(params: {
  symbol: string;
  underlyingSpot: number;
}): ExpirySettlementResult {
  const parsed = parseContractSymbol(params.symbol);
  if (parsed.kind !== 'OPTION' || parsed.strike == null || !parsed.optionType) {
    return {
      isOption: false,
      underlying: parsed.underlying,
      strike: null,
      optionType: null,
      intrinsicValue: params.underlyingSpot,
      settlementPrice: Math.max(0.05, Number(params.underlyingSpot.toFixed(2))),
      isItm: false,
    };
  }

  const underlying = parsed.underlying;
  const strike = parsed.strike;
  const optionType = parsed.optionType;
  const spot = Math.max(0, Number(params.underlyingSpot || 0));

  const intrinsic =
    optionType === 'CE' ? Math.max(0, spot - strike) : Math.max(0, strike - spot);
  const isItm = intrinsic > 0;
  const settlementPrice = Number(Math.max(0.05, intrinsic).toFixed(2));

  return {
    isOption: true,
    underlying,
    strike,
    optionType,
    intrinsicValue: Number(intrinsic.toFixed(2)),
    settlementPrice,
    isItm,
  };
}
