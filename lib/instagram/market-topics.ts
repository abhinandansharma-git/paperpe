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
      theme: 'sky-bull-grid',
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
          footerNote: 'Swipe → 3-step breakout rule + free tool',
        },
        {
          kicker: 'TRADER PLAYBOOK · AVOID FOMO BREAKOUTS',
          headline: `How pros trade +${leader.weekPct.toFixed(1)}% weekly leaders.`,
          body: 'Chasing Friday highs blindly gets trapped on Monday pullbacks. Use this 3-step pre-entry filter.',
          steps: [
            { num: '01', title: 'Map Weekly CPR & Pivots', detail: 'Mark R1/R2 & prior high support before 9:15 AM at pivots.paperpe.in' },
            { num: '02', title: 'Wait for First Pullback', detail: 'Enter near VWAP or Day-1 support instead of vertical green candles' },
            { num: '03', title: 'Cap Single-Trade Risk at 1%', detail: 'Calculate safe qty before entry at fo-sizing.paperpe.in' },
          ],
          footerNote: 'Swipe → Free PaperPe simulator & tool',
        },
        {
          kicker: 'FREE PRACTICE DESK · ZERO REAL LOSS',
          headline: `Test ${leader.symbol} setups with ₹10L virtual capital.`,
          body: 'Rehearse breakout entries, trailing stop-losses, and NSE F&O hedging risk-free before deploying real savings.',
          statLabel: 'TEST SETUPS FREE AT',
          statValue: 'paperpe.in/screener',
          statSub: 'Scan live NIFTY breakouts + practice risk-free',
          footerNote: 'Save this & share with a friend chasing green candles · @paperpe.in',
        },
      ],
      caption: `Top NIFTY 50 Weekly Gainers (${dateBadge}) — Swipe all 3 slides for the breakout rule:\n\n1. ${top[0].symbol}: ${fmtSignedPct(top[0].weekPct)} (${fmtInr(top[0].price)})\n2. ${top[1].symbol}: ${fmtSignedPct(top[1].weekPct)} (${fmtInr(top[1].price)})\n3. ${top[2].symbol}: ${fmtSignedPct(top[2].weekPct)} (${fmtInr(top[2].price)})\n4. ${top[3].symbol}: ${fmtSignedPct(top[3].weekPct)} (${fmtInr(top[3].price)})\n\nPractice trading momentum setups risk-free with ₹10L virtual capital on paperpe.in/trade — save this & send to a trader who buys tops!\n\n—\n#Nifty50 #TopGainers #IndianStockMarket #StockMarketIndia #PaperPe`,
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
      theme: 'bear-table-alert',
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
          footerNote: 'Swipe → The averaging trap + free tool',
        },
        {
          kicker: 'RISK RULE · WHY AVERAGING DOWN FAILS',
          headline: `Never double down blindly on ${worst.symbol} dips.`,
          body: 'A -50% drop needs +100% just to reach zero. Follow 3 risk checks before buying red stocks.',
          steps: [
            { num: '01', title: 'Check True Recovery %', detail: 'See exact gain needed to break even at drawdown.paperpe.in' },
            { num: '02', title: 'Calculate Blended Cost', detail: 'Verify new average & downside impact at averaging.paperpe.in' },
            { num: '03', title: 'Wait for Base Reversal', detail: 'Only add after Higher Low forms above 20-EMA — never on knife drops' },
          ],
          footerNote: 'Swipe → Free averaging calculator',
        },
        {
          kicker: 'FREE CALCULATOR · BEFORE YOU AVERAGE',
          headline: 'See true breakeven BEFORE adding one extra share.',
          body: 'Stop guessing average prices inside Excel or your broker terminal. Run exact dip math in 3 seconds.',
          statLabel: 'OPEN FREE TOOL',
          statValue: 'averaging.paperpe.in',
          statSub: 'Zero login · Built for Indian equity & F&O traders',
          footerNote: 'Save this & share with a friend who skips stop-losses · @paperpe.in',
        },
      ],
      caption: `Top NIFTY 50 Weekly Losers (${dateBadge}) — Swipe for why blind averaging burns capital:\n\n1. ${losers[0].symbol}: ${fmtSignedPct(losers[0].weekPct)} (${fmtInr(losers[0].price)})\n2. ${losers[1].symbol}: ${fmtSignedPct(losers[1].weekPct)} (${fmtInr(losers[1].price)})\n3. ${losers[2].symbol}: ${fmtSignedPct(losers[2].weekPct)} (${fmtInr(losers[2].price)})\n4. ${losers[3].symbol}: ${fmtSignedPct(losers[3].weekPct)} (${fmtInr(losers[3].price)})\n\nCheck true average price & recovery % at averaging.paperpe.in. Save this & send to a friend who buys falling knives!\n\n—\n#Nifty50 #TopLosers #RiskManagement #StockMarketIndia #PaperPe`,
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
      theme: 'vibrant-color-tiles',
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
          footerNote: 'Swipe → Intraday volatility playbook',
        },
        {
          kicker: 'INTRADAY CHECKLIST · VOLATILE OPENS',
          headline: '3 checks before trading high-volatility NIFTY movers.',
          body: 'High-beta opens trap over-leveraged buyers in 15 minutes. Check band, fees & lot sizing first.',
          steps: [
            { num: '01', title: 'Check 1-SD VIX Range', detail: 'Map realistic intraday point range at vix.paperpe.in' },
            { num: '02', title: 'Check PCR & Max Pain', detail: 'Spot institutional OI walls before entry at pcr.paperpe.in' },
            { num: '03', title: 'Know Exact Breakeven Fees', detail: 'Verify brokerage + STT + GST at brokerage.paperpe.in' },
          ],
          footerNote: 'Swipe → Practice volatile opens risk-free',
        },
        {
          kicker: 'PAPER TRADE · ₹10,00,000 VIRTUAL CAPITAL',
          headline: `Trade ${lead.symbol} & NIFTY swings with ₹0 real loss.`,
          body: 'Test your intraday reaction speed risk-free on PaperPe — zero PAN, zero demat linking, instant simulator.',
          statLabel: 'START RISK-FREE AT',
          statValue: 'paperpe.in/trade',
          statSub: 'Live NSE F&O & MCX virtual desk + 23 free calculators',
          footerNote: 'Save this pre-market & share with a trading buddy · @paperpe.in',
        },
      ],
      caption: `Biggest NIFTY 50 Session Movers (${dateBadge}) — Swipe all 3 slides for our volatile-open rule:\n\n• ${movers[0].symbol}: ${fmtSignedPct(movers[0].dayPct)} (${fmtInr(movers[0].price)})\n• ${movers[1].symbol}: ${fmtSignedPct(movers[1].dayPct)} (${fmtInr(movers[1].price)})\n• ${movers[2].symbol}: ${fmtSignedPct(movers[2].dayPct)} (${fmtInr(movers[2].price)})\n• ${movers[3].symbol}: ${fmtSignedPct(movers[3].dayPct)} (${fmtInr(movers[3].price)})\n\nWhich stock are you watching tomorrow? Comment below & practice risk-free at paperpe.in/trade!\n\n—\n#MarketMovers #Nifty50 #BankNifty #IntradayIndia #PaperPe`,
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
      theme: 'chalk-slate-cards',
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
          footerNote: 'Swipe → How to trade news days safely',
        },
        {
          kicker: 'NEWS-DAY RULE · AVOID WHIPSAWS',
          headline: 'Trade price reaction, not breaking headlines.',
          body: 'Event days spike Option IV fast — buying blindly at 9:15 AM often bleeds even if news goes your way.',
          steps: [
            { num: '01', title: 'Wait for First 15-Min Range', detail: 'Let overnight gap & algo liquidity settle after 9:30 AM IST' },
            { num: '02', title: 'Check IV & Vega Exposure', detail: 'Check option sensitivity to IV crush at greeks.paperpe.in' },
            { num: '03', title: 'Use Defined-Risk Spreads', detail: 'Cap tail risk cleanly before entry at payoff.paperpe.in' },
          ],
          footerNote: 'Swipe → Full market wire & toolkit',
        },
        {
          kicker: 'DAILY DESK · PAPERPE TOOLKIT',
          headline: 'Get market wire + 23 free calculators in one place.',
          body: 'Read clean NSE news summaries and rehearse trades risk-free with ₹10L virtual capital.',
          statLabel: 'READ & PRACTICE AT',
          statValue: 'paperpe.in/news',
          statSub: 'Daily catalysts · No spam · Built for Indian markets',
          footerNote: 'Save for morning prep & send to a trader friend · @paperpe.in',
        },
      ],
      caption: `Nifty 50 Market Brief (${dateBadge}) — Swipe for the news-day trading rule:\n\n1. ${headlines[0]?.headline} (${headlines[0]?.source})\n${headlines[1] ? `2. ${headlines[1].headline} (${headlines[1].source})\n` : ''}${headlines[2] ? `3. ${headlines[2].headline} (${headlines[2].source})\n` : ''}\nCheck India VIX range & Max Pain at paperpe.in before placing orders. Save this for 9:15 AM open!\n\n—\n#NiftyNews #IndianStockMarket #Nifty50 #MarketUpdate #PaperPe`,
    };
  }

  if (slug === 'market-historic-data') {
    const hist = await fetchNiftyHistoricData();
    if (!hist.current || hist.seriesPoints.length < 12) return null;

    return {
      slug,
      theme: 'neon-growth-coin',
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
          footerNote: 'Swipe → Long-term vs short-term trap',
        },
        {
          kicker: 'WEALTH REALITY · COMPOUNDING MATH',
          headline: 'Why absolute % gain misleads most retail investors.',
          body: 'Judge every stock or fund by annualized CAGR/XIRR — and compare it honestly against post-tax FD returns.',
          steps: [
            { num: '01', title: 'Check True Annual CAGR', detail: 'Convert multi-year returns into annual pace at cagr.paperpe.in' },
            { num: '02', title: 'Add 10% Annual SIP Step-Up', detail: 'See how raising SIP with salary transforms year-15 wealth at sip.paperpe.in' },
            { num: '03', title: 'Separate Trading vs Investing', detail: 'Keep active F&O capital strictly capped & practiced at paperpe.in' },
          ],
          footerNote: 'Swipe → Free CAGR & XIRR calculator',
        },
        {
          kicker: 'FREE WEALTH TOOL · ZERO LOGIN',
          headline: 'Calculate your exact CAGR, XIRR & 15-yr SIP wealth.',
          body: 'Test real compounding curves in 5 seconds before locking capital into any mutual fund or portfolio.',
          statLabel: 'RUN YOUR MATH AT',
          statValue: 'cagr.paperpe.in',
          statSub: 'Instant CAGR, XIRR & Step-Up SIP projection',
          footerNote: 'Save this & share with an investor friend · @paperpe.in',
        },
      ],
      caption: `NIFTY 50 Historic Market Snapshot (${dateBadge}) — Swipe all 3 slides:\n\n• Spot Level: ${Math.round(hist.current).toLocaleString('en-IN')}\n• 1-Year Return: ${fmtSignedPct(hist.ret1Y)}\n• 5-Year Return: ${fmtSignedPct(hist.ret5Y)} (${hist.cagr5Y.toFixed(1)}% CAGR)\n• 52-Week Range: ${Math.round(hist.low52).toLocaleString('en-IN')} – ${Math.round(hist.high52).toLocaleString('en-IN')}\n\nShort-term noise tests traders; multi-year compounding rewards patience. Save this & run your return math at cagr.paperpe.in!\n\n—\n#Nifty50History #StockMarketData #LongTermInvesting #CAGR #PaperPe`,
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
      theme: 'emerald-watchlist',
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
          footerNote: 'Swipe → How smart money reads this',
        },
        {
          kicker: 'INSTITUTIONAL PLAYBOOK · FII VS DII',
          headline: 'Never panic-short solely on headline FII selling.',
          body: 'Look at the combined institutional balance + option chain writers before picking weekly direction.',
          steps: [
            { num: '01', title: 'Compare Net Cushion (FII+DII)', detail: 'DII SIP liquidity often absorbs steep FII cash selling' },
            { num: '02', title: 'Confirm With Put-Call Ratio', detail: 'Verify bullish/bearish option positioning at pcr.paperpe.in' },
            { num: '03', title: 'Track Insider & Block Deals', detail: 'Spot institutional accumulation zones at paperpe.in/insider' },
          ],
          footerNote: 'Swipe → Live institutional tracker',
        },
        {
          kicker: 'FREE INSIDER & OI DASHBOARD',
          headline: 'Track FII/DII flows & bulk deals before market open.',
          body: 'Stop reacting to emotional headlines — pair institutional flow data with risk-free ₹10L virtual practice.',
          statLabel: 'OPEN FREE TRACKER',
          statValue: 'paperpe.in/insider',
          statSub: 'Daily FII/DII stats · Institutional block flows · Zero login',
          footerNote: 'Save this & share with a friend watching FII headlines · @paperpe.in',
        },
      ],
      caption: `1-Week FII & DII Cash Flow (${rows[0].dateLabel} – ${rows[rows.length - 1].dateLabel}) — Swipe for how pros read institutional selling:\n\n• FII 5-Session Net: ${fmtCr(totalFii)}\n• DII 5-Session Net: ${fmtCr(totalDii)}\n• Combined Institutional Flow: ${fmtCr(combinedNet)}\n• Latest (${rows[rows.length - 1].dateLabel}): FII ${fmtCr(rows[rows.length - 1].fiiNet)} | DII ${fmtCr(rows[rows.length - 1].diiNet)}\n\nComment "DII" or "FII" — who leads next week? Save this & track flows at paperpe.in/insider!\n\n—\n#FIIDII #SmartMoneyIndia #Nifty50 #InstitutionalFlow #PaperPe`,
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
