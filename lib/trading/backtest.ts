import {
  DEFAULT_VIRTUAL_CAPITAL,
  calculateRoundTripCharges,
  inferExchangeFromSymbol,
  simulateOrderExecution,
  type InstrumentType,
} from './instruments';
import { computeIndicators, type CandleBar } from './replay-sessions';

export type BacktestStrategyId = 'EMA20_CROSS' | 'RSI_MEAN_REV' | 'ORB_BREAKOUT';

export const BACKTEST_STRATEGIES: { id: BacktestStrategyId; name: string; rule: string }[] = [
  {
    id: 'EMA20_CROSS',
    name: 'EMA(20) Trend Pullback',
    rule: 'Long when close reclaims EMA(20) above prior bar; exit on close below EMA(20) or end of window.',
  },
  {
    id: 'RSI_MEAN_REV',
    name: 'RSI(14) Oversold Snapback',
    rule: 'Long when RSI(14) ≤ 38 and closes green; exit once RSI(14) ≥ 60 or -0.8% stop hits.',
  },
  {
    id: 'ORB_BREAKOUT',
    name: 'Opening Range Breakout',
    rule: 'Long when close breaks above high of first 3 bars with volume > 1.05x avg; exit on +1.2% target or -0.6% stop.',
  },
];

export interface BacktestTradeRecord {
  entryTime: string;
  exitTime: string;
  entryPrice: number;
  exitPrice: number;
  netPnl: number;
  costs: number;
}

export interface BacktestResult {
  strategyId: BacktestStrategyId;
  strategyName: string;
  trades: BacktestTradeRecord[];
  totalTrades: number;
  wins: number;
  winRate: number;
  grossPnl: number;
  totalCosts: number;
  netPnl: number;
  profitFactor: number;
  maxDrawdownPct: number;
}

/** Deterministic rule-based strategy backtest including realistic slippage + Indian statutory costs. */
export function runCandleBacktest(params: {
  candles: CandleBar[];
  strategyId: BacktestStrategyId;
  symbol: string;
  instrumentType: InstrumentType;
  lotSize: number;
  lots?: number;
}): BacktestResult {
  const { candles, strategyId, symbol, instrumentType, lotSize, lots = 1 } = params;
  const spec = BACKTEST_STRATEGIES.find((s) => s.id === strategyId) || BACKTEST_STRATEGIES[0];
  const qty = Math.max(1, lots) * Math.max(1, lotSize);
  const indicators = computeIndicators(candles);

  const avgVol =
    candles.reduce((s, c) => s + Number(c.volume || 0), 0) / Math.max(1, candles.length);
  const orbHigh =
    candles.length >= 3
      ? Math.max(candles[0].high, candles[1].high, candles[2].high)
      : candles[0]?.high || 0;

  const trades: BacktestTradeRecord[] = [];
  let inPos = false;
  let entryIdx = 0;
  let entryFill = 0;
  let entrySlip = 0;

  for (let i = 3; i < candles.length; i++) {
    const bar = candles[i];
    const prev = candles[i - 1];
    const ema = indicators.ema20[i] ?? bar.close;
    const prevEma = indicators.ema20[i - 1] ?? prev.close;
    const rsi = indicators.rsi14[i] ?? 50;

    if (!inPos) {
      let enter = false;
      if (strategyId === 'EMA20_CROSS') {
        enter = prev.close <= prevEma && bar.close > ema;
      } else if (strategyId === 'RSI_MEAN_REV') {
        enter = rsi <= 38 && bar.close > bar.open;
      } else if (strategyId === 'ORB_BREAKOUT') {
        enter = bar.close > orbHigh && bar.volume >= avgVol * 1.05;
      }

      if (enter) {
        const simIn = simulateOrderExecution({
          signalPrice: bar.close,
          side: 'BUY',
          instrumentType,
          symbol,
          requestedUnits: qty,
          lotSize,
          realisticMode: true,
        });
        inPos = true;
        entryIdx = i;
        entryFill = simIn.fillPrice;
        entrySlip = simIn.slippageCostInr;
      }
      continue;
    }

    let exit = false;
    if (i === candles.length - 1) {
      exit = true;
    } else if (strategyId === 'EMA20_CROSS') {
      exit = bar.close < ema || bar.close <= entryFill * 0.992;
    } else if (strategyId === 'RSI_MEAN_REV') {
      exit = rsi >= 60 || bar.close <= entryFill * 0.992;
    } else if (strategyId === 'ORB_BREAKOUT') {
      exit = bar.close >= entryFill * 1.012 || bar.close <= entryFill * 0.994;
    }

    if (exit) {
      const simOut = simulateOrderExecution({
        signalPrice: bar.close,
        side: 'SELL',
        instrumentType,
        symbol,
        requestedUnits: qty,
        lotSize,
        realisticMode: true,
      });
      const exitFill = simOut.fillPrice;
      const charges = calculateRoundTripCharges({
        notionalEntry: entryFill * qty,
        notionalExit: exitFill * qty,
        exchange: inferExchangeFromSymbol(symbol),
        instrumentType,
      });
      const gross = (exitFill - entryFill) * qty;
      const net = Number((gross - charges.total).toFixed(2));
      const totalCosts = Number((charges.total + entrySlip + simOut.slippageCostInr).toFixed(2));

      trades.push({
        entryTime: candles[entryIdx].time,
        exitTime: bar.time,
        entryPrice: entryFill,
        exitPrice: exitFill,
        netPnl: net,
        costs: totalCosts,
      });
      inPos = false;
    }
  }

  let equity = DEFAULT_VIRTUAL_CAPITAL;
  let peak = equity;
  let maxDd = 0;
  let grossProfit = 0;
  let grossLoss = 0;
  let totalCosts = 0;
  let netPnl = 0;
  let wins = 0;

  for (const t of trades) {
    if (t.netPnl > 0) {
      wins++;
      grossProfit += t.netPnl;
    } else if (t.netPnl < 0) {
      grossLoss += Math.abs(t.netPnl);
    }
    totalCosts += t.costs;
    netPnl += t.netPnl;
    equity += t.netPnl;
    if (equity > peak) peak = equity;
    const dd = peak - equity;
    if (dd > maxDd) maxDd = dd;
  }

  const totalTrades = trades.length;
  const winRate = totalTrades > 0 ? Math.round((wins / totalTrades) * 100) : 0;
  const profitFactor =
    totalTrades === 0
      ? 0
      : grossLoss > 0
        ? Number((grossProfit / grossLoss).toFixed(2))
        : grossProfit > 0
          ? 3.0
          : 0;
  const maxDrawdownPct = Number(((maxDd / Math.max(1, peak)) * 100).toFixed(2));

  return {
    strategyId,
    strategyName: spec.name,
    trades,
    totalTrades,
    wins,
    winRate,
    grossPnl: Math.round(netPnl + totalCosts),
    totalCosts: Math.round(totalCosts),
    netPnl: Math.round(netPnl),
    profitFactor,
    maxDrawdownPct,
  };
}
