import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export interface ScreenerRow {
  symbol: string;
  yahooSymbol: string;
  sector: string;
  quoteId?: string;
  price: number;
  change: number;
  volume: string;
  rsi: number;
  macd: 'Buy' | 'Neutral' | 'Sell';
  signal: 'Strong Buy' | 'Bullish' | 'Neutral' | 'Bearish';
  liveComputed: boolean;
}

const SCREENER_UNIVERSE: {
  symbol: string;
  yahooSymbol: string;
  sector: string;
  quoteId?: string;
  fallbackPrice: number;
}[] = [
  { symbol: 'RELIANCE', yahooSymbol: 'RELIANCE.NS', sector: 'Energy', quoteId: 'RELIANCE_EQ', fallbackPrice: 1280 },
  { symbol: 'TCS', yahooSymbol: 'TCS.NS', sector: 'IT', quoteId: 'TCS_EQ', fallbackPrice: 4120 },
  { symbol: 'HDFCBANK', yahooSymbol: 'HDFCBANK.NS', sector: 'Banking', quoteId: 'HDFCBANK_EQ', fallbackPrice: 1740 },
  { symbol: 'INFY', yahooSymbol: 'INFY.NS', sector: 'IT', quoteId: 'INFY_EQ', fallbackPrice: 1880 },
  { symbol: 'ICICIBANK', yahooSymbol: 'ICICIBANK.NS', sector: 'Banking', quoteId: 'ICICIBANK_EQ', fallbackPrice: 1295 },
  { symbol: 'SBIN', yahooSymbol: 'SBIN.NS', sector: 'Banking', quoteId: 'SBIN_EQ', fallbackPrice: 830 },
  { symbol: 'BHARTIARTL', yahooSymbol: 'BHARTIARTL.NS', sector: 'Telecom', quoteId: 'BHARTIARTL_EQ', fallbackPrice: 1620 },
  { symbol: 'AXISBANK', yahooSymbol: 'AXISBANK.NS', sector: 'Banking', quoteId: 'AXISBANK_EQ', fallbackPrice: 1150 },
  { symbol: 'LT', yahooSymbol: 'LT.NS', sector: 'Infrastructure', quoteId: 'LT_EQ', fallbackPrice: 3640 },
  { symbol: 'ITC', yahooSymbol: 'ITC.NS', sector: 'FMCG', quoteId: 'ITC_EQ', fallbackPrice: 470 },
  { symbol: 'TATASTEEL', yahooSymbol: 'TATASTEEL.NS', sector: 'Metals', fallbackPrice: 146 },
  { symbol: 'SUNPHARMA', yahooSymbol: 'SUNPHARMA.NS', sector: 'Pharma', fallbackPrice: 1810 },
  { symbol: 'M&M', yahooSymbol: 'M&M.NS', sector: 'Auto', fallbackPrice: 2980 },
  { symbol: 'ADANIENT', yahooSymbol: 'ADANIENT.NS', sector: 'Infrastructure', fallbackPrice: 2456 },
  { symbol: 'WIPRO', yahooSymbol: 'WIPRO.NS', sector: 'IT', fallbackPrice: 295 },
  { symbol: 'BAJFINANCE', yahooSymbol: 'BAJFINANCE.NS', sector: 'Banking', fallbackPrice: 7120 },
];

const CACHE: { payload: { rows: ScreenerRow[]; updatedAt: string; source: string } | null; ts: number } = {
  payload: null,
  ts: 0,
};
const CACHE_TTL_MS = 60_000;

function computeEmaSeries(values: number[], period: number): number[] {
  if (values.length === 0) return [];
  const k = 2 / (period + 1);
  const out = [values[0]];
  for (let i = 1; i < values.length; i++) {
    out.push(values[i] * k + out[i - 1] * (1 - k));
  }
  return out;
}

function computeRsi14(closes: number[]): number {
  if (closes.length < 15) return 50;
  let gains = 0;
  let losses = 0;
  const start = closes.length - 14;
  for (let i = start; i < closes.length; i++) {
    const diff = closes[i] - closes[i - 1];
    if (diff > 0) gains += diff;
    else losses += Math.abs(diff);
  }
  if (losses === 0) return 75;
  const rs = gains / losses;
  return Math.round(100 - 100 / (1 + rs));
}

function formatVolume(vol: number): string {
  if (!Number.isFinite(vol) || vol <= 0) return '—';
  if (vol >= 1_000_000) return `${(vol / 1_000_000).toFixed(1)}M`;
  if (vol >= 1_000) return `${Math.round(vol / 1_000)}K`;
  return String(Math.round(vol));
}

async function fetchEquityIndicators(spec: (typeof SCREENER_UNIVERSE)[number]): Promise<ScreenerRow> {
  try {
    const res = await fetch(
      `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(spec.yahooSymbol)}?interval=1d&range=3mo`,
      { headers: { 'User-Agent': 'Mozilla/5.0' }, cache: 'no-store' }
    );
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    const result = json?.chart?.result?.[0];
    const meta = result?.meta || {};
    const q = result?.indicators?.quote?.[0] || {};
    const rawCloses: number[] = (q.close || []).filter((n: any) => Number.isFinite(Number(n))).map(Number);
    const rawVols: number[] = (q.volume || []).filter((n: any) => Number.isFinite(Number(n))).map(Number);

    if (rawCloses.length < 15) throw new Error('Insufficient bars');

    const lastClose = Number(meta.regularMarketPrice || rawCloses[rawCloses.length - 1]);
    const prevClose = Number(meta.chartPreviousClose || rawCloses[rawCloses.length - 2] || lastClose);
    const change = prevClose > 0 ? Number((((lastClose - prevClose) / prevClose) * 100).toFixed(2)) : 0;

    const rsi = computeRsi14(rawCloses);
    const ema12 = computeEmaSeries(rawCloses, 12);
    const ema26 = computeEmaSeries(rawCloses, 26);
    const macdLine = ema12.map((v, idx) => v - ema26[idx]);
    const signalLine = computeEmaSeries(macdLine, 9);
    const lastMacd = macdLine[macdLine.length - 1];
    const lastSignal = signalLine[signalLine.length - 1];
    const hist = lastMacd - lastSignal;
    const macd: ScreenerRow['macd'] = hist > 0.2 ? 'Buy' : hist < -0.2 ? 'Sell' : 'Neutral';

    const ema20 = computeEmaSeries(rawCloses, 20);
    const aboveEma20 = lastClose >= ema20[ema20.length - 1];

    const signal: ScreenerRow['signal'] =
      aboveEma20 && macd === 'Buy' && rsi >= 58
        ? 'Strong Buy'
        : macd === 'Buy' || (aboveEma20 && rsi >= 52)
          ? 'Bullish'
          : macd === 'Sell' && rsi <= 46
            ? 'Bearish'
            : 'Neutral';

    const latestVol = rawVols.length > 0 ? rawVols[rawVols.length - 1] : 0;

    return {
      symbol: spec.symbol,
      yahooSymbol: spec.yahooSymbol,
      sector: spec.sector,
      quoteId: spec.quoteId,
      price: Number(lastClose.toFixed(2)),
      change,
      volume: formatVolume(latestVol),
      rsi,
      macd,
      signal,
      liveComputed: true,
    };
  } catch {
    return {
      symbol: spec.symbol,
      yahooSymbol: spec.yahooSymbol,
      sector: spec.sector,
      quoteId: spec.quoteId,
      price: spec.fallbackPrice,
      change: 0,
      volume: '—',
      rsi: 50,
      macd: 'Neutral',
      signal: 'Neutral',
      liveComputed: false,
    };
  }
}

export async function GET() {
  if (CACHE.payload && Date.now() - CACHE.ts < CACHE_TTL_MS) {
    return NextResponse.json({ ...CACHE.payload, cached: true });
  }

  const rows = await Promise.all(SCREENER_UNIVERSE.map(fetchEquityIndicators));
  const payload = {
    rows,
    updatedAt: new Date().toISOString(),
    source: 'Yahoo Finance Delayed Daily OHLCV (RSI-14 & MACD 12/26/9)',
  };

  CACHE.payload = payload;
  CACHE.ts = Date.now();
  return NextResponse.json(payload);
}
