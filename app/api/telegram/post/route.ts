import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';

const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN!;
const TELEGRAM_CHANNEL = process.env.TELEGRAM_CHANNEL_ID!;

interface MarketSnapshot {
  niftyPrice: number | null;
  niftyPct: number | null;
  bankNiftyPrice: number | null;
  bankNiftyPct: number | null;
  indiaVix: number | null;
  expectedMovePts: number | null;
  pcr: number | null;
  maxPainStrike: number | null;
}

async function fetchYahooQuote(symbol: string): Promise<{ price: number; pct: number } | null> {
  try {
    const res = await fetch(
      `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?interval=1d&range=1d`,
      { headers: { 'User-Agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(3000), cache: 'no-store' }
    );
    if (!res.ok) return null;
    const json = await res.json();
    const meta = json?.chart?.result?.[0]?.meta;
    const price = Number(meta?.regularMarketPrice || 0);
    const prev = Number(meta?.chartPreviousClose || meta?.previousClose || price);
    if (!Number.isFinite(price) || price <= 0) return null;
    const pct = prev > 0 ? ((price - prev) / prev) * 100 : 0;
    return { price, pct };
  } catch {
    return null;
  }
}

async function fetchNseSnapshot(baseOrigin: string): Promise<{ pcr: number | null; maxPainStrike: number | null }> {
  try {
    const res = await fetch(`${baseOrigin}/api/nse?symbol=NIFTY`, {
      signal: AbortSignal.timeout(3500),
      cache: 'no-store',
    });
    if (!res.ok) return { pcr: null, maxPainStrike: null };
    const json = await res.json();
    const pcr = Number(json?.pcr);
    const maxPainStrike = Number(json?.maxPainStrike);
    return {
      pcr: Number.isFinite(pcr) && pcr > 0 ? pcr : null,
      maxPainStrike: Number.isFinite(maxPainStrike) && maxPainStrike > 0 ? maxPainStrike : null,
    };
  } catch {
    return { pcr: null, maxPainStrike: null };
  }
}

async function fetchMarketSnapshot(baseOrigin: string): Promise<MarketSnapshot> {
  const [nifty, bankNifty, vix, nse] = await Promise.all([
    fetchYahooQuote('^NSEI'),
    fetchYahooQuote('^NSEBANK'),
    fetchYahooQuote('^INDIAVIX'),
    fetchNseSnapshot(baseOrigin),
  ]);

  const niftyPrice = nifty?.price ?? null;
  const indiaVix = vix?.price ?? null;
  const expectedMovePts =
    niftyPrice && indiaVix ? Math.round((niftyPrice * (indiaVix / Math.sqrt(252))) / 100) : null;

  return {
    niftyPrice,
    niftyPct: nifty?.pct ?? null,
    bankNiftyPrice: bankNifty?.price ?? null,
    bankNiftyPct: bankNifty?.pct ?? null,
    indiaVix,
    expectedMovePts,
    pcr: nse.pcr,
    maxPainStrike: nse.maxPainStrike,
  };
}

function formatPct(pct: number | null): string {
  if (pct === null || !Number.isFinite(pct)) return '';
  return ` (${pct >= 0 ? '+' : ''}${pct.toFixed(2)}%)`;
}

async function sendMessage(text: string, parseMode: 'HTML' | 'Markdown' = 'HTML') {
  const res = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: TELEGRAM_CHANNEL,
      text,
      parse_mode: parseMode,
      disable_web_page_preview: false,
    }),
  });
  return res.json();
}

function getTodayEvents(): string {
  const events: Record<string, string[]> = {
    '2026-12-04': ['🏦 RBI MPC Decision Day'],
    '2026-12-16': ['🇺🇸 FOMC Meeting Day 2'],
    '2026-12-17': ['🇺🇸 US FOMC Decision Digest'],
    '2027-02-01': ['📜 India Union Budget Session'],
  };

  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
  return events[today]?.join('\n') || '';
}

function getWeeklyExpiry(): string {
  const day = new Date().toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', weekday: 'long' });
  if (day === 'Tuesday' || day === 'Thursday') return `📅 <b>Watch expiry-week Theta decay carefully today (${day}).</b>`;
  return '';
}

function buildSnapshotBlock(snap: MarketSnapshot, heading: string): string {
  const lines: string[] = [];
  if (snap.niftyPrice) {
    lines.push(`• <b>NIFTY 50:</b> ${Math.round(snap.niftyPrice).toLocaleString('en-IN')}${formatPct(snap.niftyPct)}`);
  }
  if (snap.bankNiftyPrice) {
    lines.push(`• <b>BANKNIFTY:</b> ${Math.round(snap.bankNiftyPrice).toLocaleString('en-IN')}${formatPct(snap.bankNiftyPct)}`);
  }
  if (snap.indiaVix) {
    const moveNote = snap.expectedMovePts ? ` → 1-SD Daily Range ±${snap.expectedMovePts} pts` : '';
    lines.push(`• <b>India VIX:</b> ${snap.indiaVix.toFixed(2)}${moveNote}`);
  }
  if (snap.pcr || snap.maxPainStrike) {
    const parts: string[] = [];
    if (snap.pcr) parts.push(`PCR <b>${snap.pcr.toFixed(2)}</b>`);
    if (snap.maxPainStrike) parts.push(`Max Pain <b>${snap.maxPainStrike.toLocaleString('en-IN')}</b>`);
    lines.push(`• <b>NIFTY OI:</b> ${parts.join(' · ')}`);
  }
  if (lines.length === 0) return '';
  return `\n<b>${heading}:</b>\n${lines.join('\n')}\n`;
}

async function getMorningPost(baseOrigin: string): Promise<string> {
  const now = new Date();
  const date = now.toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', weekday: 'long', day: 'numeric', month: 'long' });
  const todayEvents = getTodayEvents();
  const expiryAlert = getWeeklyExpiry();
  const snap = await fetchMarketSnapshot(baseOrigin);
  const snapshotBlock = buildSnapshotBlock(snap, 'Market Pulse (Delayed Reference)');

  return `🌅 <b>Good Morning, Traders!</b>
${date}

${expiryAlert ? expiryAlert + '\n' : ''}${todayEvents ? todayEvents + '\n' : ''}${snapshotBlock}
<b>Before you size any trade today, check:</b>

📊 <b>Max Pain</b> — Where are option writers defending?
👉 https://maxpain.paperpe.in

📈 <b>Put-Call Ratio &amp; VIX 1-SD Band</b>
👉 https://pcr.paperpe.in  |  https://vix.paperpe.in

🧪 <b>Practice Risk-Free (₹10L Virtual + AI Coach)</b>
👉 https://paperpe.in/trade

<i>All tools are ₹0 free forever. No broker login required.</i>

#NIFTY #BankNifty #OptionsTrading #FnO #PaperPe`;
}

async function getEveningPost(baseOrigin: string): Promise<string> {
  const now = new Date();
  const date = now.toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'long' });
  const snap = await fetchMarketSnapshot(baseOrigin);
  const snapshotBlock = buildSnapshotBlock(snap, 'Closing Reference');

  return `🌆 <b>Market Closing Desk — ${date}</b>
${snapshotBlock}
Did brokerage, STT, or slippage eat into your intraday edge today?

💰 <b>Audit your real net P&amp;L before tomorrow's open:</b>

🧮 Brokerage + STT + GST Calculator
👉 https://brokerage.paperpe.in

📐 1% Position Size Calculator (NIFTY 65 / BANKNIFTY 30)
👉 https://position-size.paperpe.in

📊 Options P&amp;L Payoff Matrix
👉 https://payoff.paperpe.in

<i>₹0 forever. Zero login. Built for Indian F&amp;O &amp; MCX learners.</i>

#Trading #OptionsTrading #NIFTY #FnO #PaperPe`;
}

function getToolSpotlightPost(): string {
  const tools = [
    {
      name: '🧮 Brokerage + STT Calculator',
      hook: 'How much did statutory taxes and brokerage actually cost last month?\n\nMost F&O scalpers are shocked when they see the full breakdown.',
      cta: 'Check brokerage, STT, GST & stamp duty per lot in seconds:',
      url: 'https://brokerage.paperpe.in',
    },
    {
      name: '📐 1% Position Sizing Calculator',
      hook: 'The #1 reason retail accounts blow up:\n\nSizing lots by available margin instead of stop-loss risk.',
      cta: 'Enter your capital + stop-loss → get exact safe lots:',
      url: 'https://position-size.paperpe.in',
    },
    {
      name: '📊 Options P&L Payoff Matrix',
      hook: 'Do you know your exact expiry breakeven before pressing Buy?\n\nNever enter blind on weekly options.',
      cta: 'Simulate P&L across strikes at expiry:',
      url: 'https://payoff.paperpe.in',
    },
    {
      name: '📅 2026 F&O Events & Expiry Calendar',
      hook: 'RBI policy. US FOMC. Union Budget. Monthly Expiry.\n\nIV spikes & crush catch unprepared buyers off guard.',
      cta: 'Track key macro catalysts free:',
      url: 'https://paperpe.in/events',
    },
  ];

  const day = new Date().getDay();
  const tool = tools[day % tools.length];

  return `💡 <b>Free Tool: ${tool.name}</b>

${tool.hook}

${tool.cta}
👉 ${tool.url}

<i>100% free forever. No login required.</i>

#FreeTools #OptionsTrading #NIFTY #FnO #PaperPe`;
}

function isAuthorizedCron(req: NextRequest): boolean {
  const secret = process.env.CRON_SECRET?.replace(/[\uFEFF\r\n]/g, '').trim();
  if (!secret) return false;
  const authHeader = (req.headers.get('authorization') || '').trim();
  const expected = `Bearer ${secret}`;
  const a = Buffer.from(authHeader, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

async function handleTelegramDispatch(type: string, baseOrigin: string) {
  let text: string;
  switch (type) {
    case 'morning':
      text = await getMorningPost(baseOrigin);
      break;
    case 'evening':
      text = await getEveningPost(baseOrigin);
      break;
    case 'tool':
      text = getToolSpotlightPost();
      break;
    default:
      return NextResponse.json({ error: 'Unknown type' }, { status: 400 });
  }

  const result = await sendMessage(text);
  if (!result.ok) {
    console.error('Telegram send failed:', result);
    return NextResponse.json({ error: 'Failed to send Telegram brief' }, { status: 500 });
  }

  return NextResponse.json({ success: true, type, message_id: result.result?.message_id });
}

export async function POST(req: NextRequest) {
  if (!isAuthorizedCron(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const { type } = await req.json().catch(() => ({ type: 'morning' }));
  return handleTelegramDispatch(String(type || 'morning'), req.nextUrl.origin);
}

export async function GET(req: NextRequest) {
  if (!isAuthorizedCron(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const type = new URL(req.url).searchParams.get('type') || 'morning';
  return handleTelegramDispatch(type, req.nextUrl.origin);
}
