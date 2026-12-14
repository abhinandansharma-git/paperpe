import { NextResponse } from 'next/server';
import { TRADE_INSTRUMENTS } from '@/lib/trading/instruments';

export const dynamic = 'force-dynamic';

interface QuoteEntry {
  symbol: string;
  price: number;
  previousClose: number;
  change: number;
  pctChange: number;
  live: boolean;
  sourceLabel: string;
}

const CACHE: { payload: { quotes: Record<string, QuoteEntry>; fxRate: number; updatedAt: string }; ts: number } = {
  payload: { quotes: {}, fxRate: 84.5, updatedAt: '' },
  ts: 0,
};
const CACHE_TTL_MS = 20_000;

async function fetchYahooMeta(yahooSymbol: string): Promise<{ price: number; previousClose: number } | null> {
  try {
    const res = await fetch(
      `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(yahooSymbol)}?interval=1d&range=1d`,
      {
        headers: { 'User-Agent': 'Mozilla/5.0' },
        cache: 'no-store',
      }
    );
    if (!res.ok) return null;
    const json = await res.json();
    const meta = json?.chart?.result?.[0]?.meta;
    const price = Number(meta?.regularMarketPrice || 0);
    const previousClose = Number(meta?.chartPreviousClose || meta?.previousClose || price);
    if (!price || Number.isNaN(price)) return null;
    return { price, previousClose };
  } catch {
    return null;
  }
}

export async function GET() {
  if (CACHE.ts > 0 && Date.now() - CACHE.ts < CACHE_TTL_MS && Object.keys(CACHE.payload.quotes).length > 0) {
    return NextResponse.json({ ...CACHE.payload, cached: true });
  }

  const uniqueYahoo = Array.from(new Set([...TRADE_INSTRUMENTS.map((i) => i.yahooSymbol), 'USDINR=X']));
  const entries = await Promise.all(uniqueYahoo.map(async (sym) => [sym, await fetchYahooMeta(sym)] as const));
  const rawMap = new Map(entries);

  const fxMeta = rawMap.get('USDINR=X');
  const fxRate = fxMeta?.price || 84.5;
  const fxPrev = fxMeta?.previousClose || fxRate;

  const quotes: Record<string, QuoteEntry> = {};

  for (const inst of TRADE_INSTRUMENTS) {
    const raw = rawMap.get(inst.yahooSymbol);
    if (raw) {
      let price = raw.price;
      let prev = raw.previousClose;
      let sourceLabel = 'Yahoo Live Spot';

      if (inst.fxAdjusted === 'GOLDM_10G') {
        // Global COMEX gold USD/oz converted to INR per 10g parity estimate
        price = (raw.price * fxRate / 31.1034768) * 10;
        prev = (raw.previousClose * fxPrev / 31.1034768) * 10;
        sourceLabel = 'COMEX/INR Parity';
      } else if (inst.fxAdjusted === 'CRUDE_BBL') {
        price = raw.price * fxRate;
        prev = raw.previousClose * fxPrev;
        sourceLabel = 'WTI/INR Parity';
      }

      const roundedPrice = Number(price.toFixed(inst.tickSize >= 1 ? 0 : 2));
      const roundedPrev = Number(prev.toFixed(inst.tickSize >= 1 ? 0 : 2));
      const change = Number((roundedPrice - roundedPrev).toFixed(2));
      const pctChange = roundedPrev > 0 ? Number(((change / roundedPrev) * 100).toFixed(2)) : 0;

      quotes[inst.id] = {
        symbol: inst.symbol,
        price: roundedPrice,
        previousClose: roundedPrev,
        change,
        pctChange,
        live: true,
        sourceLabel,
      };
    } else {
      quotes[inst.id] = {
        symbol: inst.symbol,
        price: inst.fallbackPrice,
        previousClose: inst.fallbackPrice,
        change: 0,
        pctChange: 0,
        live: false,
        sourceLabel: 'Reference Price',
      };
    }
  }

  const payload = {
    quotes,
    fxRate: Number(fxRate.toFixed(2)),
    updatedAt: new Date().toISOString(),
  };

  CACHE.payload = payload;
  CACHE.ts = Date.now();

  return NextResponse.json(payload);
}
