import { campaignLink } from '@/lib/social/links';
import {
  callTelegramApi,
  getOptionalSupabaseAdmin,
  getTelegramConfig,
  isAuthorizedBearer,
  logTelegramSocialPost,
} from '@/lib/social/telegram';
import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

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
    if (json?.fallback) return { pcr: null, maxPainStrike: null };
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
  return callTelegramApi('sendMessage', {
    text,
    parse_mode: parseMode,
    disable_web_page_preview: false,
  });
}

function getTodayEvents(): string {
  // Keep upcoming macro dates (RBI MPC, FOMC, Budget) refreshed in IST (YYYY-MM-DD).
  const events: Record<string, string[]> = {
    '2027-02-01': ['📜 India Union Budget Session'],
  };

  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
  return events[today]?.join('\n') || '';
}

function getWeeklyExpiry(): string {
  const day = new Date().toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', weekday: 'long' });
  if (day === 'Tuesday') return '📅 <b>NIFTY weekly expiry day today (Tuesday) — watch Theta decay carefully.</b>';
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
👉 ${taggedTool('/max-pain', 'morning')}

📈 <b>Put-Call Ratio &amp; VIX 1-SD Band</b>
👉 ${taggedTool('/pcr', 'morning')}  |  ${taggedTool('/tools/vix-range', 'morning')}

🧪 <b>Practice Risk-Free (₹10L Virtual + AI Coach)</b>
👉 ${taggedTool('/trade', 'morning')}

<i>All tools are ₹0 free forever. No broker login required. Forward this pre-market brief to a trading friend · @paperpe_in</i>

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
👉 ${taggedTool('/tools/brokerage', 'evening')}

📐 1% Position Size Calculator (NIFTY 65 / BANKNIFTY 30)
👉 ${taggedTool('/tools/position-size', 'evening')}

📊 Options P&amp;L Payoff Matrix
👉 ${taggedTool('/options-pl-calculator', 'evening')}

<i>₹0 forever. Zero login. Forward this closing check to a friend who overtrades · @paperpe_in</i>

#Trading #OptionsTrading #NIFTY #FnO #PaperPe`;
}

function taggedTool(path: string, slot: string) {
  return campaignLink(path, 'telegram', 'organic_social', slot + '-' + path.split('/').pop()).replaceAll('&', '&amp;');
}

function getToolSpotlightPost(): string {
  const tools = [
    {
      name: '🧮 Brokerage + STT Calculator',
      hook: 'What happens to the result when you include the cost of both orders?',
      cta: 'Check brokerage, STT, GST &amp; stamp duty per lot in seconds:',
      url: taggedTool('/tools/brokerage', 'spotlight'),
    },
    {
      name: '📐 1% Position Sizing Calculator',
      hook: 'How does a wider stop change your simulated position size?',
      cta: 'Enter your capital + stop-loss → estimate the number of lots.',
      url: taggedTool('/tools/position-size', 'spotlight'),
    },
    {
      name: '📊 Options P&amp;L Payoff Matrix',
      hook: 'What happens if the index finishes at your strike on expiry day?',
      cta: 'Simulate P&amp;L across strikes at expiry:',
      url: taggedTool('/options-pl-calculator', 'spotlight'),
    },
    {
      name: 'Option Greeks calculator',
      hook: 'Keep the index price fixed. What happens when you change the days to expiry?',
      cta: 'Change the time to expiry and compare theoretical prices.',
      url: taggedTool('/calculator', 'spotlight'),
    },
  ];

  const now = new Date();
  const week = Math.floor(now.getTime() / (7 * 86400000));
  const tool = tools[(2 * week + (now.getUTCDay() === 4 ? 1 : 0)) % tools.length];

  return `💡 <b>Free Tool: ${tool.name}</b>

${tool.hook}

${tool.cta}
👉 ${tool.url}

<i>100% free forever. No login required.</i>

#FreeTools #OptionsTrading #NIFTY #FnO #PaperPe`;
}

function isAuthorizedCron(req: NextRequest): boolean {
  return isAuthorizedBearer(req.headers.get('authorization'), ['CRON_SECRET']);
}

async function wasRecentlyDispatched(type: string): Promise<string | null> {
  const sb = getOptionalSupabaseAdmin();
  if (!sb) return null;
  try {
    const { data } = await sb
      .from('social_posts')
      .select('posted_at')
      .eq('tweet_type', `tg-brief:${type}`)
      .eq('success', true)
      .order('posted_at', { ascending: false })
      .limit(1);
    const postedAt = data?.[0]?.posted_at;
    if (!postedAt) return null;
    const latestMs = new Date(postedAt).getTime();
    if (!Number.isNaN(latestMs) && Date.now() - latestMs < 20 * 60 * 1000) {
      return String(postedAt);
    }
  } catch (err) {
    console.error('Telegram duplicate guard check failed:', err);
  }
  return null;
}

async function handleTelegramDispatch(type: string, baseOrigin: string, enforceDuplicateGuard = false) {
  if (!['morning', 'evening', 'tool'].includes(type)) {
    return NextResponse.json({ error: 'Unknown type' }, { status: 400 });
  }

  if (!getTelegramConfig()) {
    return NextResponse.json({ error: 'Missing TELEGRAM_BOT_TOKEN or TELEGRAM_CHANNEL_ID' }, { status: 503 });
  }

  if (enforceDuplicateGuard) {
    const lastPostedAt = await wasRecentlyDispatched(type);
    if (lastPostedAt) {
      return NextResponse.json({
        skipped: true,
        type,
        reason: 'Already sent this Telegram brief within 20 minutes (duplicate trigger guard)',
        lastPostedAt,
      });
    }
  }

  let text: string;
  switch (type) {
    case 'morning':
      text = await getMorningPost(baseOrigin);
      break;
    case 'evening':
      text = await getEveningPost(baseOrigin);
      break;
    default:
      text = getToolSpotlightPost();
      break;
  }

  const result = await sendMessage(text);
  if (!result.ok) {
    const error = result.error || 'Failed to send Telegram brief';
    console.error('Telegram send failed:', error);
    await logTelegramSocialPost({
      type: `tg-brief-error:${type}`,
      text: error,
      success: false,
    });
    return NextResponse.json({ error: 'Failed to send Telegram brief' }, { status: 500 });
  }

  await logTelegramSocialPost({
    type: `tg-brief:${type}`,
    text,
    messageId: result.messageId ?? null,
    success: true,
  });

  return NextResponse.json({ success: true, type, message_id: result.messageId });
}

export async function POST(req: NextRequest) {
  if (!isAuthorizedCron(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const { type } = await req.json().catch(() => ({ type: 'morning' }));
  return handleTelegramDispatch(String(type || 'morning'), req.nextUrl.origin, false);
}

export async function GET(req: NextRequest) {
  if (!isAuthorizedCron(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const type = new URL(req.url).searchParams.get('type') || 'morning';
  return handleTelegramDispatch(type, req.nextUrl.origin, true);
}
