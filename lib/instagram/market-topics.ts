import {
  IG_POST_TEMPLATES,
  selectTemplateForDate,
  type IgCardTheme,
  type IgPostSlot,
  type IgPostTemplate,
} from './content';

const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36';

export const LIVE_TOPIC_SLUGS = [
  'nifty-market-news',
  'fii-dii-weekly-flow',
  'weekly-top-gainers',
  'weekly-top-losers',
  'daily-top-market-movers',
  'market-historic-data',
  'nifty-bank-leaders',
  'nifty-it-giants',
  'auto-ev-movers',
  'energy-defense-pillars',
  'pharma-defensive-shield',
  'fmcg-consumer-moats',
  'metals-infra-movers',
  'nbfc-finance-leaders',
] as const;

export type LiveTopicSlug = (typeof LIVE_TOPIC_SLUGS)[number];

export const FEATURED_GRAPH_SLUGS = [
  'direction-right-still-lost',
  'step-up-sip-effect',
  'analytics-equity-curve',
  'option-payoff-before-order',
  'vix-daily-range-math',
  'cagr-vs-absolute-return',
] as const;

const MORNING_TOPICS: string[] = [
  'nifty-market-news',
  'weekly-top-gainers',
  'direction-right-still-lost',
  'nifty-bank-leaders',
  'daily-top-market-movers',
  'option-payoff-before-order',
  'auto-ev-movers',
  'vix-daily-range-math',
  'pharma-defensive-shield',
  'metals-infra-movers',
];

const EVENING_TOPICS: string[] = [
  'fii-dii-weekly-flow',
  'market-historic-data',
  'weekly-top-losers',
  'step-up-sip-effect',
  'nifty-it-giants',
  'analytics-equity-curve',
  'energy-defense-pillars',
  'cagr-vs-absolute-return',
  'fmcg-consumer-moats',
  'nbfc-finance-leaders',
];

const ALL_ROTATION_SLUGS: string[] = [
  ...EVENING_TOPICS,
  ...MORNING_TOPICS,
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
      tags: ['#Nifty50', '#TopGainers', '#IndianStockMarket', '#StockMarketIndia', '#ShareMarketIndia', '#IntradayTradingIndia'],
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
      caption: `${leader.symbol} jumped ${fmtSignedPct(leader.weekPct)} this week — breakout run or Monday trap? 👇\n\nTop NIFTY 50 5-Day Gainers (${dateBadge}):\n1. ${top[0].symbol}: ${fmtSignedPct(top[0].weekPct)} (${fmtInr(top[0].price)})\n2. ${top[1].symbol}: ${fmtSignedPct(top[1].weekPct)} (${fmtInr(top[1].price)})\n3. ${top[2].symbol}: ${fmtSignedPct(top[2].weekPct)} (${fmtInr(top[2].price)})\n4. ${top[3].symbol}: ${fmtSignedPct(top[3].weekPct)} (${fmtInr(top[3].price)})\n\nSwipe all 3 slides for the 3-step pullback rule so you never buy Friday tops. Which leader are you watching this week — comment below!\n\nPractice risk-free with ₹10L virtual capital on paperpe.in/trade — save this & send to a trader who chases green candles.\n\n—\n#Nifty50 #TopGainers #IndianStockMarket #StockMarketIndia #ShareMarketIndia #IntradayTradingIndia`,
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
      tags: ['#Nifty50', '#TopLosers', '#RiskManagement', '#StockMarketIndia', '#ShareMarketIndia', '#OptionsTradingIndia'],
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
      caption: `Thinking of averaging down into ${worst.symbol} (${fmtSignedPct(worst.weekPct)} this week)? Check this math first.\n\nTop NIFTY 50 5-Day Losers (${dateBadge}):\n1. ${losers[0].symbol}: ${fmtSignedPct(losers[0].weekPct)} (${fmtInr(losers[0].price)})\n2. ${losers[1].symbol}: ${fmtSignedPct(losers[1].weekPct)} (${fmtInr(losers[1].price)})\n3. ${losers[2].symbol}: ${fmtSignedPct(losers[2].weekPct)} (${fmtInr(losers[2].price)})\n4. ${losers[3].symbol}: ${fmtSignedPct(losers[3].weekPct)} (${fmtInr(losers[3].price)})\n\nA -50% drawdown needs +100% just to reach zero. Which of these bounces first — or drops further? Comment your view!\n\nSave this & run exact blended-cost math free at averaging.paperpe.in before adding shares.\n\n—\n#Nifty50 #TopLosers #RiskManagement #StockMarketIndia #ShareMarketIndia #OptionsTradingIndia`,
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
      tags: ['#MarketMovers', '#Nifty50', '#BankNifty', '#IntradayTradingIndia', '#OptionsTradingIndia', '#ShareMarketIndia'],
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
      caption: `${lead.symbol} just moved ${fmtSignedPct(lead.dayPct)} — trading this open without checking VIX band?\n\nBiggest NIFTY 50 Session Movers (${dateBadge}):\n• ${movers[0].symbol}: ${fmtSignedPct(movers[0].dayPct)} (${fmtInr(movers[0].price)})\n• ${movers[1].symbol}: ${fmtSignedPct(movers[1].dayPct)} (${fmtInr(movers[1].price)})\n• ${movers[2].symbol}: ${fmtSignedPct(movers[2].dayPct)} (${fmtInr(movers[2].price)})\n• ${movers[3].symbol}: ${fmtSignedPct(movers[3].dayPct)} (${fmtInr(movers[3].price)})\n\nSwipe all 3 slides for the 9:15 AM volatility checklist. Which stock is on your watchlist tomorrow? Comment below!\n\nSave this before market open & practice risk-free with ₹10L virtual capital at paperpe.in/trade.\n\n—\n#MarketMovers #Nifty50 #BankNifty #IntradayTradingIndia #OptionsTradingIndia #ShareMarketIndia`,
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
      tags: ['#NiftyNews', '#IndianStockMarket', '#Nifty50', '#OptionsTradingIndia', '#ShareMarketIndia', '#BankNifty'],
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
      caption: `3 headlines moving NIFTY 50 today — don't buy 9:15 AM Option spikes before reading Slide 2.\n\nNifty 50 Market Brief (${dateBadge}):\n1. ${headlines[0]?.headline} (${headlines[0]?.source})\n${headlines[1] ? `2. ${headlines[1].headline} (${headlines[1].source})\n` : ''}${headlines[2] ? `3. ${headlines[2].headline} (${headlines[2].source})\n` : ''}\nAre you BULLISH or CAUTIOUS on today's session? Comment below 👇\n\nSave this for pre-market prep & check live India VIX range at vix.paperpe.in.\n\n—\n#NiftyNews #IndianStockMarket #Nifty50 #OptionsTradingIndia #ShareMarketIndia #BankNifty`,
    };
  }

  if (slug === 'market-historic-data') {
    const hist = await fetchNiftyHistoricData();
    if (!hist.current || hist.seriesPoints.length < 12) return null;

    return {
      slug,
      theme: 'neon-growth-coin',
      slot: 'evening',
      tags: ['#Nifty50', '#IndianStockMarket', '#LongTermInvesting', '#ShareMarketIndia', '#MutualFundsIndia', '#StockMarketIndia'],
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
      caption: `Zoom out before panicking over red candles: NIFTY 50 just proved what 5-year compounding does.\n\nNIFTY 50 Historic Data (${dateBadge}):\n• Spot Level: ${Math.round(hist.current).toLocaleString('en-IN')}\n• 1-Year Return: ${fmtSignedPct(hist.ret1Y)}\n• 5-Year Return: ${fmtSignedPct(hist.ret5Y)} (${hist.cagr5Y.toFixed(1)}% CAGR)\n• 52-Week Range: ${Math.round(hist.low52).toLocaleString('en-IN')} – ${Math.round(hist.high52).toLocaleString('en-IN')}\n\nWhat CAGR target do you expect from Indian equities over the next 5 years? Comment below 👇\n\nSave this chart & run exact CAGR/SIP math free at cagr.paperpe.in!\n\n—\n#Nifty50 #IndianStockMarket #LongTermInvesting #ShareMarketIndia #MutualFundsIndia #StockMarketIndia`,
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
      tags: ['#FIIDII', '#SmartMoneyIndia', '#Nifty50', '#IndianStockMarket', '#OptionsTradingIndia', '#StockMarketIndia'],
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
      caption: `FIIs vs DIIs this week: ${fmtCr(totalFii)} FII vs ${fmtCr(totalDii)} DII — who controls NIFTY next week? 👇\n\n1-Week Cash Flow (${rows[0].dateLabel} – ${rows[rows.length - 1].dateLabel}):\n• FII 5-Session Net: ${fmtCr(totalFii)}\n• DII 5-Session Net: ${fmtCr(totalDii)}\n• Combined Institutional Cushion: ${fmtCr(combinedNet)}\n• Latest (${rows[rows.length - 1].dateLabel}): FII ${fmtCr(rows[rows.length - 1].fiiNet)} | DII ${fmtCr(rows[rows.length - 1].diiNet)}\n\nComment "DII" or "FII" below! Save this & track live institutional flows free at paperpe.in/insider.\n\n—\n#FIIDII #SmartMoneyIndia #Nifty50 #IndianStockMarket #OptionsTradingIndia #StockMarketIndia`,
    };
  }

  interface SectorBasketSpec {
    title: string;
    kicker: string;
    subtitle: string;
    theme: IgCardTheme;
    slot: IgPostSlot;
    symbols: string[];
    tags: string[];
    ruleHeading: string;
    ruleSteps: { num: string; title: string; detail: string }[];
  }

  const SECTOR_BASKETS: Record<string, SectorBasketSpec> = {
    'nifty-bank-leaders': {
      title: 'Banking Giants',
      kicker: 'BANK NIFTY LEADERS · 5-DAY PULSE',
      subtitle: 'Heavyweight private & PSU banks moving BANKNIFTY expiry positioning.',
      theme: 'vibrant-color-tiles',
      slot: 'morning',
      symbols: ['HDFCBANK', 'ICICIBANK', 'SBIN', 'AXISBANK'],
      tags: ['#BankNifty', '#BankingStocks', '#Nifty50', '#OptionsTradingIndia', '#StockMarketIndia', '#IntradayTradingIndia'],
      ruleHeading: 'How pros trade Bank Nifty heavyweight breakouts.',
      ruleSteps: [
        { num: '01', title: 'Watch HDFC + ICICI Alignment', detail: 'Bank Nifty trends cleanest when top 2 weights move together' },
        { num: '02', title: 'Check BANKNIFTY Max Pain', detail: 'Locate option writer walls live at maxpain.paperpe.in' },
        { num: '03', title: 'Cap Leverage Within 1-SD Band', detail: 'Verify intraday volatility points at vix.paperpe.in' },
      ],
    },
    'nifty-it-giants': {
      title: 'NIFTY IT Heavyweights',
      kicker: 'NIFTY IT WATCHLIST · 5-DAY PERFORMANCE',
      subtitle: 'Tier-1 software exporters tracked against US Fed yields & USD/INR.',
      theme: 'sky-bull-grid',
      slot: 'evening',
      symbols: ['TCS', 'INFY', 'HCLTECH', 'WIPRO'],
      tags: ['#NiftyIT', '#ITStocks', '#StockMarketIndia', '#SwingTradingIndia', '#Nifty50', '#ShareMarketIndia'],
      ruleHeading: '3 checks before swing-trading IT large caps.',
      ruleSteps: [
        { num: '01', title: 'Watch Relative Strength vs NIFTY', detail: 'Compare 5-day IT momentum at paperpe.in/screener' },
        { num: '02', title: 'Hedge Overnight Earnings Gaps', detail: 'Model defined-risk bull spreads at payoff.paperpe.in' },
        { num: '03', title: 'Size Overnight Swings Tightly', detail: 'Account for MTF & STT costs at brokerage.paperpe.in' },
      ],
    },
    'auto-ev-movers': {
      title: 'Auto & EV Leaders',
      kicker: 'AUTO & MOBILITY SECTOR · 5-DAY PULSE',
      subtitle: 'Monthly dispatch momentum and dealer inventory cycles across Indian OEMs.',
      theme: 'emerald-watchlist',
      slot: 'morning',
      symbols: ['M&M', 'MARUTI', 'HEROMOTOCO', 'EICHERMOT'],
      tags: ['#AutoStocks', '#NiftyAuto', '#StockMarketIndia', '#SwingTradingIndia', '#ShareMarketIndia', '#Nifty50'],
      ruleHeading: 'How to trade Auto monthly sales catalysts.',
      ruleSteps: [
        { num: '01', title: 'Compare Volume Surprise vs Consensus', detail: 'Track relative sector breakouts at paperpe.in/screener' },
        { num: '02', title: 'Check Classic & CPR Pivots', detail: 'Avoid buying stretched gaps above R2 at pivots.paperpe.in' },
        { num: '03', title: 'Track Blended Cost Strictly', detail: 'Model dip additions safely at averaging.paperpe.in' },
      ],
    },
    'energy-defense-pillars': {
      title: 'Energy, Infra & Defense',
      kicker: 'CAPEX & DEFENSE WATCHLIST · 5-DAY VIEW',
      subtitle: 'Order-book heavyweights driving India capex, power & defense rerating.',
      theme: 'neon-growth-coin',
      slot: 'evening',
      symbols: ['RELIANCE', 'BEL', 'NTPC', 'ONGC'],
      tags: ['#DefenseStocks', '#PSUStocks', '#NiftyEnergy', '#StockMarketIndia', '#ShareMarketIndia', '#Nifty50'],
      ruleHeading: 'Avoid chasing PSU & Defense rallies blindly.',
      ruleSteps: [
        { num: '01', title: 'Audit Drawdown Recovery Math', detail: 'High-beta PSU pullbacks need disciplined stops at drawdown.paperpe.in' },
        { num: '02', title: 'Check MTF Interest Hurdle', detail: 'Verify funding cost vs target alpha at mtf.paperpe.in' },
        { num: '03', title: 'Practice Scaling Gradually', detail: 'Test swing allocation risk-free at paperpe.in/trade' },
      ],
    },
    'pharma-defensive-shield': {
      title: 'Pharma & Insurance Defensives',
      kicker: 'DEFENSIVE ROTATION · 5-DAY WATCHLIST',
      subtitle: 'Low-beta healthcare & protection leaders institutions rotate into during churn.',
      theme: 'bear-table-alert',
      slot: 'morning',
      symbols: ['SUNPHARMA', 'DRREDDY', 'CIPLA', 'HDFCLIFE'],
      tags: ['#NiftyPharma', '#PharmaStocks', '#StockMarketIndia', '#ShareMarketIndia', '#Nifty50', '#SwingTradingIndia'],
      ruleHeading: 'Spot institutional rotation into defensives early.',
      ruleSteps: [
        { num: '01', title: 'Track FII vs DII Sector Flows', detail: 'Spot silent defensive accumulation at paperpe.in/insider' },
        { num: '02', title: 'Measure Volatility-Adjusted Sizing', detail: 'Allocate steady qty per ATR stop at fo-sizing.paperpe.in' },
        { num: '03', title: 'Compare Annualized CAGR', detail: 'Audit multi-year compounding vs FD at cagr.paperpe.in' },
      ],
    },
    'fmcg-consumer-moats': {
      title: 'Consumer & FMCG Moats',
      kicker: 'CONSUMER TITANS · 5-DAY SNAPSHOT',
      subtitle: 'Cash-generative rural and discretionary consumer franchises across NIFTY 50.',
      theme: 'chalk-slate-cards',
      slot: 'evening',
      symbols: ['ITC', 'HINDUNILVR', 'TITAN', 'TRENT'],
      tags: ['#FMCGStocks', '#ConsumerIndia', '#WealthBuildingIndia', '#Nifty50', '#ShareMarketIndia', '#StockMarketIndia'],
      ruleHeading: 'When do slow FMCG compounders beat high-beta plays?',
      ruleSteps: [
        { num: '01', title: 'Focus on Expectancy Over Excitement', detail: 'Check steady compounding math at expectancy.paperpe.in' },
        { num: '02', title: 'Automate Step-Up Accumulation', detail: 'Model annual salary step-up buys at sip.paperpe.in' },
        { num: '03', title: 'Review Quarterly Volume Recovery', detail: 'Follow sector catalysts at paperpe.in/news' },
      ],
    },
    'metals-infra-movers': {
      title: 'Metals & Infra Heavyweights',
      kicker: 'CYCLICAL COMMODITIES · 5-DAY PULSE',
      subtitle: 'Global commodity & domestic construction bellwethers reacting to macro swings.',
      theme: 'bear-table-alert',
      slot: 'morning',
      symbols: ['TATASTEEL', 'JSWSTEEL', 'HINDALCO', 'LT'],
      tags: ['#NiftyMetal', '#InfraStocks', '#StockMarketIndia', '#IntradayTradingIndia', '#ShareMarketIndia', '#Nifty50'],
      ruleHeading: 'Trade high-beta metal cycles without blowing margin.',
      ruleSteps: [
        { num: '01', title: 'Never Average Down Naked Cyclicals', detail: 'Calculate drawdown recovery % at drawdown.paperpe.in' },
        { num: '02', title: 'Respect Key Breakout Zones', detail: 'Plot Camarilla & CPR support first at pivots.paperpe.in' },
        { num: '03', title: 'Monitor Margin Utilisation', detail: 'Check futures exposure impact live at margin.paperpe.in' },
      ],
    },
    'nbfc-finance-leaders': {
      title: 'NBFC & Financial Services',
      kicker: 'FINANCIAL SERVICES · 5-DAY PERFORMANCE',
      subtitle: 'Consumer credit, insurance & private banking leaders sensitive to RBI policy.',
      theme: 'sky-bull-grid',
      slot: 'evening',
      symbols: ['BAJFINANCE', 'BAJAJFINSV', 'KOTAKBANK', 'SBILIFE'],
      tags: ['#BankNifty', '#NBFCStocks', '#FinanceIndia', '#Nifty50', '#OptionsTradingIndia', '#StockMarketIndia'],
      ruleHeading: 'Track FINNIFTY expiry & rate-sensitive swings cleanly.',
      ruleSteps: [
        { num: '01', title: 'Check VIX Spike Ahead of RBI Policy', detail: 'Verify implied session bands at vix.paperpe.in' },
        { num: '02', title: 'Compare PCR Open Interest Shifts', detail: 'Spot put-call skew shifts live at pcr.paperpe.in' },
        { num: '03', title: 'Test Multi-Leg Hedges First', detail: 'Simulate spread payoffs risk-free at payoff.paperpe.in' },
      ],
    },
  };

  const sectorSpec = SECTOR_BASKETS[slug];
  if (sectorSpec) {
    const stocks = await fetchNiftyStockMovers();
    const basketMoves = sectorSpec.symbols
      .map((sym) => stocks.find((s) => s.symbol === sym))
      .filter((s): s is StockMove => Boolean(s));
    if (basketMoves.length < 4) return null;

    const sorted = [...basketMoves].sort((a, b) => b.weekPct - a.weekPct);
    const leader = sorted[0];
    const maxAbs = Math.max(1.5, ...sorted.map((s) => Math.abs(s.weekPct)));

    return {
      slug,
      theme: sectorSpec.theme,
      slot: sectorSpec.slot,
      tags: sectorSpec.tags,
      slides: [
        {
          kicker: sectorSpec.kicker,
          headline: `${leader.symbol} leads ${sectorSpec.title} (${fmtSignedPct(leader.weekPct)}).`,
          body: sectorSpec.subtitle,
          kpis: [
            { label: 'SECTOR LEADER', value: leader.symbol, tone: leader.weekPct >= 0 ? 'green' : 'red', symbol: leader.symbol },
            { label: '5-DAY MOVE', value: fmtSignedPct(leader.weekPct), tone: leader.weekPct >= 0 ? 'green' : 'red' },
            { label: 'LAST PRICE', value: fmtInr(leader.price), tone: 'accent' },
          ],
          bars: sorted.map((s) => ({
            label: `${s.symbol} (${fmtInr(s.price)})`,
            value: fmtSignedPct(s.weekPct),
            pct: Math.round((Math.abs(s.weekPct) / maxAbs) * 100),
            tone: s.weekPct >= 0 ? 'green' : 'red',
            symbol: s.symbol,
          })),
          footerNote: 'Swipe → Sector rule + ₹10L free practice desk',
        },
        {
          kicker: `SECTOR PLAYBOOK · ${sectorSpec.title.toUpperCase()}`,
          headline: sectorSpec.ruleHeading,
          body: 'Use objective levels, drawdown math & defined-risk spreads before entering sector trends.',
          steps: sectorSpec.ruleSteps,
          footerNote: 'Swipe → Free PaperPe desk & screener',
        },
        {
          kicker: 'FREE PRACTICE DESK · ZERO REAL LOSS',
          headline: `Test ${leader.symbol} & NIFTY setups with ₹10L virtual capital.`,
          body: 'Scan live NIFTY sector momentum, calculate position size & rehearse setups without risking real rupees.',
          statLabel: 'SCAN & TRADE FREE AT',
          statValue: 'paperpe.in/screener',
          statSub: 'Live NSE Quotes · 23 Free Calculators · Zero Login',
          footerNote: 'Save this watchlist & share with a trader · @paperpe.in',
        },
      ],
      caption: `${leader.symbol} moved ${fmtSignedPct(leader.weekPct)} in ${sectorSpec.title} — holding or booking profits? 👇\n\n5-Day Sector Scoreboard (${dateBadge}):\n1. ${sorted[0].symbol}: ${fmtSignedPct(sorted[0].weekPct)} (${fmtInr(sorted[0].price)})\n2. ${sorted[1].symbol}: ${fmtSignedPct(sorted[1].weekPct)} (${fmtInr(sorted[1].price)})\n3. ${sorted[2].symbol}: ${fmtSignedPct(sorted[2].weekPct)} (${fmtInr(sorted[2].price)})\n4. ${sorted[3].symbol}: ${fmtSignedPct(sorted[3].weekPct)} (${fmtInr(sorted[3].price)})\n\nSwipe for the sector playbook & comment which ticker looks strongest on your chart! Practice NSE setups risk-free with ₹10L virtual capital on paperpe.in/trade — save this before Monday open.\n\n—\n${sectorSpec.tags.join(' ')}`,
    };
  }

  return null;
}

async function resolveSlugTemplate(slug: string): Promise<IgPostTemplate | null> {
  if ((LIVE_TOPIC_SLUGS as readonly string[]).includes(slug)) {
    const built = await buildLiveMarketTemplate(slug as LiveTopicSlug);
    if (built) return built;
  }
  return IG_POST_TEMPLATES.find((t) => t.slug === slug) || null;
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
  if (preferredSlug) {
    const resolved = await resolveSlugTemplate(preferredSlug);
    if (resolved) return { template: resolved, availableLiveSlugs: LIVE_TOPIC_SLUGS };
  }

  // Deterministic rotation prioritizing unseen 20-post pool (6 core live + 8 sector watchlists + 6 dual-line graph playbooks)
  const istString = date.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
  const istDate = new Date(`${istString}T12:00:00Z`);
  const startOfYear = new Date(Date.UTC(istDate.getUTCFullYear(), 0, 1));
  const dayOfYear = Math.floor((istDate.getTime() - startOfYear.getTime()) / (1000 * 60 * 60 * 24));

  const primaryList =
    slot === 'morning'
      ? MORNING_TOPICS
      : slot === 'evening'
        ? EVENING_TOPICS
        : ALL_ROTATION_SLUGS;

  const excluded = new Set(excludeSlugs);
  const freshPrimary = primaryList.filter((s) => !excluded.has(s));
  const secondaryAll = ALL_ROTATION_SLUGS.filter((s) => !excluded.has(s));

  const orderedCandidates: string[] = [
    ...(freshPrimary.length > 0 ? freshPrimary : primaryList),
    ...secondaryAll,
    ...ALL_ROTATION_SLUGS,
  ];

  const uniquePool: string[] = [];
  for (const s of orderedCandidates) {
    if (!uniquePool.includes(s)) uniquePool.push(s);
  }

  const startIdx = dayOfYear % Math.max(1, freshPrimary.length || primaryList.length);
  const rotated = [
    ...uniquePool.slice(startIdx),
    ...uniquePool.slice(0, startIdx),
  ];

  for (const candidateSlug of rotated) {
    const resolved = await resolveSlugTemplate(candidateSlug);
    if (resolved) {
      return { template: resolved, availableLiveSlugs: LIVE_TOPIC_SLUGS };
    }
  }

  return {
    template: selectTemplateForDate(date, preferredSlug, slot, excludeSlugs),
    availableLiveSlugs: LIVE_TOPIC_SLUGS,
  };
}
