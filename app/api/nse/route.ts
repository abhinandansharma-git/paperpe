import { NextResponse } from 'next/server';
import { TRADE_INSTRUMENTS, applyFxAdjustment, findSpotInstrument } from '@/lib/trading/instruments';
import {
  INDEX_UNDERLYINGS,
  MCX_FO_UNDERLYINGS,
  STOCK_FO_UNDERLYINGS,
  defaultExpiryForUnderlying,
  isMcxUnderlying,
  isStockFoUnderlying,
  listExpiriesForUnderlying,
  strikeStepForUnderlying,
} from '@/lib/trading/contracts';

const CACHE: Record<string, { data: unknown; ts: number }> = {};
const TTL = 3 * 60 * 1000;

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36';

function parseCookies(res: Response): string {
  let raw: string[] = [];
  if (typeof (res.headers as any).getSetCookie === 'function') {
    raw = (res.headers as any).getSetCookie();
  } else {
    const h = res.headers.get('set-cookie');
    if (h) raw = h.split(/,\s*(?=[a-zA-Z_-]+=)/);
  }
  return raw.map((c) => c.split(';')[0].trim()).filter((c) => c.includes('=')).join('; ');
}

async function fetchNSE(symbol: string, equity = false) {
  const baseHeaders = {
    'User-Agent': UA,
    'Accept-Language': 'en-US,en;q=0.9',
    'Accept-Encoding': 'gzip, deflate, br',
    Connection: 'keep-alive',
  };

  const r1 = await fetch('https://www.nseindia.com/', {
    headers: { ...baseHeaders, Accept: 'text/html,application/xhtml+xml' },
    cache: 'no-store',
    signal: AbortSignal.timeout(2500),
  });
  const c1 = parseCookies(r1);

  const r2 = await fetch('https://www.nseindia.com/option-chain', {
    headers: { ...baseHeaders, Accept: 'text/html,application/xhtml+xml', Cookie: c1, Referer: 'https://www.nseindia.com/' },
    cache: 'no-store',
    signal: AbortSignal.timeout(2500),
  });
  const c2 = parseCookies(r2);
  const allCookies = [c1, c2].filter(Boolean).join('; ');

  const apiRes = await fetch(
    `https://www.nseindia.com/api/${equity ? 'option-chain-equities' : 'option-chain-indices'}?symbol=${symbol}`,
    {
      headers: {
        ...baseHeaders,
        Accept: 'application/json, text/plain, */*',
        Referer: 'https://www.nseindia.com/option-chain',
        Cookie: allCookies,
        'X-Requested-With': 'XMLHttpRequest',
      },
      cache: 'no-store',
      redirect: 'follow',
      signal: AbortSignal.timeout(3500),
    }
  );

  if (!apiRes.ok) throw new Error(`NSE ${apiRes.status}`);
  const contentType = apiRes.headers.get('content-type') ?? '';
  if (!contentType.includes('json')) throw new Error('NSE returned non-JSON (blocked)');

  return apiRes.json();
}

const ALLOWED_CHAIN_SYMBOLS = new Set<string>([
  ...INDEX_UNDERLYINGS,
  ...STOCK_FO_UNDERLYINGS,
  ...MCX_FO_UNDERLYINGS,
]);
const INDEX_SYMBOLS = new Set<string>(INDEX_UNDERLYINGS);

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const symbol = (searchParams.get('symbol') || 'NIFTY').trim().toUpperCase();
  const expiryFilter = (searchParams.get('expiry') || '').trim();
  if (!ALLOWED_CHAIN_SYMBOLS.has(symbol)) {
    return NextResponse.json({ error: 'Unsupported option-chain symbol' }, { status: 400 });
  }

  const cacheKey = expiryFilter ? `${symbol}:${expiryFilter}` : symbol;
  const hit = CACHE[cacheKey];
  if (hit && Date.now() - hit.ts < TTL) {
    return NextResponse.json(hit.data, { headers: { 'X-Cache': 'HIT' } });
  }

  if (isMcxUnderlying(symbol)) {
    const fallback = await buildFallbackChain(symbol, expiryFilter);
    CACHE[cacheKey] = { data: fallback, ts: Date.now() };
    return NextResponse.json(fallback, { headers: { 'X-Cache': 'MCX-MODEL' } });
  }

  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const raw: any = await fetchNSE(symbol, !INDEX_SYMBOLS.has(symbol));

    const allRecords: any[] = raw.records?.data ?? [];
    const expiryDates: string[] = raw.records?.expiryDates ?? [];
    const underlyingValue: number = raw.records?.underlyingValue ?? 0;
    const timestamp: string = raw.records?.timestamp ?? '';
    const nearestExpiry = expiryDates[0] ?? '';
    const selectedExpiry =
      (expiryFilter && expiryDates.find((d) => d.toLowerCase() === expiryFilter.toLowerCase())) ||
      nearestExpiry;

    if (!underlyingValue) throw new Error('Empty response from NSE — may be market hours restriction');

    const records = allRecords.filter((r: any) => r.expiryDate === selectedExpiry);

    let totalCallOI = 0,
      totalPutOI = 0;
    for (const r of records) {
      totalCallOI += r.CE?.openInterest ?? 0;
      totalPutOI += r.PE?.openInterest ?? 0;
    }
    const pcr = totalCallOI > 0 ? +(totalPutOI / totalCallOI).toFixed(3) : 0;

    const strikeSet = new Set(records.map((r: any) => r.strikePrice as number));
    const strikes = Array.from(strikeSet).sort((a, b) => a - b);
    let maxPainStrike = strikes[Math.floor(strikes.length / 2)] ?? 0;
    let minPain = Infinity;

    for (const S of strikes) {
      let pain = 0;
      for (const r of records) {
        const K: number = r.strikePrice;
        pain += Math.max(0, S - K) * (r.CE?.openInterest ?? 0);
        pain += Math.max(0, K - S) * (r.PE?.openInterest ?? 0);
      }
      if (pain < minPain) {
        minPain = pain;
        maxPainStrike = S;
      }
    }

    const strikeData = records.map((r: any) => ({
      strike: r.strikePrice as number,
      callOI: (r.CE?.openInterest ?? 0) as number,
      putOI: (r.PE?.openInterest ?? 0) as number,
      callChng: (r.CE?.changeinOpenInterest ?? 0) as number,
      putChng: (r.PE?.changeinOpenInterest ?? 0) as number,
      callLTP: (r.CE?.lastPrice ?? 0) as number,
      putLTP: (r.PE?.lastPrice ?? 0) as number,
      callIV: (r.CE?.impliedVolatility ?? 0) as number,
      putIV: (r.PE?.impliedVolatility ?? 0) as number,
    }));

    const payload = {
      symbol,
      underlyingValue,
      timestamp,
      expiryDates,
      nearestExpiry: selectedExpiry,
      pcr,
      totalCallOI,
      totalPutOI,
      maxPainStrike,
      strikeData,
    };

    CACHE[cacheKey] = { data: payload, ts: Date.now() };
    return NextResponse.json(payload, { headers: { 'X-Cache': 'MISS' } });
  } catch {
    const fallback = await buildFallbackChain(symbol, expiryFilter);
    CACHE[cacheKey] = { data: fallback, ts: Date.now() };
    return NextResponse.json(fallback, { headers: { 'X-Cache': 'FALLBACK' } });
  }
}

function spotForSymbol(symbol: string): number {
  return findSpotInstrument(symbol)?.fallbackPrice ?? TRADE_INSTRUMENTS[0].fallbackPrice;
}

async function liveSpot(symbol: string): Promise<number> {
  const inst = findSpotInstrument(symbol);
  if (!inst) return spotForSymbol(symbol);
  try {
    const [chartRes, fxRes] = await Promise.all([
      fetch(
        `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(inst.yahooSymbol)}?interval=1d&range=1d`,
        { headers: { 'User-Agent': 'Mozilla/5.0' }, cache: 'no-store', signal: AbortSignal.timeout(2500) }
      ),
      inst.fxAdjusted
        ? fetch('https://query1.finance.yahoo.com/v8/finance/chart/USDINR=X?interval=1d&range=1d', {
            headers: { 'User-Agent': 'Mozilla/5.0' },
            cache: 'no-store',
            signal: AbortSignal.timeout(2500),
          })
        : Promise.resolve(null),
    ]);
    if (!chartRes.ok) return inst.fallbackPrice;
    const json = await chartRes.json();
    const price = Number(json?.chart?.result?.[0]?.meta?.regularMarketPrice || 0);
    if (!(price > 0)) return inst.fallbackPrice;
    if (!inst.fxAdjusted) return price;
    let fx = 84.5;
    if (fxRes?.ok) {
      const fxJson = await fxRes.json();
      fx = Number(fxJson?.chart?.result?.[0]?.meta?.regularMarketPrice || 84.5);
    }
    return applyFxAdjustment(inst.fxAdjusted, price, fx);
  } catch {
    return inst.fallbackPrice;
  }
}

async function buildFallbackChain(symbol: string, expiryFilter: string) {
  const underlyingValue = await liveSpot(symbol);
  const expiries = listExpiriesForUnderlying(symbol, undefined, { weekly: symbol === 'NIFTY' });
  const expiryDates = expiries.map((item) => item.nseLabel);
  const selected =
    (expiryFilter && expiryDates.find((d) => d.toLowerCase() === expiryFilter.toLowerCase())) ||
    defaultExpiryForUnderlying(symbol).nseLabel;
  const step = strikeStepForUnderlying(symbol, underlyingValue);
  const atm = Math.round(underlyingValue / step) * step;
  const stock = isStockFoUnderlying(symbol) || isMcxUnderlying(symbol);
  const strikeData = [];
  for (let i = -8; i <= 8; i++) {
    const strike = atm + i * step;
    const diff = underlyingValue - strike;
    const timeVal = Math.max(stock ? 4 : 18, step * 2.2 * Math.exp(-Math.abs(diff) / (step * 3.5)));
    strikeData.push({
      strike,
      callOI: Math.round((stock ? 18000 : 800000) + Math.max(0, i) * (stock ? 4200 : 420000)),
      putOI: Math.round((stock ? 19500 : 850000) + Math.max(0, -i) * (stock ? 4100 : 410000)),
      callChng: 0,
      putChng: 0,
      callLTP: Number(Math.max(stock ? 1.5 : 5, Math.max(0, diff) + timeVal).toFixed(1)),
      putLTP: Number(Math.max(stock ? 1.5 : 5, Math.max(0, -diff) + timeVal).toFixed(1)),
      callIV: stock ? 22.4 : 13.8,
      putIV: stock ? 23.1 : 14.4,
    });
  }
  const totalCallOI = strikeData.reduce((sum, row) => sum + row.callOI, 0);
  const totalPutOI = strikeData.reduce((sum, row) => sum + row.putOI, 0);
  return {
    symbol,
    underlyingValue,
    timestamp: new Date().toISOString(),
    expiryDates,
    nearestExpiry: selected,
    pcr: totalCallOI > 0 ? +(totalPutOI / totalCallOI).toFixed(3) : 0,
    totalCallOI,
    totalPutOI,
    maxPainStrike: atm,
    strikeData,
    fallback: true,
    source: isMcxUnderlying(symbol) ? 'MCX modelled chain' : 'Spot-anchored chain',
  };
}
