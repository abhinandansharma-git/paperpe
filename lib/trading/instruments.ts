export type InstrumentType = 'FUTURES' | 'OPTIONS' | 'EQUITY';
export type ExchangeType = 'NSE' | 'MCX';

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
  fxAdjusted?: 'GOLDM_10G' | 'CRUDE_BBL';
  fallbackPrice: number;
  tickSize: number;
}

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
    id: 'GOLDM_FUT',
    symbol: 'GOLDM MCX FUT',
    shortName: 'GOLD MINI (10g)',
    exchange: 'MCX',
    instrumentType: 'FUTURES',
    lotSize: 10,
    unitLabel: 'lot (100g)',
    marginPct: 0.10,
    yahooSymbol: 'GC=F',
    fxAdjusted: 'GOLDM_10G',
    fallbackPrice: 78450,
    tickSize: 1,
  },
  {
    id: 'CRUDEOILM_FUT',
    symbol: 'CRUDEOILM MCX FUT',
    shortName: 'CRUDE MINI (10 bbl)',
    exchange: 'MCX',
    instrumentType: 'FUTURES',
    lotSize: 10,
    unitLabel: 'lot (10 bbl)',
    marginPct: 0.14,
    yahooSymbol: 'CL=F',
    fxAdjusted: 'CRUDE_BBL',
    fallbackPrice: 6250,
    tickSize: 1,
  },
  {
    id: 'RELIANCE_EQ',
    symbol: 'RELIANCE',
    shortName: 'Reliance Ind',
    exchange: 'NSE',
    instrumentType: 'EQUITY',
    lotSize: 1,
    unitLabel: 'share',
    marginPct: 0.25,
    yahooSymbol: 'RELIANCE.NS',
    fallbackPrice: 1280,
    tickSize: 0.05,
  },
  {
    id: 'HDFCBANK_EQ',
    symbol: 'HDFCBANK',
    shortName: 'HDFC Bank',
    exchange: 'NSE',
    instrumentType: 'EQUITY',
    lotSize: 1,
    unitLabel: 'share',
    marginPct: 0.25,
    yahooSymbol: 'HDFCBANK.NS',
    fallbackPrice: 1740,
    tickSize: 0.05,
  },
  {
    id: 'TCS_EQ',
    symbol: 'TCS',
    shortName: 'TCS Ltd',
    exchange: 'NSE',
    instrumentType: 'EQUITY',
    lotSize: 1,
    unitLabel: 'share',
    marginPct: 0.25,
    yahooSymbol: 'TCS.NS',
    fallbackPrice: 4120,
    tickSize: 0.05,
  },
  {
    id: 'INFY_EQ',
    symbol: 'INFY',
    shortName: 'Infosys',
    exchange: 'NSE',
    instrumentType: 'EQUITY',
    lotSize: 1,
    unitLabel: 'share',
    marginPct: 0.25,
    yahooSymbol: 'INFY.NS',
    fallbackPrice: 1880,
    tickSize: 0.05,
  },
  {
    id: 'ICICIBANK_EQ',
    symbol: 'ICICIBANK',
    shortName: 'ICICI Bank',
    exchange: 'NSE',
    instrumentType: 'EQUITY',
    lotSize: 1,
    unitLabel: 'share',
    marginPct: 0.25,
    yahooSymbol: 'ICICIBANK.NS',
    fallbackPrice: 1295,
    tickSize: 0.05,
  },
  {
    id: 'SBIN_EQ',
    symbol: 'SBIN',
    shortName: 'State Bank of India',
    exchange: 'NSE',
    instrumentType: 'EQUITY',
    lotSize: 1,
    unitLabel: 'share',
    marginPct: 0.25,
    yahooSymbol: 'SBIN.NS',
    fallbackPrice: 830,
    tickSize: 0.05,
  },
  {
    id: 'BHARTIARTL_EQ',
    symbol: 'BHARTIARTL',
    shortName: 'Bharti Airtel',
    exchange: 'NSE',
    instrumentType: 'EQUITY',
    lotSize: 1,
    unitLabel: 'share',
    marginPct: 0.25,
    yahooSymbol: 'BHARTIARTL.NS',
    fallbackPrice: 1620,
    tickSize: 0.05,
  },
  {
    id: 'AXISBANK_EQ',
    symbol: 'AXISBANK',
    shortName: 'Axis Bank',
    exchange: 'NSE',
    instrumentType: 'EQUITY',
    lotSize: 1,
    unitLabel: 'share',
    marginPct: 0.25,
    yahooSymbol: 'AXISBANK.NS',
    fallbackPrice: 1150,
    tickSize: 0.05,
  },
  {
    id: 'LT_EQ',
    symbol: 'LT',
    shortName: 'Larsen & Toubro',
    exchange: 'NSE',
    instrumentType: 'EQUITY',
    lotSize: 1,
    unitLabel: 'share',
    marginPct: 0.25,
    yahooSymbol: 'LT.NS',
    fallbackPrice: 3640,
    tickSize: 0.05,
  },
  {
    id: 'ITC_EQ',
    symbol: 'ITC',
    shortName: 'ITC Ltd',
    exchange: 'NSE',
    instrumentType: 'EQUITY',
    lotSize: 1,
    unitLabel: 'share',
    marginPct: 0.25,
    yahooSymbol: 'ITC.NS',
    fallbackPrice: 470,
    tickSize: 0.05,
  },
];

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
  const upper = symbol.toUpperCase();
  if (upper.includes('GOLD') || upper.includes('SILVER') || upper.includes('CRUDE') || upper.includes('MCX')) {
    return 'MCX';
  }
  return 'NSE';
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
  const spec = TRADE_INSTRUMENTS.find((item) => item.symbol === params.symbol);
  const expiryBuffer = params.expiryDayMode ? 1.25 : 1;

  if (params.instrumentType === 'OPTIONS') {
    if (params.direction === 'SHORT') {
      const lotUnits = Math.max(1, params.lotSize || spec?.lotSize || 65);
      const lots = Math.max(1, Math.ceil(params.totalUnits / lotUnits));
      const underlyingSpot = params.spotPrice && params.spotPrice > 0 ? params.spotPrice : params.price * 150;
      const spanProxy = underlyingSpot * params.totalUnits * 0.14;
      return Number((Math.max(spanProxy, lots * 110_000) * expiryBuffer).toFixed(2));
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

  const spec = TRADE_INSTRUMENTS.find((item) => item.symbol === symbol);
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
  return istWeekday === 'Thu';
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
  const upper = params.symbol.trim().toUpperCase();
  const match = upper.match(/([A-Z]+)\s+(\d+(?:\.\d+)?)\s+(CE|PE)\b/);
  if (!match) {
    return {
      isOption: false,
      underlying: upper,
      strike: null,
      optionType: null,
      intrinsicValue: params.underlyingSpot,
      settlementPrice: Math.max(0.05, Number(params.underlyingSpot.toFixed(2))),
      isItm: false,
    };
  }

  const underlying = match[1];
  const strike = Number(match[2]);
  const optionType = match[3] as 'CE' | 'PE';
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
