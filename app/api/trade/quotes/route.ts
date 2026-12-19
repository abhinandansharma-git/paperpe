import { NextRequest, NextResponse } from 'next/server';
import { TRADE_INSTRUMENTS, applyFxAdjustment } from '@/lib/trading/instruments';
import { REPLAY_SESSIONS, type CandleBar } from '@/lib/trading/replay-sessions';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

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
const CACHE_TTL_MS = 30_000;
const YAHOO_CONCURRENCY = 10;

async function mapPool<T, R>(items: T[], limit: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let next = 0;
  async function worker() {
    while (next < items.length) {
      const idx = next;
      next += 1;
      out[idx] = await fn(items[idx]);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, () => worker()));
  return out;
}

async function fetchYahooMeta(yahooSymbol: string): Promise<{ price: number; previousClose: number } | null> {
  try {
    const res = await fetch(
      `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(yahooSymbol)}?interval=1d&range=1d`,
      {
        headers: { 'User-Agent': 'Mozilla/5.0' },
        cache: 'no-store',
        signal: AbortSignal.timeout(4000),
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

type ChartTimeframe = '5m' | '15m' | '1h' | '1d';

function resolveIntervalAndRange(tfRaw?: string | null): { tf: ChartTimeframe; interval: string; range: string } {
  const tf = (tfRaw || '5m').toLowerCase();
  if (tf === '15m') return { tf: '15m', interval: '15m', range: '5d' };
  if (tf === '1h') return { tf: '1h', interval: '60m', range: '1mo' };
  if (tf === '1d') return { tf: '1d', interval: '1d', range: '6mo' };
  return { tf: '5m', interval: '5m', range: '5d' };
}

async function fetchYahooIntradayCandles(
  instId: string,
  tfRaw?: string | null
): Promise<{ candles: CandleBar[]; sourceLabel: string; tf: ChartTimeframe }> {
  const inst = TRADE_INSTRUMENTS.find((i) => i.id === instId) || TRADE_INSTRUMENTS[0];
  const { tf, interval, range } = resolveIntervalAndRange(tfRaw);
  try {
    const [chartRes, fxRes] = await Promise.all([
      fetch(
        `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(inst.yahooSymbol)}?interval=${interval}&range=${range}`,
        { headers: { 'User-Agent': 'Mozilla/5.0' }, cache: 'no-store' }
      ),
      inst.fxAdjusted
        ? fetch('https://query1.finance.yahoo.com/v8/finance/chart/USDINR=X?interval=1d&range=1d', {
            headers: { 'User-Agent': 'Mozilla/5.0' },
            cache: 'no-store',
          })
        : Promise.resolve(null),
    ]);

    let fxMultiplier = 1;
    if (inst.fxAdjusted && fxRes?.ok) {
      const fxJson = await fxRes.json();
      const fx = Number(fxJson?.chart?.result?.[0]?.meta?.regularMarketPrice || 84.5);
      fxMultiplier = applyFxAdjustment(inst.fxAdjusted, 1, fx);
    }

    if (chartRes.ok) {
      const json = await chartRes.json();
      const result = json?.chart?.result?.[0];
      const timestamps: number[] = result?.timestamp || [];
      const q = result?.indicators?.quote?.[0] || {};
      const bars: CandleBar[] = [];

      for (let i = 0; i < timestamps.length; i++) {
        const o = Number(q.open?.[i]);
        const h = Number(q.high?.[i]);
        const l = Number(q.low?.[i]);
        const c = Number(q.close?.[i]);
        if (!o || !h || !l || !c || Number.isNaN(c)) continue;
        const t =
          tf === '1d'
            ? new Date(timestamps[i] * 1000).toLocaleDateString('en-IN', {
                timeZone: 'Asia/Kolkata',
                day: '2-digit',
                month: 'short',
              })
            : new Date(timestamps[i] * 1000).toLocaleTimeString('en-GB', {
                timeZone: 'Asia/Kolkata',
                hour: '2-digit',
                minute: '2-digit',
                hour12: false,
              });
        const scale = (v: number) =>
          inst.tickSize >= 1 ? Math.round(v * fxMultiplier) : Number((v * fxMultiplier).toFixed(2));
        bars.push({
          time: t,
          ts: Number(timestamps[i]),
          open: scale(o),
          high: scale(h),
          low: scale(l),
          close: scale(c),
          volume: Math.max(1000, Math.round(Number(q.volume?.[i] || 15000))),
        });
      }

      if (bars.length >= 10) {
        return {
          candles: bars.slice(-90),
          sourceLabel: `Yahoo Delayed ${tf} Reference`,
          tf,
        };
      }
    }
  } catch {
    // Fall back cleanly to reference replay candles when delayed feed unavailable
  }

  const matchedSession =
    REPLAY_SESSIONS.find((s) => s.symbol === inst.symbol) || REPLAY_SESSIONS[0];
  return { candles: matchedSession.candles, sourceLabel: 'Reference Session Structure', tf };
}

export async function GET(req: NextRequest) {
  const candleInstId = req.nextUrl.searchParams.get('candles');
  if (candleInstId) {
    const tf = req.nextUrl.searchParams.get('tf');
    const data = await fetchYahooIntradayCandles(candleInstId, tf);
    return NextResponse.json({ instId: candleInstId, ...data });
  }

  if (CACHE.ts > 0 && Date.now() - CACHE.ts < CACHE_TTL_MS && Object.keys(CACHE.payload.quotes).length > 0) {
    return NextResponse.json({ ...CACHE.payload, cached: true });
  }

  const uniqueYahoo = Array.from(new Set([...TRADE_INSTRUMENTS.map((i) => i.yahooSymbol), 'USDINR=X']));
  const entries = await mapPool(uniqueYahoo, YAHOO_CONCURRENCY, async (sym) => [sym, await fetchYahooMeta(sym)] as const);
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
      let sourceLabel = 'Yahoo Delayed (30s cache)';

      if (inst.fxAdjusted) {
        price = applyFxAdjustment(inst.fxAdjusted, raw.price, fxRate);
        prev = applyFxAdjustment(inst.fxAdjusted, raw.previousClose, fxPrev);
        sourceLabel =
          inst.fxAdjusted === 'CRUDE_BBL'
            ? 'WTI/INR Delayed Parity'
            : inst.fxAdjusted === 'NATGAS_MMBTU'
              ? 'NYMEX/INR Delayed Parity'
              : 'COMEX/INR Delayed Parity';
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
