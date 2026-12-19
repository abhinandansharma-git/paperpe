import { DEFAULT_VIRTUAL_CAPITAL } from './instruments';

export type TraderEmotion = 'confident' | 'calm' | 'fearful' | 'angry' | 'fomo';

export const EMOTION_OPTIONS: {
  id: TraderEmotion;
  label: string;
  emoji: string;
  hint: string;
}[] = [
  { id: 'calm', label: 'Calm', emoji: '😎', hint: 'Followed plan & risk limits' },
  { id: 'confident', label: 'Confident', emoji: '😊', hint: 'Clear thesis & confirmation' },
  { id: 'fearful', label: 'Fearful', emoji: '😰', hint: 'Hesitated or cut winner early' },
  { id: 'fomo', label: 'FOMO', emoji: '🔥', hint: 'Chased move afraid to miss out' },
  { id: 'angry', label: 'Angry', emoji: '😡', hint: 'Tilted / revenge sizing after loss' },
];

export const SETUP_OPTIONS = [
  'ORB Breakout',
  'VWAP Pullback',
  'Liquidity Sweep Reversal',
  'Range Mean Reversion',
  'Trend Continuation',
  'Expiry Theta Decay',
  'Impulse Scalp',
] as const;

export const CANDLE_PATTERN_OPTIONS = [
  'Bullish Engulfing',
  'Pin Bar / Hammer',
  'Inside Bar Breakout',
  'Shooting Star Rejection',
  'Liquidity Sweep Wick',
  'Extended Chase Candle',
] as const;

export interface TradeMeta {
  note: string;
  setup?: string;
  emotion?: TraderEmotion;
  candlePattern?: string;
  mode?: 'LIVE' | 'REPLAY';
  replaySessionId?: string;
  challengeId?: string;
  simulatedTimeIst?: string;
  chargesText?: string;
  product?: string;
  orderType?: string;
  expiry?: string;
}

export interface PaperTradeLike {
  id: string;
  symbol: string;
  instrument_type: string;
  direction: 'LONG' | 'SHORT';
  quantity: number;
  lot_size: number;
  entry_price: number;
  exit_price?: number | null;
  stop_loss?: number | null;
  target?: number | null;
  status: 'OPEN' | 'CLOSED' | 'CANCELLED';
  pnl?: number | null;
  notes?: string | null;
  created_at: string;
  closed_at?: string | null;
}

export interface MistakeFinding {
  code:
    | 'NO_STOP_LOSS'
    | 'INVERTED_RR'
    | 'OVERSIZED_RISK'
    | 'REVENGE_TRADE'
    | 'OVERTRADING'
    | 'AVERAGING_LOSER'
    | 'EARLY_OPEN_CHOP'
    | 'FOMO_ENTRY';
  severity: 'critical' | 'warn';
  title: string;
  detail: string;
  recommendation: string;
}

export interface DailyChallengeSpec {
  id: string;
  title: string;
  ruleSummary: string;
  targetDescription: string;
  xpReward: number;
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
  progressText: string;
}

const META_MARKER = '[[PP_META:';
const META_END = ']]';

/** Encode structured journal metadata safely inside `paper_trades.notes` without schema changes. */
export function encodeTradeNotes(meta: TradeMeta): string {
  const cleanPayload: Record<string, string> = {};
  if (meta.setup) cleanPayload.s = meta.setup;
  if (meta.emotion) cleanPayload.e = meta.emotion;
  if (meta.candlePattern) cleanPayload.c = meta.candlePattern;
  if (meta.mode) cleanPayload.m = meta.mode;
  if (meta.replaySessionId) cleanPayload.r = meta.replaySessionId;
  if (meta.challengeId) cleanPayload.ch = meta.challengeId;
  if (meta.simulatedTimeIst) cleanPayload.t = meta.simulatedTimeIst;
  if (meta.product) cleanPayload.p = meta.product;
  if (meta.orderType) cleanPayload.o = meta.orderType;
  if (meta.expiry) cleanPayload.x = meta.expiry;

  const base = [meta.note?.trim(), meta.chargesText?.trim()].filter(Boolean).join(' · ');
  if (Object.keys(cleanPayload).length === 0) {
    return base.slice(0, 480);
  }
  const encoded = `${META_MARKER}${JSON.stringify(cleanPayload)}${META_END}`;
  const maxBase = Math.max(0, 480 - encoded.length - 1);
  return base ? `${base.slice(0, maxBase)} ${encoded}`.trim() : encoded;
}

/** Decode structured journal metadata from `paper_trades.notes`, preserving plain legacy notes. */
export function decodeTradeNotes(raw?: string | null): TradeMeta {
  if (!raw) return { note: '' };
  const idx = raw.lastIndexOf(META_MARKER);
  if (idx === -1) return { note: raw };
  const endIdx = raw.indexOf(META_END, idx);
  if (endIdx === -1) return { note: raw };

  const jsonPart = raw.slice(idx + META_MARKER.length, endIdx);
  const textPart = `${raw.slice(0, idx)}${raw.slice(endIdx + META_END.length)}`.trim();
  try {
    const parsed = JSON.parse(jsonPart);
    return {
      note: textPart,
      setup: typeof parsed.s === 'string' ? parsed.s : undefined,
      emotion: typeof parsed.e === 'string' ? (parsed.e as TraderEmotion) : undefined,
      candlePattern: typeof parsed.c === 'string' ? parsed.c : undefined,
      mode: parsed.m === 'REPLAY' ? 'REPLAY' : parsed.m === 'LIVE' ? 'LIVE' : undefined,
      replaySessionId: typeof parsed.r === 'string' ? parsed.r : undefined,
      challengeId: typeof parsed.ch === 'string' ? parsed.ch : undefined,
      simulatedTimeIst: typeof parsed.t === 'string' ? parsed.t : undefined,
      product: typeof parsed.p === 'string' ? parsed.p : undefined,
      orderType: typeof parsed.o === 'string' ? parsed.o : undefined,
      expiry: typeof parsed.x === 'string' ? parsed.x : undefined,
    };
  } catch {
    return { note: raw };
  }
}

function getIstParts(iso: string, simulatedTimeIst?: string): {
  dateKey: string;
  weekday: string;
  minutesFromMidnight: number;
} {
  const dt = new Date(iso);
  const dateKey = dt.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
  const weekday = dt.toLocaleDateString('en-US', { timeZone: 'Asia/Kolkata', weekday: 'short' });

  if (simulatedTimeIst && /^\d{2}:\d{2}/.test(simulatedTimeIst)) {
    const [hh, mm] = simulatedTimeIst.split(':').map(Number);
    return { dateKey, weekday, minutesFromMidnight: hh * 60 + mm };
  }

  const hm = dt.toLocaleTimeString('en-GB', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  const [hh, mm] = hm.split(':').map(Number);
  return { dateKey, weekday, minutesFromMidnight: (hh || 0) * 60 + (mm || 0) };
}

/** Audit a single trade against behavioral & risk-management rules. */
export function auditTradeMistakes(
  trade: PaperTradeLike,
  allTrades: PaperTradeLike[],
  virtualCapital = DEFAULT_VIRTUAL_CAPITAL
): MistakeFinding[] {
  const findings: MistakeFinding[] = [];
  const meta = decodeTradeNotes(trade.notes);
  const entry = Number(trade.entry_price);
  const qty = Number(trade.quantity);
  const sl = trade.stop_loss ? Number(trade.stop_loss) : null;
  const tgt = trade.target ? Number(trade.target) : null;

  if (!sl) {
    findings.push({
      code: 'NO_STOP_LOSS',
      severity: 'critical',
      title: 'No Stop-Loss Set',
      detail: 'You entered this position without a hard Stop-Loss level.',
      recommendation: 'Always define an invalidation Stop-Loss before clicking Buy/Sell so max loss stays capped.',
    });
  } else {
    const slDist = Math.abs(entry - sl);
    const riskInr = slDist * qty;
    const riskPct = (riskInr / Math.max(1, virtualCapital)) * 100;

    if (riskPct > 2) {
      findings.push({
        code: 'OVERSIZED_RISK',
        severity: riskPct >= 5 ? 'critical' : 'warn',
        title: `Risked ${riskPct.toFixed(1)}% on One Trade`,
        detail: `Stop-loss risk was ₹${Math.round(riskInr).toLocaleString('en-IN')} (${riskPct.toFixed(1)}% of ₹${Math.round(virtualCapital / 100000)}L capital).`,
        recommendation: 'Keep risk per trade ≤ 1%–2% by cutting lots or tightening structural stop.',
      });
    }

    if (tgt) {
      const tgtDist = Math.abs(tgt - entry);
      if (tgtDist > 0 && slDist > tgtDist * 1.4) {
        const ratio = (slDist / tgtDist).toFixed(1);
        findings.push({
          code: 'INVERTED_RR',
          severity: slDist >= tgtDist * 2 ? 'critical' : 'warn',
          title: `Stop-Loss Was ${ratio}x Larger Than Target`,
          detail: `Risking ₹${Math.round(slDist * qty).toLocaleString('en-IN')} to make ₹${Math.round(tgtDist * qty).toLocaleString('en-IN')} requires an unsustainable win rate.`,
          recommendation: 'Target at least 1:1.5 to 1:2 Risk:Reward or skip low-asymmetry setups.',
        });
      }
    }
  }

  const createdMs = new Date(trade.created_at).getTime();
  const { dateKey, minutesFromMidnight } = getIstParts(trade.created_at, meta.simulatedTimeIst);

  // 9:15 - 9:30 AM IST opening noise window (555 to 570 mins)
  if (minutesFromMidnight >= 555 && minutesFromMidnight <= 570) {
    findings.push({
      code: 'EARLY_OPEN_CHOP',
      severity: 'warn',
      title: 'Entered During 9:15–9:30 Opening Chop',
      detail: 'First 15 minutes have widest spreads and frequent stop-hunts on both sides.',
      recommendation: 'Let the 9:15–9:30 Opening Range form and enter on retest or VWAP reclaim.',
    });
  }

  // Same-day overtrading (> 4 trades/day)
  const sameDayTrades = allTrades.filter((t) => {
    const tMeta = decodeTradeNotes(t.notes);
    return getIstParts(t.created_at, tMeta.simulatedTimeIst).dateKey === dateKey;
  });
  if (sameDayTrades.length > 4) {
    findings.push({
      code: 'OVERTRADING',
      severity: 'warn',
      title: `Overtrading (${sameDayTrades.length} Trades on ${dateKey})`,
      detail: 'Placing more than 4 trades in one session compounds brokerage drag and mental fatigue.',
      recommendation: 'Cap daily bullets at 2–3 high-conviction setups.',
    });
  }

  // Revenge trading (entered within 15 minutes after closing a losing trade)
  const recentLoss = allTrades.find((other) => {
    if (other.id === trade.id || other.status !== 'CLOSED' || Number(other.pnl || 0) >= 0) return false;
    const closedMs = new Date(other.closed_at || other.created_at).getTime();
    const diffMin = (createdMs - closedMs) / 60_000;
    return diffMin >= 0 && diffMin <= 15;
  });
  if (recentLoss) {
    findings.push({
      code: 'REVENGE_TRADE',
      severity: 'critical',
      title: 'Possible Revenge Trade (<15m After Loss)',
      detail: `Opened shortly after taking a loss of ₹${Math.abs(Math.round(Number(recentLoss.pnl || 0))).toLocaleString('en-IN')} on ${recentLoss.symbol}.`,
      recommendation: 'Enforce a mandatory 15-minute cooldown after every red trade.',
    });
  }

  // Averaging a loser: another same-direction trade opened lower (for LONG) / higher (for SHORT) while prior open/losing
  const averagedLoser = allTrades.find((other) => {
    if (other.id === trade.id || other.symbol !== trade.symbol || other.direction !== trade.direction) return false;
    const otherTime = new Date(other.created_at).getTime();
    if (otherTime >= createdMs) return false;
    if (other.status === 'OPEN') {
      return trade.direction === 'LONG'
        ? entry < Number(other.entry_price)
        : entry > Number(other.entry_price);
    }
    return false;
  });
  if (averagedLoser) {
    findings.push({
      code: 'AVERAGING_LOSER',
      severity: 'critical',
      title: 'Averaged Down a Losing Position',
      detail: `Added more ${trade.direction} size on ${trade.symbol} at a worse price while the first leg was underwater.`,
      recommendation: 'Scale only into winners above structure — never add to an unvalidated loser.',
    });
  }

  if (meta.emotion === 'fomo' || meta.candlePattern === 'Extended Chase Candle') {
    findings.push({
      code: 'FOMO_ENTRY',
      severity: 'warn',
      title: 'FOMO / Extended Candle Chase',
      detail: 'Chasing an already-extended bar increases immediate pullback stop-out risk.',
      recommendation: 'Wait for a 38%–50% candle pullback or VWAP touch before entering.',
    });
  }

  return findings;
}

/** Generate instant personalized post-trade mentor debrief bullets. */
export function coachSingleTrade(
  trade: PaperTradeLike,
  allTrades: PaperTradeLike[],
  virtualCapital = DEFAULT_VIRTUAL_CAPITAL
): { headline: string; bullets: string[]; mistakes: MistakeFinding[]; score: number } {
  const mistakes = auditTradeMistakes(trade, allTrades, virtualCapital);
  const meta = decodeTradeNotes(trade.notes);
  const bullets: string[] = [];

  for (const m of mistakes) {
    bullets.push(`${m.title}: ${m.detail} ${m.recommendation}`);
  }

  const pnl = Number(trade.pnl || 0);
  if (trade.status === 'CLOSED') {
    if (pnl > 0 && mistakes.length === 0) {
      bullets.push('Clean rule-following execution — protected downside, respected plan, and captured net gains.');
    } else if (pnl > 0 && mistakes.length > 0) {
      bullets.push('Green P&L came despite broken rules — do not let a lucky outcome reinforce risky habits.');
    } else if (pnl < 0 && mistakes.length === 0) {
      bullets.push('Good loss: your stop-loss and risk sizing protected capital. Losses inside rules are normal operating cost.');
    }
  } else if (mistakes.length === 0) {
    bullets.push('Solid entry discipline: risk defined and clean sizing. Stick to your Stop Loss and Target without moving SL wider.');
  }

  if (meta.emotion === 'angry' || meta.emotion === 'fearful') {
    bullets.push(`Emotional state logged as "${meta.emotion}" — reduce lot size by 50% until you feel calm and objective.`);
  }

  const criticalCount = mistakes.filter((m) => m.severity === 'critical').length;
  const warnCount = mistakes.filter((m) => m.severity === 'warn').length;
  const score = Math.max(20, 100 - criticalCount * 28 - warnCount * 14);

  const headline =
    mistakes.length === 0
      ? 'Disciplined Execution (A+ Process)'
      : criticalCount > 0
        ? `Rule Alert: ${mistakes[0].title}`
        : `Coach Note: ${mistakes[0].title}`;

  return { headline, bullets, mistakes, score };
}

export interface GoLiveCriterion {
  id: string;
  label: string;
  target: string;
  current: string;
  passed: boolean;
  points: number;
  maxPoints: number;
}

export interface GoLiveReadiness {
  score: number;
  verdict: 'NOT_READY' | 'BUILDING_EDGE' | 'READY_TO_GO_LIVE';
  summary: string;
  criteria: GoLiveCriterion[];
}

export interface TraderBehaviorReport {
  totalTrades: number;
  closedTrades: number;
  winRate: number;
  totalPnl: number;
  profitFactor: number;
  avgRiskPerTradePct: number;
  disciplineScore: number;
  maxDrawdownInr: number;
  maxDrawdownPct: number;
  avgHoldMinutes: number;
  revengeTradesCount: number;
  noSlCount: number;
  consistencyStreakDays: number;
  goLiveReadiness: GoLiveReadiness;
  weekdayStats: { day: string; trades: number; winRate: number; pnl: number }[];
  timeWindowStats: { window: string; trades: number; winRate: number; pnl: number }[];
  setupStats: { setup: string; trades: number; winRate: number; pnl: number }[];
  candleStats: { pattern: string; trades: number; winRate: number; pnl: number }[];
  emotionStats: { emotion: TraderEmotion; label: string; emoji: string; trades: number; winRate: number; pnl: number }[];
  personalizedInsights: string[];
  mistakesSummary: { code: string; title: string; count: number }[];
}

/** Full "Fitbit for Traders" diagnostic across a trader's journal & trade history. */
export function analyzeTraderBehavior(
  trades: PaperTradeLike[],
  virtualCapital = DEFAULT_VIRTUAL_CAPITAL,
  readinessChecklistPct?: number
): TraderBehaviorReport {
  const closed = trades.filter((t) => t.status === 'CLOSED');
  const totalTrades = trades.length;
  const closedCount = closed.length;
  const wins = closed.filter((t) => Number(t.pnl || 0) > 0).length;
  const winRate = closedCount > 0 ? Math.round((wins / closedCount) * 100) : 0;
  const totalPnl = Number(closed.reduce((s, t) => s + Number(t.pnl || 0), 0).toFixed(2));

  // Equity curve max drawdown
  const chronoClosed = [...closed].sort(
    (a, b) => new Date(a.closed_at || a.created_at).getTime() - new Date(b.closed_at || b.created_at).getTime()
  );
  let equity = virtualCapital;
  let peak = virtualCapital;
  let maxDd = 0;
  let holdMinsSum = 0;
  let holdCount = 0;

  for (const t of chronoClosed) {
    equity += Number(t.pnl || 0);
    if (equity > peak) peak = equity;
    const dd = peak - equity;
    if (dd > maxDd) maxDd = dd;
    if (t.closed_at && t.created_at) {
      const mins = Math.max(1, (new Date(t.closed_at).getTime() - new Date(t.created_at).getTime()) / 60_000);
      holdMinsSum += mins;
      holdCount++;
    }
  }
  const maxDrawdownPct = Number(((maxDd / Math.max(1, peak)) * 100).toFixed(2));
  const avgHoldMinutes = holdCount > 0 ? Math.round(holdMinsSum / holdCount) : 0;

  // Buckets
  const weekdayMap = new Map<string, { trades: number; wins: number; pnl: number }>();
  const windowMap = new Map<string, { trades: number; wins: number; pnl: number }>();
  const setupMap = new Map<string, { trades: number; wins: number; pnl: number }>();
  const candleMap = new Map<string, { trades: number; wins: number; pnl: number }>();
  const emotionMap = new Map<TraderEmotion, { trades: number; wins: number; pnl: number }>();
  const mistakeCountMap = new Map<string, { title: string; count: number }>();

  let revengeTradesCount = 0;
  let noSlCount = 0;
  let totalScoreSum = 0;
  let riskPctSum = 0;
  let riskCount = 0;

  for (const t of trades) {
    const audit = coachSingleTrade(t, trades, virtualCapital);
    totalScoreSum += audit.score;
    for (const m of audit.mistakes) {
      if (m.code === 'REVENGE_TRADE') revengeTradesCount++;
      if (m.code === 'NO_STOP_LOSS') noSlCount++;
      const prev = mistakeCountMap.get(m.code) || { title: m.title, count: 0 };
      mistakeCountMap.set(m.code, { title: m.title, count: prev.count + 1 });
    }
    const entry = Number(t.entry_price || 0);
    const qty = Number(t.quantity || 0);
    if (t.stop_loss && entry > 0 && qty > 0) {
      const plannedRiskPct = (Math.abs(entry - Number(t.stop_loss)) * qty / Math.max(1, virtualCapital)) * 100;
      riskPctSum += plannedRiskPct;
      riskCount++;
    } else if (t.status === 'CLOSED' && Number(t.pnl || 0) < 0) {
      const realizedRiskPct = (Math.abs(Number(t.pnl || 0)) / Math.max(1, virtualCapital)) * 100;
      riskPctSum += realizedRiskPct;
      riskCount++;
    }
  }

  let grossProfit = 0;
  let grossLoss = 0;
  for (const t of closed) {
    const p = Number(t.pnl || 0);
    if (p > 0) grossProfit += p;
    else if (p < 0) grossLoss += Math.abs(p);
  }
  const profitFactor =
    closedCount === 0
      ? 0
      : grossLoss > 0
        ? Number((grossProfit / grossLoss).toFixed(2))
        : grossProfit > 0
          ? 3.0
          : 0;
  const avgRiskPerTradePct = riskCount > 0 ? Number((riskPctSum / riskCount).toFixed(2)) : 0;

  for (const t of closed) {
    const pnl = Number(t.pnl || 0);
    const isWin = pnl > 0 ? 1 : 0;
    const meta = decodeTradeNotes(t.notes);
    const { weekday, minutesFromMidnight } = getIstParts(t.created_at, meta.simulatedTimeIst);

    const wEntry = weekdayMap.get(weekday) || { trades: 0, wins: 0, pnl: 0 };
    weekdayMap.set(weekday, { trades: wEntry.trades + 1, wins: wEntry.wins + isWin, pnl: wEntry.pnl + pnl });

    const windowLabel =
      minutesFromMidnight >= 555 && minutesFromMidnight <= 570
        ? '09:15–09:30'
        : minutesFromMidnight > 570 && minutesFromMidnight <= 690
          ? '09:30–11:30'
          : minutesFromMidnight > 690 && minutesFromMidnight <= 840
            ? '11:30–14:00'
            : minutesFromMidnight > 840 && minutesFromMidnight <= 930
              ? '14:00–15:30'
              : 'After Hours / MCX';
    const winEntry = windowMap.get(windowLabel) || { trades: 0, wins: 0, pnl: 0 };
    windowMap.set(windowLabel, { trades: winEntry.trades + 1, wins: winEntry.wins + isWin, pnl: winEntry.pnl + pnl });

    const setupKey = meta.setup || 'Untagged Setup';
    const sEntry = setupMap.get(setupKey) || { trades: 0, wins: 0, pnl: 0 };
    setupMap.set(setupKey, { trades: sEntry.trades + 1, wins: sEntry.wins + isWin, pnl: sEntry.pnl + pnl });

    const candleKey = meta.candlePattern || 'No Pattern Logged';
    const cEntry = candleMap.get(candleKey) || { trades: 0, wins: 0, pnl: 0 };
    candleMap.set(candleKey, { trades: cEntry.trades + 1, wins: cEntry.wins + isWin, pnl: cEntry.pnl + pnl });

    if (meta.emotion) {
      const eEntry = emotionMap.get(meta.emotion) || { trades: 0, wins: 0, pnl: 0 };
      emotionMap.set(meta.emotion, { trades: eEntry.trades + 1, wins: eEntry.wins + isWin, pnl: eEntry.pnl + pnl });
    }
  }

  const weekdayOrder = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const weekdayStats = Array.from(weekdayMap.entries())
    .map(([day, v]) => ({
      day,
      trades: v.trades,
      winRate: Math.round((v.wins / v.trades) * 100),
      pnl: Math.round(v.pnl),
    }))
    .sort((a, b) => weekdayOrder.indexOf(a.day) - weekdayOrder.indexOf(b.day));

  const timeWindowStats = Array.from(windowMap.entries()).map(([window, v]) => ({
    window,
    trades: v.trades,
    winRate: Math.round((v.wins / v.trades) * 100),
    pnl: Math.round(v.pnl),
  }));

  const setupStats = Array.from(setupMap.entries())
    .map(([setup, v]) => ({
      setup,
      trades: v.trades,
      winRate: Math.round((v.wins / v.trades) * 100),
      pnl: Math.round(v.pnl),
    }))
    .sort((a, b) => b.pnl - a.pnl);

  const candleStats = Array.from(candleMap.entries())
    .map(([pattern, v]) => ({
      pattern,
      trades: v.trades,
      winRate: Math.round((v.wins / v.trades) * 100),
      pnl: Math.round(v.pnl),
    }))
    .sort((a, b) => a.winRate - b.winRate);

  const emotionStats = EMOTION_OPTIONS.map((opt) => {
    const v = emotionMap.get(opt.id);
    return {
      emotion: opt.id,
      label: opt.label,
      emoji: opt.emoji,
      trades: v?.trades || 0,
      winRate: v && v.trades > 0 ? Math.round((v.wins / v.trades) * 100) : 0,
      pnl: Math.round(v?.pnl || 0),
    };
  });

  const personalizedInsights: string[] = [];
  const earlyChop = windowMap.get('09:15–09:30');
  if (earlyChop && earlyChop.trades > 0 && closedCount > earlyChop.trades) {
    const withoutEarlyWins = wins - earlyChop.wins;
    const withoutEarlyTrades = closedCount - earlyChop.trades;
    const improvedRate = Math.round((withoutEarlyWins / Math.max(1, withoutEarlyTrades)) * 100);
    if (improvedRate > winRate) {
      personalizedInsights.push(
        `Your win rate improves from ${winRate}% to ${improvedRate}% when you avoid trading between 9:15–9:30 AM IST.`
      );
    }
  }
  if (weekdayStats.length >= 2) {
    const bestDay = [...weekdayStats].sort((a, b) => b.pnl - a.pnl)[0];
    if (bestDay.pnl > 0) {
      personalizedInsights.push(
        `Best day of week: ${bestDay.day} (${bestDay.winRate}% win rate, +₹${bestDay.pnl.toLocaleString('en-IN')}).`
      );
    }
  }
  if (setupStats.length > 0 && setupStats[0].setup !== 'Untagged Setup') {
    const topSetup = setupStats[0];
    personalizedInsights.push(
      `Highest-edge setup: ${topSetup.setup} (${topSetup.winRate}% win rate across ${topSetup.trades} trades).`
    );
  }
  const worstCandle = candleStats.find((c) => c.pattern !== 'No Pattern Logged' && c.pnl < 0);
  if (worstCandle) {
    personalizedInsights.push(
      `Pattern leak: ${worstCandle.pattern} fails most often (${worstCandle.winRate}% win rate, -₹${Math.abs(worstCandle.pnl).toLocaleString('en-IN')}).`
    );
  }
  const bestEmotion = [...emotionStats].filter((e) => e.trades > 0).sort((a, b) => b.pnl - a.pnl)[0];
  const worstEmotion = [...emotionStats].filter((e) => e.trades > 0).sort((a, b) => a.pnl - b.pnl)[0];
  if (bestEmotion && worstEmotion && bestEmotion.emotion !== worstEmotion.emotion) {
    personalizedInsights.push(
      `Emotion impact: you average +₹${Math.round(bestEmotion.pnl / bestEmotion.trades).toLocaleString('en-IN')}/trade when ${bestEmotion.emoji} ${bestEmotion.label} vs ₹${Math.round(worstEmotion.pnl / worstEmotion.trades).toLocaleString('en-IN')}/trade when ${worstEmotion.emoji} ${worstEmotion.label}.`
    );
  }
  if (revengeTradesCount > 0) {
    personalizedInsights.push(
      `Detected ${revengeTradesCount} revenge trade${revengeTradesCount > 1 ? 's' : ''} opened within 15 mins of a loss.`
    );
  }
  if (noSlCount > 0) {
    personalizedInsights.push(
      `${noSlCount} of ${totalTrades} trades were opened without a Stop Loss — setting SL on 100% of orders immediately boosts survival.`
    );
  }
  if (personalizedInsights.length === 0) {
    personalizedInsights.push(
      closedCount === 0
        ? 'AI Coach is live. Place a NIFTY trade with Stop-Loss, tag your emotion, then square off — this panel will score 9:15–9:30 leaks, revenge entries, and weekday edge.'
        : 'Coach is scoring this journal. Square off more tagged trades and weekday, setup, and emotion edges will show here.'
    );
    personalizedInsights.push(
      'Mistake Detector flags missing SL and weak R:R before you click Buy. Rule Lockout can hard-block 9:15–9:30 chop.'
    );
    personalizedInsights.push(
      'Replay Mode lets you step historical 5m candles and click any bar for Candle AI X-Ray.'
    );
  }

  // Consistency streak: consecutive disciplined IST trading days (allowing up to 3-day weekend gaps)
  const daySlMap = new Map<string, { hasTrade: boolean; allSl: boolean }>();
  for (const t of trades) {
    const meta = decodeTradeNotes(t.notes);
    const { dateKey } = getIstParts(t.created_at, meta.simulatedTimeIst);
    const prev = daySlMap.get(dateKey) || { hasTrade: true, allSl: true };
    daySlMap.set(dateKey, { hasTrade: true, allSl: prev.allSl && Boolean(t.stop_loss) });
  }
  const disciplinedDaysDesc = Array.from(daySlMap.entries())
    .filter(([, v]) => v.hasTrade && v.allSl)
    .map(([k]) => k)
    .sort((a, b) => (a < b ? 1 : -1));
  let consistencyStreakDays = 0;
  let prevDayMs: number | null = null;
  for (const dk of disciplinedDaysDesc) {
    const ms = new Date(`${dk}T00:00:00Z`).getTime();
    if (prevDayMs === null) {
      consistencyStreakDays = 1;
      prevDayMs = ms;
    } else {
      const diffDays = Math.round((prevDayMs - ms) / 86_400_000);
      if (diffDays <= 3) {
        consistencyStreakDays += 1;
        prevDayMs = ms;
      } else {
        break;
      }
    }
  }

  const disciplineScore = totalTrades > 0 ? Math.round(totalScoreSum / totalTrades) : 100;
  const slCoveragePct = totalTrades > 0 ? Math.round(((totalTrades - noSlCount) / totalTrades) * 100) : 0;
  const samplePts = Math.min(20, Math.round((closedCount / 25) * 20));
  const slPts = totalTrades > 0 ? Math.round((slCoveragePct / 100) * 15) : 0;
  const riskPts =
    totalTrades === 0
      ? 0
      : avgRiskPerTradePct === 0
        ? 0
        : avgRiskPerTradePct <= 2
          ? 15
          : avgRiskPerTradePct <= 3.5
            ? 8
            : 2;
  const ddPts =
    closedCount === 0
      ? 0
      : maxDrawdownPct <= 6
        ? 15
        : maxDrawdownPct <= 12
          ? 8
          : 2;
  const pfPts =
    closedCount < 5
      ? 0
      : profitFactor >= 1.25
        ? 10
        : profitFactor >= 1.0
          ? 5
          : 1;
  const discPts =
    totalTrades === 0
      ? 0
      : revengeTradesCount === 0 && disciplineScore >= 85
        ? 10
        : revengeTradesCount === 0 && disciplineScore >= 70
          ? 6
          : 2;
  const normalizedChecklist =
    typeof readinessChecklistPct === 'number' && Number.isFinite(readinessChecklistPct)
      ? Math.max(0, Math.min(100, Math.round(readinessChecklistPct)))
      : null;
  const checklistPts =
    normalizedChecklist !== null ? Math.round((normalizedChecklist / 100) * 15) : 0;

  const goLiveCriteria: GoLiveCriterion[] = [
    {
      id: 'sample_size',
      label: 'Statistical Sample',
      target: '≥ 25 closed trades',
      current: `${closedCount}/25 closed`,
      passed: closedCount >= 25,
      points: samplePts,
      maxPoints: 20,
    },
    {
      id: 'stop_loss',
      label: 'Stop-Loss Usage',
      target: '≥ 90% orders with SL',
      current: `${slCoveragePct}% protected`,
      passed: totalTrades > 0 && slCoveragePct >= 90,
      points: slPts,
      maxPoints: 15,
    },
    {
      id: 'risk_per_trade',
      label: 'Avg Risk Per Trade',
      target: '≤ 2.0% capital',
      current: avgRiskPerTradePct > 0 ? `${avgRiskPerTradePct}%/trade` : 'No SL baseline',
      passed: avgRiskPerTradePct > 0 && avgRiskPerTradePct <= 2,
      points: riskPts,
      maxPoints: 15,
    },
    {
      id: 'max_drawdown',
      label: 'Drawdown Ceiling',
      target: '< 6.0% max DD',
      current: `${maxDrawdownPct}% max DD`,
      passed: closedCount > 0 && maxDrawdownPct < 6,
      points: ddPts,
      maxPoints: 15,
    },
    {
      id: 'profit_factor',
      label: 'Profit Factor',
      target: 'PF ≥ 1.25 (5+ closed)',
      current: closedCount > 0 ? `PF ${profitFactor}` : 'No closed trades',
      passed: closedCount >= 5 && profitFactor >= 1.25,
      points: pfPts,
      maxPoints: 10,
    },
    {
      id: 'discipline_score',
      label: 'Discipline & Revenge Control',
      target: 'Score ≥ 85 · 0 revenge',
      current: totalTrades > 0 ? `${disciplineScore}/100 · ${revengeTradesCount} revenge` : '0 trades logged',
      passed: totalTrades > 0 && disciplineScore >= 85 && revengeTradesCount === 0,
      points: discPts,
      maxPoints: 10,
    },
    {
      id: 'readiness_checklist',
      label: 'Pre-Live Readiness Checklist',
      target: '100% Academy verified',
      current: normalizedChecklist !== null ? `${normalizedChecklist}% checked` : 'Complete on /learn',
      passed: normalizedChecklist !== null && normalizedChecklist >= 100,
      points: checklistPts,
      maxPoints: 15,
    },
  ];

  const goLiveScore = goLiveCriteria.reduce((s, c) => s + c.points, 0);
  const goLiveVerdict: GoLiveReadiness['verdict'] =
    goLiveScore >= 80 && closedCount >= 25
      ? 'READY_TO_GO_LIVE'
      : goLiveScore >= 55
        ? 'BUILDING_EDGE'
        : 'NOT_READY';
  const goLiveSummary =
    goLiveVerdict === 'READY_TO_GO_LIVE'
      ? 'All survival, discipline, expectancy & Academy gates are green (25+ trades). Start real trading cautiously at 1-lot sizing.'
      : goLiveVerdict === 'BUILDING_EDGE'
        ? 'Promising edge forming — complete 25+ closed trades, keep risk ≤ 2%/trade, and finish the Pre-Live Checklist.'
        : 'Stay in ₹10L virtual simulation until sample size (≥ 25 trades), Stop-Loss discipline, risk sizing, and readiness gates turn green.';

  return {
    totalTrades,
    closedTrades: closedCount,
    winRate,
    totalPnl,
    profitFactor,
    avgRiskPerTradePct,
    disciplineScore,
    maxDrawdownInr: Math.round(maxDd),
    maxDrawdownPct,
    avgHoldMinutes,
    revengeTradesCount,
    noSlCount,
    consistencyStreakDays,
    goLiveReadiness: {
      score: goLiveScore,
      verdict: goLiveVerdict,
      summary: goLiveSummary,
      criteria: goLiveCriteria,
    },
    weekdayStats,
    timeWindowStats,
    setupStats,
    candleStats,
    emotionStats,
    personalizedInsights,
    mistakesSummary: Array.from(mistakeCountMap.entries()).map(([code, v]) => ({
      code,
      title: v.title,
      count: v.count,
    })),
  };
}

/** Deterministic daily morning challenge seeded by IST date, scored against today's live trades. */
export function getTodaysChallenge(
  trades: PaperTradeLike[],
  virtualCapital = DEFAULT_VIRTUAL_CAPITAL
): DailyChallengeSpec {
  const todayIst = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
  const daySeed = todayIst.split('-').reduce((acc, part) => acc + Number(part || 0), 0);

  const todaysTrades = trades.filter((t) => {
    const meta = decodeTradeNotes(t.notes);
    return getIstParts(t.created_at, meta.simulatedTimeIst).dateKey === todayIst;
  });

  const challengeIndex = daySeed % 4;

  if (challengeIndex === 0) {
    const allHaveSl = todaysTrades.every((t) => Boolean(t.stop_loss));
    const maxRiskOk = todaysTrades.every((t) => {
      if (!t.stop_loss) return false;
      const risk = Math.abs(Number(t.entry_price) - Number(t.stop_loss)) * Number(t.quantity);
      return risk <= virtualCapital * 0.01;
    });
    const status =
      todaysTrades.length === 0
        ? 'pending'
        : allHaveSl && maxRiskOk
          ? 'completed'
          : 'failed';
    return {
      id: `risk-1pct-${todayIst}`,
      title: 'Risk Only 1% Today',
      ruleSummary: 'Every trade placed today must include a Stop-Loss risking ≤ ₹10,000 (1% of ₹10L).',
      targetDescription: '0 naked orders · ≤ 1% SL risk',
      xpReward: 150,
      status,
      progressText:
        todaysTrades.length === 0
          ? '0 trades placed today — start with ≤ 1% SL risk.'
          : status === 'completed'
            ? `Clean! ${todaysTrades.length} trade(s) today respected ≤ 1% risk.`
            : 'Broken: at least one trade lacked a Stop-Loss or risked > 1%.',
    };
  }

  if (challengeIndex === 1) {
    const status =
      todaysTrades.length === 0
        ? 'pending'
        : todaysTrades.length === 1 && Boolean(todaysTrades[0].stop_loss)
          ? 'completed'
          : todaysTrades.length > 1
            ? 'failed'
            : 'in_progress';
    return {
      id: `one-bullet-${todayIst}`,
      title: 'Take Only One Trade Today',
      ruleSummary: 'Trade like a sniper: take 1 A+ setup with a defined Stop Loss and walk away.',
      targetDescription: '1 quality trade max + SL attached',
      xpReward: 200,
      status,
      progressText:
        todaysTrades.length === 0
          ? 'Awaiting your single high-conviction A+ trade today.'
          : todaysTrades.length === 1
            ? '1 trade executed today — protect your rule by avoiding overtrading!'
            : `Rule broken: ${todaysTrades.length} trades taken today (limit was 1).`,
    };
  }

  if (challengeIndex === 2) {
    const taggedBreakout = todaysTrades.some(
      (t) => decodeTradeNotes(t.notes).setup === 'ORB Breakout' && Boolean(t.stop_loss)
    );
    const hasEarlyChop = todaysTrades.some((t) => {
      const m = decodeTradeNotes(t.notes);
      const mins = getIstParts(t.created_at, m.simulatedTimeIst).minutesFromMidnight;
      return mins >= 555 && mins <= 570;
    });
    return {
      id: `breakout-discipline-${todayIst}`,
      title: 'Find a Clean Breakout After 9:30 AM',
      ruleSummary: 'Log an ORB Breakout trade with Stop-Loss outside the 9:15–9:30 AM opening chop.',
      targetDescription: 'ORB Breakout + SL + Skip 9:15–9:30',
      xpReward: 175,
      status: hasEarlyChop ? 'failed' : taggedBreakout ? 'completed' : 'pending',
      progressText: hasEarlyChop
        ? 'Entered inside 9:15–9:30 opening noise.'
        : taggedBreakout
          ? 'Completed! Executed a clean post-9:30 ORB Breakout.'
          : 'Tag setup as "ORB Breakout" with SL in the order ticket.',
    };
  }

  const emotionLogged = todaysTrades.filter((t) => Boolean(decodeTradeNotes(t.notes).emotion));
  const noRevenge = todaysTrades.every(
    (t) => !auditTradeMistakes(t, trades, virtualCapital).some((m) => m.code === 'REVENGE_TRADE')
  );
  return {
    id: `calm-journal-${todayIst}`,
    title: 'Zero Revenge + Emotion Check-In',
    ruleSummary: 'Log your emotion on today’s trade(s) and keep zero revenge trades.',
    targetDescription: 'Emotion tagged + 0 revenge entries',
    xpReward: 150,
    status: !noRevenge
      ? 'failed'
      : todaysTrades.length > 0 && emotionLogged.length === todaysTrades.length
        ? 'completed'
        : todaysTrades.length > 0
          ? 'in_progress'
          : 'pending',
    progressText:
      todaysTrades.length === 0
        ? 'Place a trade and tag your post-trade emotion to complete.'
        : !noRevenge
          ? 'Revenge re-entry detected within 15 minutes of a loss.'
          : `${emotionLogged.length}/${todaysTrades.length} trade(s) emotion-logged today.`,
  };
}
