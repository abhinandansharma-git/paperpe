export interface CandleBar {
  time: string;
  ts?: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface ReplaySession {
  id: string;
  title: string;
  symbol: string;
  instrumentType: 'FUTURES' | 'EQUITY';
  lotSize: number;
  dateLabel: string;
  theme: string;
  hint: string;
  revealStartIndex: number;
  candles: CandleBar[];
}

export interface CandleExplanation {
  index: number;
  time: string;
  patternName: string;
  bias: 'Bullish' | 'Bearish' | 'Neutral';
  rsi14: number;
  vwap: number;
  volumeRatio: number;
  whySideWon: string;
  liquidityNote: string;
  rsiNote: string;
  coachAction: string;
}

/** Deterministic pseudo-random helper so each historical session renders identically every visit. */
function buildSessionCandles(params: {
  startPrice: number;
  tickSize: number;
  phases: { bars: number; driftPct: number; volPct: number; spikeIndex?: number; wickSide?: 'lower' | 'upper' }[];
  startHour?: number;
  startMinute?: number;
}): CandleBar[] {
  const { startPrice, tickSize, phases, startHour = 9, startMinute = 15 } = params;
  const roundTick = (n: number) =>
    tickSize >= 1 ? Math.round(n) : Number((Math.round(n / tickSize) * tickSize).toFixed(2));

  const bars: CandleBar[] = [];
  let price = startPrice;
  let barIdx = 0;
  let seed = Math.round(startPrice * 13);

  const nextRand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  for (const phase of phases) {
    for (let i = 0; i < phase.bars; i++) {
      const totalMins = startHour * 60 + startMinute + barIdx * 5;
      const hh = String(Math.floor(totalMins / 60) % 24).padStart(2, '0');
      const mm = String(totalMins % 60).padStart(2, '0');

      const noise = (nextRand() - 0.48) * phase.volPct;
      const movePct = phase.driftPct + noise;
      const open = roundTick(price);
      const close = roundTick(Math.max(tickSize * 10, open * (1 + movePct)));

      const bodyHigh = Math.max(open, close);
      const bodyLow = Math.min(open, close);
      const baseRange = Math.max(tickSize * 2, open * phase.volPct * (0.45 + nextRand() * 0.6));

      let high = roundTick(bodyHigh + baseRange * (0.35 + nextRand() * 0.5));
      let low = roundTick(bodyLow - baseRange * (0.35 + nextRand() * 0.5));
      let volume = Math.round(120_000 * (0.7 + nextRand() * 0.8));

      if (phase.spikeIndex !== undefined && i === phase.spikeIndex) {
        volume = Math.round(volume * 2.4);
        if (phase.wickSide === 'lower') {
          low = roundTick(bodyLow - baseRange * 2.3);
        } else if (phase.wickSide === 'upper') {
          high = roundTick(bodyHigh + baseRange * 2.3);
        }
      }

      bars.push({ time: `${hh}:${mm}`, open, high, low, close, volume });
      price = close;
      barIdx++;
    }
  }
  return bars;
}

export const REPLAY_SESSIONS: ReplaySession[] = [
  {
    id: 'nifty-18-jun-2026',
    title: 'NIFTY · 18 Jun 2026 — Liquidity Sweep & VWAP Reversal',
    symbol: 'NIFTY FUT',
    instrumentType: 'FUTURES',
    lotSize: 65,
    dateLabel: '18 Jun 2026 (5m Replay)',
    theme: 'Stop-hunt below morning low followed by RSI bullish divergence & VWAP reclaim',
    hint: 'Watch 09:15–09:30 chop, look for lower-wick absorption near 10:10, then ride VWAP reclaim.',
    revealStartIndex: 18,
    candles: buildSessionCandles({
      startPrice: 25620,
      tickSize: 0.05,
      phases: [
        // 09:15 - 09:40 chop
        { bars: 5, driftPct: -0.0005, volPct: 0.0022 },
        // Shakeout down into liquidity sweep at bar 4 of phase (around 10:05)
        { bars: 6, driftPct: -0.0014, volPct: 0.0018, spikeIndex: 5, wickSide: 'lower' },
        // Reversal & VWAP reclaim rally
        { bars: 14, driftPct: 0.0016, volPct: 0.0016, spikeIndex: 3 },
        // Midday pullback hold above VWAP
        { bars: 8, driftPct: -0.0003, volPct: 0.0011 },
        // Afternoon continuation
        { bars: 12, driftPct: 0.0011, volPct: 0.0015 },
      ],
    }),
  },
  {
    id: 'banknifty-expiry-squeeze',
    title: 'BANKNIFTY · Expiry Session — Bear Trap Short Squeeze',
    symbol: 'BANKNIFTY FUT',
    instrumentType: 'FUTURES',
    lotSize: 30,
    dateLabel: 'Weekly Expiry (5m Replay)',
    theme: 'Fake breakdown sweeps equal lows before explosive 600-pt short covering',
    hint: 'Shorts get trapped when price re-enters range on 2x volume after a sweep wick.',
    revealStartIndex: 16,
    candles: buildSessionCandles({
      startPrice: 63850,
      tickSize: 0.05,
      phases: [
        { bars: 6, driftPct: 0.0004, volPct: 0.0021 },
        { bars: 7, driftPct: -0.0015, volPct: 0.0020, spikeIndex: 6, wickSide: 'lower' },
        { bars: 15, driftPct: 0.0021, volPct: 0.0022, spikeIndex: 2 },
        { bars: 10, driftPct: 0.0006, volPct: 0.0014 },
      ],
    }),
  },
  {
    id: 'nifty-opening-chop-trap',
    title: 'NIFTY · FOMO Trap — Buying Extended Breakout vs Pullback',
    symbol: 'NIFTY FUT',
    instrumentType: 'FUTURES',
    lotSize: 65,
    dateLabel: 'Session Drill (5m Replay)',
    theme: 'RSI > 72 extended spike rejects at upper liquidity pool before drifting lower',
    hint: 'Avoid FOMO buying vertical bars far above VWAP with shooting-star upper wicks.',
    revealStartIndex: 15,
    candles: buildSessionCandles({
      startPrice: 25910,
      tickSize: 0.05,
      phases: [
        { bars: 10, driftPct: 0.0018, volPct: 0.0019, spikeIndex: 9, wickSide: 'upper' },
        { bars: 12, driftPct: -0.0015, volPct: 0.0017, spikeIndex: 2 },
        { bars: 14, driftPct: -0.0005, volPct: 0.0013 },
      ],
    }),
  },
  {
    id: 'goldm-evening-cpi-spike',
    title: 'GOLDM MCX · Evening US Macro Spike & Mean Reversion',
    symbol: 'GOLDM MCX FUT',
    instrumentType: 'FUTURES',
    lotSize: 10,
    dateLabel: '19:00 IST Session (5m Replay)',
    theme: 'Macro spike sweeps overhead highs before snapping back to VWAP',
    hint: 'Practice evening MCX discipline when spreads widen around 19:00–19:30 IST.',
    revealStartIndex: 14,
    candles: buildSessionCandles({
      startPrice: 108850,
      tickSize: 1,
      startHour: 18,
      startMinute: 30,
      phases: [
        { bars: 6, driftPct: 0.0002, volPct: 0.0010 },
        { bars: 5, driftPct: 0.0017, volPct: 0.0018, spikeIndex: 4, wickSide: 'upper' },
        { bars: 14, driftPct: -0.0011, volPct: 0.0014 },
        { bars: 10, driftPct: 0.0003, volPct: 0.0009 },
      ],
    }),
  },
];

/** Compute Session VWAP, EMA(20), and RSI(14) arrays aligned with `candles`. */
export function computeIndicators(candles: CandleBar[]): {
  vwap: number[];
  ema20: number[];
  rsi14: number[];
} {
  const vwap: number[] = [];
  const ema20: number[] = [];
  const rsi14: number[] = [];

  let cumPV = 0;
  let cumVol = 0;
  let emaVal = candles[0]?.close || 0;
  const k = 2 / (20 + 1);

  let avgGain = 0;
  let avgLoss = 0;

  for (let i = 0; i < candles.length; i++) {
    const c = candles[i];
    const typical = (c.high + c.low + c.close) / 3;
    cumPV += typical * Math.max(1, c.volume);
    cumVol += Math.max(1, c.volume);
    vwap.push(Number((cumPV / cumVol).toFixed(2)));

    emaVal = i === 0 ? c.close : c.close * k + emaVal * (1 - k);
    ema20.push(Number(emaVal.toFixed(2)));

    if (i === 0) {
      rsi14.push(50);
      continue;
    }

    const change = c.close - candles[i - 1].close;
    const gain = Math.max(0, change);
    const loss = Math.max(0, -change);

    if (i <= 14) {
      avgGain = (avgGain * (i - 1) + gain) / i;
      avgLoss = (avgLoss * (i - 1) + loss) / i;
    } else {
      avgGain = (avgGain * 13 + gain) / 14;
      avgLoss = (avgLoss * 13 + loss) / 14;
    }

    const rs = avgLoss === 0 ? 100 : avgGain / avgLoss;
    const rsi = avgLoss === 0 ? 100 : 100 - 100 / (1 + rs);
    rsi14.push(Number(rsi.toFixed(1)));
  }

  return { vwap, ema20, rsi14 };
}

/** Generate "Learn While Trading" educational X-Ray explanation for any clicked candle. */
export function explainCandle(candles: CandleBar[], index: number): CandleExplanation | null {
  if (!candles.length || index < 0 || index >= candles.length) return null;

  const { vwap, rsi14 } = computeIndicators(candles);
  const c = candles[index];
  const rsi = rsi14[index] ?? 50;
  const vwapVal = vwap[index] ?? c.close;

  const lookbackStart = Math.max(0, index - 10);
  const priorSlice = candles.slice(lookbackStart, index);
  const avgVol =
    priorSlice.length > 0
      ? priorSlice.reduce((s, b) => s + b.volume, 0) / priorSlice.length
      : c.volume;
  const volumeRatio = Number((c.volume / Math.max(1, avgVol)).toFixed(2));

  const totalRange = Math.max(0.01, c.high - c.low);
  const body = Math.abs(c.close - c.open);
  const upperWick = c.high - Math.max(c.open, c.close);
  const lowerWick = Math.min(c.open, c.close) - c.low;
  const isGreen = c.close >= c.open;

  const priorLow = priorSlice.length > 0 ? Math.min(...priorSlice.map((b) => b.low)) : c.low;
  const priorHigh = priorSlice.length > 0 ? Math.max(...priorSlice.map((b) => b.high)) : c.high;
  const sweptLow = c.low < priorLow && c.close > priorLow;
  const sweptHigh = c.high > priorHigh && c.close < priorHigh;

  let patternName = isGreen ? 'Bullish Momentum Bar' : 'Bearish Supply Bar';
  let bias: 'Bullish' | 'Bearish' | 'Neutral' = isGreen ? 'Bullish' : 'Bearish';
  let whySideWon = isGreen
    ? 'Buyers absorbed offers throughout the 5m bar and closed near the upper half.'
    : 'Sellers controlled supply into every bounce and pushed the close lower.';

  if (lowerWick > body * 1.8 && lowerWick / totalRange > 0.45) {
    patternName = sweptLow ? 'Liquidity Sweep Hammer (Demand Rejection)' : 'Bullish Pin Bar / Hammer';
    bias = 'Bullish';
    whySideWon = `Sellers drove price down to ${c.low.toLocaleString('en-IN')}, triggering aggressive limit buy absorption; buyers snapped price back to close at ${c.close.toLocaleString('en-IN')}.`;
  } else if (upperWick > body * 1.8 && upperWick / totalRange > 0.45) {
    patternName = sweptHigh ? 'Upper Liquidity Sweep (Supply Rejection)' : 'Shooting Star Rejection';
    bias = 'Bearish';
    whySideWon = `Breakout buyers chased up to ${c.high.toLocaleString('en-IN')}, where institutional supply absorbed bids and trapped late longs below ${c.close.toLocaleString('en-IN')}.`;
  } else if (body / totalRange < 0.22) {
    patternName = 'Indecision Doji (Balance)';
    bias = 'Neutral';
    whySideWon = 'Neither buyers nor sellers gained control — wait for the next bar to break above High or below Low.';
  } else if (volumeRatio >= 1.6 && body / totalRange > 0.55) {
    patternName = isGreen ? 'High-Volume Expansion Breakout' : 'High-Volume Supply Breakdown';
  }

  let liquidityNote = `Nearest intraday VWAP equilibrium sits at ₹${vwapVal.toLocaleString('en-IN')}.`;
  if (sweptLow) {
    liquidityNote = `Stop-loss orders resting below the prior 10-bar low (₹${priorLow.toLocaleString('en-IN')}) were swept and reversed — classic retail stop-hunt before demand kicked in.`;
  } else if (sweptHigh) {
    liquidityNote = `Buy-side liquidity above ₹${priorHigh.toLocaleString('en-IN')} was tapped and rejected — trapped breakout traders often fuel the drop back to VWAP (₹${vwapVal.toLocaleString('en-IN')}).`;
  } else if (Math.abs(c.close - vwapVal) / vwapVal < 0.0015) {
    liquidityNote = `Price is rotating right at Session VWAP (₹${vwapVal.toLocaleString('en-IN')}), the fair-value institutional battleground.`;
  }

  // RSI(14) divergence / stretch check
  let rsiNote = `RSI(14) is ${rsi} — neutral momentum zone.`;
  const prev5 = candles[Math.max(0, index - 5)];
  const prev5Rsi = rsi14[Math.max(0, index - 5)] ?? rsi;
  if (c.low <= priorLow && rsi > prev5Rsi + 2 && rsi < 48) {
    rsiNote = `Bullish RSI divergence: price made a lower low than ${prev5.time}, while RSI rose from ${prev5Rsi} to ${rsi} — downside momentum is exhausting.`;
  } else if (c.high >= priorHigh && rsi < prev5Rsi - 2 && rsi > 55) {
    rsiNote = `Bearish RSI divergence: price pushed higher than ${prev5.time}, while RSI slipped from ${prev5Rsi} to ${rsi} — buyers are losing steam.`;
  } else if (rsi >= 68) {
    rsiNote = `RSI(14) is stretched at ${rsi} — avoid chasing fresh longs without a pullback toward VWAP (₹${vwapVal.toLocaleString('en-IN')}).`;
  } else if (rsi <= 32) {
    rsiNote = `RSI(14) is oversold at ${rsi} — shorting down here carries sharp snapback risk.`;
  }

  const coachAction =
    bias === 'Bullish'
      ? `If trading LONG: enter above ₹${c.high.toLocaleString('en-IN')} or on a pullback toward VWAP, keeping Stop-Loss just under ₹${c.low.toLocaleString('en-IN')}.`
      : bias === 'Bearish'
        ? `If trading SHORT: enter below ₹${c.low.toLocaleString('en-IN')} breakdown, keeping Stop-Loss tight above ₹${c.high.toLocaleString('en-IN')}.`
        : `Patience rule: do not force an entry inside an Indecision Doji (${volumeRatio}x avg vol). Wait for directional break.`;

  return {
    index,
    time: c.time,
    patternName,
    bias,
    rsi14: rsi,
    vwap: vwapVal,
    volumeRatio,
    whySideWon,
    liquidityNote,
    rsiNote,
    coachAction,
  };
}
