import type { IgPostSlot, IgPostTemplate } from './content';

const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36';

export const LIVE_TOPIC_SLUGS = [
  'nifty-market-news',
  'fii-dii-weekly-flow',
  'weekly-top-gainers',
  'weekly-top-losers',
  'daily-top-market-movers',
  'market-historic-data',
] as const;

export type LiveTopicSlug = (typeof LIVE_TOPIC_SLUGS)[number];

const MORNING_TOPICS: LiveTopicSlug[] = [
  'nifty-market-news',
  'weekly-top-gainers',
  'daily-top-market-movers',
];

const EVENING_TOPICS: LiveTopicSlug[] = [
  'fii-dii-weekly-flow',
  'weekly-top-losers',
  'market-historic-data',
];

// Liquid Nifty 50 basket scanned cleanly in parallel via Yahoo Finance
const NIFTY50_TICKERS = [
  'RELIANCE', 'TCS', 'HDFCBANK', 'ICICIBANK', 'BHARTIARTL', 'INFY', 'SBIN', 'LT',
  'ITC', 'AXISBANK', 'KOTAKBANK', 'HINDUNILVR', 'BAJFINANCE', 'MARUTI', 'SUNPHARMA',
  'TITAN', 'NTPC', 'ULTRACEMCO', 'TATAMOTORS', 'ASIANPAINT', 'HCLTECH', 'WIPRO',
  'TECHM', 'POWERGRID', 'ONGC', 'M&M', 'ADANIPORTS', 'ADANIENT', 'COALINDIA', 'JSWSTEEL',
  'TATASTEEL', 'BAJAJFINSV', 'NESTLEIND', 'GRASIM', 'TRENT', 'BEL', 'BPCL', 'CIPLA',
  'DRREDDY', 'EICHERMOT', 'HINDALCO', 'HEROMOTOCO', 'INDUSINDBK', 'SBILIFE', 'HDFCLIFE',
];

interface StockMove {
  symbol: string;
  price: number;
  dayPct: number;
  weekPct: number;
}

interface CacheEntry<T> {
  value: T;
  ts: number;
}

const MEMORY_CACHE: Record<string, CacheEntry<any>> = {};
const CACHE_TTL_MS = 10 * 60 * 1000;

async function cachedFetch<T>(key: string, loader: () => Promise<T>): Promise<T> {
  const hit = MEMORY_CACHE[key];
  if (hit && Date.now() - hit.ts < CACHE_TTL_MS) {
    return hit.value;
  }
  const value = await loader();
  MEMORY_CACHE[key] = { value, ts: Date.now() };
  return value;
}

function fmtInr(n: number): string {
  return `₹${n.toLocaleString('en-IN', { maximumFractionDigits: n >= 1000 ? 0 : 1 })}`;
}

function fmtSignedPct(n: number): string {
  return `${n >= 0 ? '+' : ''}${n.toFixed(2)}%`;
}

function fmtCr(n: number): string {
  const abs = Math.abs(Math.round(n)).toLocaleString('en-IN');
  return `${n >= 0 ? '+' : '-'}₹${abs} Cr`;
}

function decodeHtmlEntities(str: string): string {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&apos;/g, "'")
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

async function fetchNiftyStockMovers(): Promise<StockMove[]> {
  return cachedFetch('nifty_stock_movers', async () => {
    const out: StockMove[] = [];
    const batchSize = 15;

    for (let i = 0; i < NIFTY50_TICKERS.length; i += batchSize) {
      const slice = NIFTY50_TICKERS.slice(i, i + batchSize);
      const batch = await Promise.all(
        slice.map(async (sym): Promise<StockMove | null> => {
          try {
            const r = await fetch(
              `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(sym + '.NS')}?interval=1d&range=5d`,
              { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(4500), cache: 'no-store' }
            );
            if (!r.ok) return null;
            const j = await r.json();
            const res = j?.chart?.result?.[0];
            const closes: number[] = (res?.indicators?.quote?.[0]?.close || []).filter(
              (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)
            );
            if (closes.length < 2) return null;
            const first = closes[0];
            const prev = closes[closes.length - 2];
            const last = closes[closes.length - 1];
            const weekPct = first > 0 ? ((last - first) / first) * 100 : 0;
            const dayPct = prev > 0 ? ((last - prev) / prev) * 100 : 0;
            return { symbol: sym, price: last, dayPct, weekPct };
          } catch {
            return null;
          }
        })
      );
      for (const item of batch) {
        if (item) out.push(item);
      }
    }

    return out;
  });
}

async function fetchIndexSnapshot(symbol: string): Promise<{
  price: number;
  prevClose: number;
  dayPct: number;
  high52?: number;
  low52?: number;
}> {
  return cachedFetch(`idx_${symbol}`, async () => {
    try {
      const r = await fetch(
        `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?interval=1d&range=5d`,
        { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(4500), cache: 'no-store' }
      );
      const j = await r.json();
      const meta = j?.chart?.result?.[0]?.meta || {};
      const closes: number[] = (j?.chart?.result?.[0]?.indicators?.quote?.[0]?.close || []).filter(
        (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)
      );
      const price = meta.regularMarketPrice || closes[closes.length - 1] || 0;
      const prevClose =
        closes.length >= 2
          ? closes[closes.length - 2]
          : meta.regularMarketPreviousClose || meta.previousClose || meta.chartPreviousClose || price;
      const dayPct = prevClose > 0 ? ((price - prevClose) / prevClose) * 100 : 0;
      return {
        price,
        prevClose,
        dayPct,
        high52: meta.fiftyTwoWeekHigh,
        low52: meta.fiftyTwoWeekLow,
      };
    } catch {
      return { price: 0, prevClose: 0, dayPct: 0 };
    }
  });
}

async function fetchNiftyHistoricData(): Promise<{
  current: number;
  ret1Y: number;
  ret5Y: number;
  cagr5Y: number;
  high52: number;
  low52: number;
  seriesPoints: number[];
}> {
  return cachedFetch('nifty_historic_5y', async () => {
    const r = await fetch(
      `https://query1.finance.yahoo.com/v8/finance/chart/%5ENSEI?interval=1mo&range=5y`,
      { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(5000), cache: 'no-store' }
    );
    const j = await r.json();
    const res = j?.chart?.result?.[0];
    const meta = res?.meta || {};
    const closes: number[] = (res?.indicators?.quote?.[0]?.close || []).filter(
      (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)
    );
    const current = meta.regularMarketPrice || closes[closes.length - 1] || 0;
    const oneYrAgo = closes.length >= 13 ? closes[closes.length - 13] : closes[0] || current;
    const fiveYrAgo = closes[0] || current;
    const ret1Y = oneYrAgo > 0 ? ((current - oneYrAgo) / oneYrAgo) * 100 : 0;
    const ret5Y = fiveYrAgo > 0 ? ((current - fiveYrAgo) / fiveYrAgo) * 100 : 0;
    const years = Math.max(1, (closes.length - 1) / 12);
    const cagr5Y = fiveYrAgo > 0 ? (Math.pow(current / fiveYrAgo, 1 / years) - 1) * 100 : 0;
    return {
      current,
      ret1Y,
      ret5Y,
      cagr5Y,
      high52: meta.fiftyTwoWeekHigh || Math.max(...closes.slice(-12), current),
      low52: meta.fiftyTwoWeekLow || Math.min(...closes.slice(-12), current),
      seriesPoints: closes,
    };
  });
}

async function fetchNiftyNewsHeadlines(): Promise<Array<{ headline: string; source: string }>> {
  return cachedFetch('nifty_news_rss', async () => {
    try {
      const r = await fetch(
        'https://news.google.com/rss/search?q=Nifty+50+NSE+India+OR+RBI+when:2d&hl=en-IN&gl=IN&ceid=IN:en',
        { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(5000), cache: 'no-store' }
      );
      const xml = await r.text();
      const items = Array.from(
        xml.matchAll(/<item>[\s\S]*?<title>(?:<!\[CDATA\[)?(.*?)(?:\]\]>)?<\/title>[\s\S]*?<\/item>/g)
      );
      const parsed: Array<{ headline: string; source: string }> = [];
      const seenFingerprints: Set<string>[] = [];
      for (const m of items) {
        const raw = decodeHtmlEntities(m[1]);
        const dashIdx = raw.lastIndexOf(' - ');
        const headline = dashIdx > 20 ? raw.slice(0, dashIdx).trim() : raw;
        const source = dashIdx > 20 ? raw.slice(dashIdx + 3).trim() : 'Market Wire';
        if (!headline || /\(\^NSEI\)|Charts,\s*Data\s*&\s*News|Stock\s+Price\s+Today|Quote/i.test(headline)) {
          continue;
        }
        const words = new Set(
          headline
            .toLowerCase()
            .replace(/[^a-z0-9\s]/g, ' ')
            .split(/\s+/)
            .filter((w) => w.length > 3)
        );
        const isDup = seenFingerprints.some((prev) => {
          let overlap = 0;
          prev.forEach((w) => { if (words.has(w)) overlap++; });
          return words.size > 0 && overlap / Math.min(words.size, prev.size || 1) >= 0.55;
        });
        if (!isDup) {
          seenFingerprints.push(words);
          parsed.push({ headline, source });
        }
        if (parsed.length >= 3) break;
      }
      return parsed;
    } catch {
      return [];
    }
  });
}

interface FiiDiiRow {
  dateLabel: string;
  fiiNet: number;
  diiNet: number;
  niftyClose: number;
}

async function fetchWeeklyFiiDii(): Promise<FiiDiiRow[]> {
  return cachedFetch('fii_dii_weekly', async () => {
    try {
      const r = await fetch('https://www.niftytrader.in/fii-dii-data', {
        headers: { 'User-Agent': UA },
        signal: AbortSignal.timeout(6000),
        cache: 'no-store',
      });
      const html = await r.text();
      const match = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
      if (!match?.[1]) return [];
      const nd = JSON.parse(match[1]);
      const series: any[] = nd?.props?.pageProps?.series || [];
      return series.slice(-5).map((row) => {
        const d = new Date(row.created_at);
        const dateLabel = Number.isNaN(d.getTime())
          ? String(row.created_at).slice(0, 10)
          : d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', timeZone: 'Asia/Kolkata' });
        return {
          dateLabel,
          fiiNet: Number(row.fii_net_value || 0),
          diiNet: Number(row.dii_net_value || 0),
          niftyClose: Number(row.last_trade_price || 0),
        };
      });
    } catch {
      return [];
    }
  });
}

function getTodayDateBadge(): string {
  return new Date().toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  });
}

export async function buildLiveMarketTemplate(slug: LiveTopicSlug): Promise<IgPostTemplate | null> {
  const dateBadge = getTodayDateBadge();

  if (slug === 'weekly-top-gainers') {
    const stocks = await fetchNiftyStockMovers();
    if (stocks.length < 4) return null;
    const top = [...stocks].sort((a, b) => b.weekPct - a.weekPct).slice(0, 4);
    const leader = top[0];
    const maxPct = Math.max(2, ...top.map((s) => Math.abs(s.weekPct)));

    return {
      slug,
      theme: 'chart-stat',
      slot: 'morning',
      tags: ['#Nifty50', '#TopGainers', '#IndianStockMarket', '#StockMarketIndia', '#PaperPe'],
      slides: [
        {
          kicker: `WEEKLY LEADERS · ${dateBadge.toUpperCase()}`,
          headline: `${leader.symbol} leads NIFTY 50 this week (${fmtSignedPct(leader.weekPct)}).`,
          body: `5-session momentum across NIFTY 50 constituents. Compare leaders before chasing extended breakouts.`,
          kpis: [
            { label: '#1 WEEKLY GAINER', value: leader.symbol, tone: 'green', symbol: leader.symbol },
            { label: '5-DAY RETURN', value: fmtSignedPct(leader.weekPct), tone: 'green' },
            { label: 'LAST PRICE', value: fmtInr(leader.price), tone: 'accent' },
          ],
          bars: top.map((s, idx) => ({
            label: `${s.symbol} (${fmtInr(s.price)})`,
            value: fmtSignedPct(s.weekPct),
            pct: Math.round((Math.abs(s.weekPct) / maxPct) * 100),
            tone: idx === 0 ? 'green' : 'neutral',
            symbol: s.symbol,
          })),
          footerNote: 'Scan live breakouts · paperpe.in/screener',
        },
      ],
      caption: `Top NIFTY 50 Weekly Gainers (${dateBadge}):\n\n1. ${top[0].symbol}: ${fmtSignedPct(top[0].weekPct)} (${fmtInr(top[0].price)})\n2. ${top[1].symbol}: ${fmtSignedPct(top[1].weekPct)} (${fmtInr(top[1].price)})\n3. ${top[2].symbol}: ${fmtSignedPct(top[2].weekPct)} (${fmtInr(top[2].price)})\n4. ${top[3].symbol}: ${fmtSignedPct(top[3].weekPct)} (${fmtInr(top[3].price)})\n\nPractice trading strong momentum setups risk-free with ₹10L virtual capital on paperpe.in/trade (link in bio) & follow @paperpe.in.\n\n—\n#Nifty50 #TopGainers #IndianStockMarket #StockMarketIndia #PaperPe`,
    };
  }

  if (slug === 'weekly-top-losers') {
    const stocks = await fetchNiftyStockMovers();
    if (stocks.length < 4) return null;
    const losers = [...stocks].sort((a, b) => a.weekPct - b.weekPct).slice(0, 4);
    const worst = losers[0];
    const maxAbs = Math.max(2, ...losers.map((s) => Math.abs(s.weekPct)));

    return {
      slug,
      theme: 'dark-brief',
      slot: 'evening',
      tags: ['#Nifty50', '#TopLosers', '#RiskManagement', '#StockMarketIndia', '#PaperPe'],
      slides: [
        {
          kicker: `WEEKLY LAGGARDS · ${dateBadge.toUpperCase()}`,
          headline: `${worst.symbol} slides ${fmtSignedPct(worst.weekPct)} in 5 sessions.`,
          body: `Biggest NIFTY 50 weekly pullbacks. Check blended cost and risk recovery math before averaging into falling knives.`,
          kpis: [
            { label: 'WEAKEST NIFTY STOCK', value: worst.symbol, tone: 'red', symbol: worst.symbol },
            { label: '5-DAY MOVE', value: fmtSignedPct(worst.weekPct), tone: 'red' },
            { label: 'LAST PRICE', value: fmtInr(worst.price), tone: 'accent' },
          ],
          bars: losers.map((s) => ({
            label: `${s.symbol} (${fmtInr(s.price)})`,
            value: fmtSignedPct(s.weekPct),
            pct: Math.round((Math.abs(s.weekPct) / maxAbs) * 100),
            tone: 'red',
            symbol: s.symbol,
          })),
          footerNote: 'Verify recovery math · drawdown.paperpe.in',
        },
      ],
      caption: `Top NIFTY 50 Weekly Losers (${dateBadge}):\n\n1. ${losers[0].symbol}: ${fmtSignedPct(losers[0].weekPct)} (${fmtInr(losers[0].price)})\n2. ${losers[1].symbol}: ${fmtSignedPct(losers[1].weekPct)} (${fmtInr(losers[1].price)})\n3. ${losers[2].symbol}: ${fmtSignedPct(losers[2].weekPct)} (${fmtInr(losers[2].price)})\n4. ${losers[3].symbol}: ${fmtSignedPct(losers[3].weekPct)} (${fmtInr(losers[3].price)})\n\nCheck true average price & downside risk before catching dips at averaging.paperpe.in. Save this & follow @paperpe.in.\n\n—\n#Nifty50 #TopLosers #RiskManagement #StockMarketIndia #PaperPe`,
    };
  }

  if (slug === 'daily-top-market-movers') {
    const [stocks, nifty, bankNifty] = await Promise.all([
      fetchNiftyStockMovers(),
      fetchIndexSnapshot('^NSEI'),
      fetchIndexSnapshot('^NSEBANK'),
    ]);
    if (stocks.length < 4) return null;
    const movers = [...stocks].sort((a, b) => Math.abs(b.dayPct) - Math.abs(a.dayPct)).slice(0, 4);
    const lead = movers[0];
    const maxAbs = Math.max(1.5, ...movers.map((s) => Math.abs(s.dayPct)));

    return {
      slug,
      theme: 'tool-spotlight',
      slot: 'morning',
      tags: ['#MarketMovers', '#Nifty50', '#BankNifty', '#IntradayIndia', '#PaperPe'],
      slides: [
        {
          kicker: `SESSION MOVERS · ${dateBadge.toUpperCase()}`,
          headline: `${lead.symbol} leads session volatility (${fmtSignedPct(lead.dayPct)}).`,
          body: `Sharpest single-session movers shifting index momentum. Pair key volume movers with live option chain positioning.`,
          kpis: [
            { label: 'TOP MOVER', value: `${lead.symbol} ${fmtSignedPct(lead.dayPct)}`, tone: lead.dayPct >= 0 ? 'green' : 'red', symbol: lead.symbol },
            { label: 'NIFTY 50', value: nifty.price ? `${Math.round(nifty.price).toLocaleString('en-IN')} (${fmtSignedPct(nifty.dayPct)})` : 'Live', tone: nifty.dayPct >= 0 ? 'green' : 'red' },
            { label: 'BANK NIFTY', value: bankNifty.price ? `${Math.round(bankNifty.price).toLocaleString('en-IN')}` : 'Live', tone: 'accent' },
          ],
          bars: movers.map((s) => ({
            label: `${s.symbol} (${fmtInr(s.price)})`,
            value: fmtSignedPct(s.dayPct),
            pct: Math.round((Math.abs(s.dayPct) / maxAbs) * 100),
            tone: s.dayPct >= 0 ? 'green' : 'red',
            symbol: s.symbol,
          })),
          footerNote: 'Track Max Pain & PCR · pcr.paperpe.in',
        },
      ],
      caption: `Biggest NIFTY 50 Session Movers (${dateBadge}):\n\n• ${movers[0].symbol}: ${fmtSignedPct(movers[0].dayPct)} (${fmtInr(movers[0].price)})\n• ${movers[1].symbol}: ${fmtSignedPct(movers[1].dayPct)} (${fmtInr(movers[1].price)})\n• ${movers[2].symbol}: ${fmtSignedPct(movers[2].dayPct)} (${fmtInr(movers[2].price)})\n• ${movers[3].symbol}: ${fmtSignedPct(movers[3].dayPct)} (${fmtInr(movers[3].price)})\n\nPractice reacting to volatile opens risk-free on paperpe.in/trade & follow @paperpe.in.\n\n—\n#MarketMovers #Nifty50 #BankNifty #IntradayIndia #PaperPe`,
    };
  }

  if (slug === 'nifty-market-news') {
    const [headlines, nifty, vix] = await Promise.all([
      fetchNiftyNewsHeadlines(),
      fetchIndexSnapshot('^NSEI'),
      fetchIndexSnapshot('^INDIAVIX'),
    ]);
    if (headlines.length === 0) return null;

    return {
      slug,
      theme: 'stone-rule',
      slot: 'morning',
      tags: ['#NiftyNews', '#IndianStockMarket', '#Nifty50', '#MarketUpdate', '#PaperPe'],
      slides: [
        {
          kicker: `NIFTY NEWS BRIEF · ${dateBadge.toUpperCase()}`,
          headline: 'Key headlines shaping NIFTY 50 right now.',
          body: 'Top market-moving macro, sector, and institutional catalysts driving Dalal Street sentiment.',
          kpis: [
            {
              label: 'NIFTY 50 SPOT',
              value: nifty.price ? Math.round(nifty.price).toLocaleString('en-IN') : 'NSE Live',
              tone: nifty.dayPct >= 0 ? 'green' : 'red',
            },
            { label: 'SESSION MOVE', value: fmtSignedPct(nifty.dayPct), tone: nifty.dayPct >= 0 ? 'green' : 'red' },
            { label: 'INDIA VIX', value: vix.price ? vix.price.toFixed(2) : 'Watch', tone: 'accent' },
          ],
          steps: headlines.slice(0, 3).map((item, i) => ({
            num: `0${i + 1}`,
            title: item.headline.length > 58 ? `${item.headline.slice(0, 56).trimEnd()}…` : item.headline,
            detail: `Source: ${item.source} · Full wire at paperpe.in/news`,
          })),
          footerNote: 'Stay ahead · paperpe.in/news',
        },
      ],
      caption: `Nifty 50 Market Brief (${dateBadge}):\n\n1. ${headlines[0]?.headline} (${headlines[0]?.source})\n${headlines[1] ? `2. ${headlines[1].headline} (${headlines[1].source})\n` : ''}${headlines[2] ? `3. ${headlines[2].headline} (${headlines[2].source})\n` : ''}\nCheck expected India VIX range & Max Pain before placing orders at paperpe.in (link in bio). Follow @paperpe.in for daily updates.\n\n—\n#NiftyNews #IndianStockMarket #Nifty50 #MarketUpdate #PaperPe`,
    };
  }

  if (slug === 'market-historic-data') {
    const hist = await fetchNiftyHistoricData();
    if (!hist.current || hist.seriesPoints.length < 12) return null;

    return {
      slug,
      theme: 'chart-stat',
      slot: 'evening',
      tags: ['#Nifty50History', '#StockMarketData', '#LongTermInvesting', '#CAGR', '#PaperPe'],
      slides: [
        {
          kicker: `HISTORIC MARKET DATA · 5-YEAR NIFTY LENS`,
          headline: `NIFTY 50 delivered ${fmtSignedPct(hist.ret5Y)} over the past 5 years.`,
          body: `Zooming out puts daily volatility in perspective: steady ${hist.cagr5Y.toFixed(1)}% CAGR across 60 months of macro cycles.`,
          kpis: [
            { label: '5-YEAR RETURN', value: fmtSignedPct(hist.ret5Y), tone: 'green' },
            { label: '5-YEAR CAGR', value: `${hist.cagr5Y.toFixed(1)}% p.a.`, tone: 'accent' },
            { label: '1-YEAR RETURN', value: fmtSignedPct(hist.ret1Y), tone: hist.ret1Y >= 0 ? 'green' : 'red' },
          ],
          chartSvg: {
            kind: 'cagr-curve',
            title: 'NIFTY 50 · 5-YEAR HISTORIC TRAJECTORY',
            badge: `52W: ${Math.round(hist.low52).toLocaleString('en-IN')} – ${Math.round(hist.high52).toLocaleString('en-IN')}`,
            xStart: '5 Years Ago',
            xMid: '2.5 Years Ago',
            xEnd: dateBadge,
            customSeries: hist.seriesPoints,
          },
          footerNote: 'Test your own CAGR & XIRR · cagr.paperpe.in',
        },
      ],
      caption: `NIFTY 50 Historic Market Snapshot (${dateBadge}):\n\n• Spot Level: ${Math.round(hist.current).toLocaleString('en-IN')}\n• 1-Year Return: ${fmtSignedPct(hist.ret1Y)}\n• 5-Year Return: ${fmtSignedPct(hist.ret5Y)} (${hist.cagr5Y.toFixed(1)}% CAGR)\n• 52-Week Range: ${Math.round(hist.low52).toLocaleString('en-IN')} – ${Math.round(hist.high52).toLocaleString('en-IN')}\n\nShort-term noise tests traders; multi-year compounding rewards patience. Run your own return math at cagr.paperpe.in & follow @paperpe.in.\n\n—\n#Nifty50History #StockMarketData #LongTermInvesting #CAGR #PaperPe`,
    };
  }

  if (slug === 'fii-dii-weekly-flow') {
    const rows = await fetchWeeklyFiiDii();
    if (rows.length < 3) return null;

    const totalFii = rows.reduce((acc, r) => acc + r.fiiNet, 0);
    const totalDii = rows.reduce((acc, r) => acc + r.diiNet, 0);
    const combinedNet = totalFii + totalDii;
    const displayRows = rows.slice(-4).reverse();
    const maxFlow = Math.max(
      1000,
      ...displayRows.map((r) => Math.max(Math.abs(r.fiiNet), Math.abs(r.diiNet)))
    );

    return {
      slug,
      theme: 'stone-rule',
      slot: 'evening',
      tags: ['#FIIDII', '#SmartMoneyIndia', '#Nifty50', '#InstitutionalFlow', '#PaperPe'],
      slides: [
        {
          kicker: `1-WEEK FII & DII FLOWS · ${rows.length} SESSIONS`,
          headline: `5-Day Cash Flow: FIIs vs DIIs (${rows[0].dateLabel}–${rows[rows.length - 1].dateLabel}).`,
          body: `Tracking institutional cash inflows & outflows across the last ${rows.length} NSE trading sessions (${rows[0].dateLabel} – ${rows[rows.length - 1].dateLabel}).`,
          kpis: [
            { label: 'FII 1-WK NET', value: fmtCr(totalFii), tone: totalFii >= 0 ? 'green' : 'red' },
            { label: 'DII 1-WK NET', value: fmtCr(totalDii), tone: totalDii >= 0 ? 'green' : 'red' },
            { label: 'NET INSTITUTIONAL', value: fmtCr(combinedNet), tone: combinedNet >= 0 ? 'accent' : 'red' },
          ],
          bars: displayRows.map((r) => ({
            label: `${r.dateLabel} · FII ${fmtCr(r.fiiNet)}`,
            value: `DII ${fmtCr(r.diiNet)}`,
            pct: Math.round((Math.max(Math.abs(r.fiiNet), Math.abs(r.diiNet)) / maxFlow) * 100),
            tone: r.fiiNet + r.diiNet >= 0 ? 'green' : 'red',
          })),
          footerNote: 'Track institutional & bulk deals · paperpe.in/insider',
        },
      ],
      caption: `1-Week FII & DII Cash Inflow / Outflow Summary (${rows[0].dateLabel} – ${rows[rows.length - 1].dateLabel}):\n\n• FII 5-Session Net: ${fmtCr(totalFii)}\n• DII 5-Session Net: ${fmtCr(totalDii)}\n• Combined Institutional Flow: ${fmtCr(combinedNet)}\n\nLatest (${rows[rows.length - 1].dateLabel}): FII ${fmtCr(rows[rows.length - 1].fiiNet)} | DII ${fmtCr(rows[rows.length - 1].diiNet)}\n\nFollow smart money flows & option sentiment at paperpe.in/insider and pcr.paperpe.in. Save this & follow @paperpe.in.\n\n—\n#FIIDII #SmartMoneyIndia #Nifty50 #InstitutionalFlow #PaperPe`,
    };
  }

  return null;
}

export async function resolvePostTemplateForDate(
  date = new Date(),
  preferredSlug?: string,
  slot?: IgPostSlot,
  excludeSlugs: string[] = []
): Promise<{
  template: IgPostTemplate;
  availableLiveSlugs: readonly LiveTopicSlug[];
}> {
  if (preferredSlug && (LIVE_TOPIC_SLUGS as readonly string[]).includes(preferredSlug)) {
    const built = await buildLiveMarketTemplate(preferredSlug as LiveTopicSlug);
    if (built) return { template: built, availableLiveSlugs: LIVE_TOPIC_SLUGS };
  }

  // Deterministic rotation prioritizing the 6 requested live market topics
  const istString = date.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
  const istDate = new Date(`${istString}T12:00:00Z`);
  const startOfYear = new Date(Date.UTC(istDate.getUTCFullYear(), 0, 1));
  const dayOfYear = Math.floor((istDate.getTime() - startOfYear.getTime()) / (1000 * 60 * 60 * 24));

  const primaryList =
    slot === 'morning'
      ? MORNING_TOPICS
      : slot === 'evening'
        ? EVENING_TOPICS
        : LIVE_TOPIC_SLUGS;

  const excluded = new Set(excludeSlugs);
  const freshPrimary = primaryList.filter((s) => !excluded.has(s));
  const secondaryAll = LIVE_TOPIC_SLUGS.filter((s) => !excluded.has(s));

  const orderedCandidates: LiveTopicSlug[] = [
    ...(freshPrimary.length > 0 ? freshPrimary : primaryList),
    ...secondaryAll,
    ...LIVE_TOPIC_SLUGS,
  ];

  // Rotate starting offset by dayOfYear cleanly, deduplicating candidate order
  const uniquePool: LiveTopicSlug[] = [];
  for (const s of orderedCandidates) {
    if (!uniquePool.includes(s)) uniquePool.push(s);
  }

  const startIdx = dayOfYear % Math.max(1, freshPrimary.length || primaryList.length);
  const rotated = [
    ...uniquePool.slice(startIdx),
    ...uniquePool.slice(0, startIdx),
  ];

  for (const candidateSlug of rotated) {
    const built = await buildLiveMarketTemplate(candidateSlug);
    if (built) {
      return { template: built, availableLiveSlugs: LIVE_TOPIC_SLUGS };
    }
  }

  // Safe fallback if all external market feeds fail simultaneously
  const { selectTemplateForDate } = await import('./content');
  return {
    template: selectTemplateForDate(date, preferredSlug, slot, excludeSlugs),
    availableLiveSlugs: LIVE_TOPIC_SLUGS,
  };
}
