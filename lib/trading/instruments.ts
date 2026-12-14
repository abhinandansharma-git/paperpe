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
}): number {
  const spec = TRADE_INSTRUMENTS.find((item) => item.symbol === params.symbol);
  if (params.instrumentType === 'OPTIONS') {
    return Number((params.price * params.totalUnits).toFixed(2));
  }
  const marginPct = spec?.marginPct ?? (params.instrumentType === 'EQUITY' ? 0.25 : 0.15);
  return Number((params.price * params.totalUnits * marginPct).toFixed(2));
}
