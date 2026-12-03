'use client';

import { useState, useEffect } from 'react';
import { ChevronDown, ArrowUpRight, ArrowDownRight, BarChart2, TrendingUp, Check } from 'lucide-react';

const SYMBOLS = [
  { name: 'NIFTY 50', base: 24350, chg: 0.84 },
  { name: 'BANKNIFTY', base: 52180, chg: -0.42 },
  { name: 'FINNIFTY', base: 23640, chg: 0.61 },
  { name: 'GOLDM', base: 78450, chg: 1.2 },
  { name: 'CRUDEOILM', base: 6890, chg: 3.5 },
];

const generateCandleData = (count: number, basePrice: number) => {
  const data = [];
  let price = basePrice;
  for (let i = 0; i < count; i++) {
    const volatility = Math.random() * 0.015;
    const direction = Math.random() > 0.47 ? 1 : -1;
    const open = price;
    const close = price * (1 + direction * volatility);
    const high = Math.max(open, close) * (1 + Math.random() * 0.004);
    const low = Math.min(open, close) * (1 - Math.random() * 0.004);
    data.push({ open, high, low, close, volume: Math.random() * 1000000 + 500000 });
    price = close;
  }
  return data;
};

export default function ChartsPage() {
  const [symbolIdx, setSymbolIdx] = useState(0);
  const [timeframe, setTimeframe] = useState('15m');
  const [candleData, setCandleData] = useState(() => generateCandleData(50, SYMBOLS[0].base));
  const [currentPrice, setCurrentPrice] = useState(SYMBOLS[0].base);
  const [orderSide, setOrderSide] = useState<'BUY' | 'SELL'>('BUY');
  const [qty, setQty] = useState('75');
  const [orderPlaced, setOrderPlaced] = useState(false);

  const activeSym = SYMBOLS[symbolIdx];

  const handleSelectSymbol = (idx: number) => {
    setSymbolIdx(idx);
    const next = generateCandleData(50, SYMBOLS[idx].base);
    setCandleData(next);
    setCurrentPrice(next[next.length - 1].close);
  };

  useEffect(() => {
    const interval = setInterval(() => {
      setCandleData((prev) => {
        const last = prev[prev.length - 1];
        const newCandle = {
          open: last.close,
          close: last.close * (1 + (Math.random() - 0.48) * 0.003),
          high: 0,
          low: 0,
          volume: Math.random() * 1000000 + 500000,
        };
        newCandle.high = Math.max(newCandle.open, newCandle.close) * (1 + Math.random() * 0.002);
        newCandle.low = Math.min(newCandle.open, newCandle.close) * (1 - Math.random() * 0.002);
        setCurrentPrice(newCandle.close);
        return [...prev.slice(1), newCandle];
      });
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const minPrice = Math.min(...candleData.map((c) => c.low));
  const maxPrice = Math.max(...candleData.map((c) => c.high));
  const priceRange = maxPrice - minPrice || 1;
  const maxVolume = Math.max(...candleData.map((c) => c.volume));
  const candleWidth = 100 / candleData.length;

  return (
    <div className="flex min-h-[calc(100vh-4.5rem)] flex-col bg-theme-soft text-theme-ink">
      <div className="flex flex-wrap items-center gap-4 border-b border-theme-border bg-theme-bg px-5 py-3">
        <div className="relative flex items-center gap-2">
          <select
            value={symbolIdx}
            onChange={(e) => handleSelectSymbol(Number(e.target.value))}
            className="appearance-none rounded-full border border-theme-border bg-theme-soft py-1.5 pl-4 pr-8 text-sm font-semibold text-theme-ink focus:border-theme-ink focus:outline-none"
          >
            {SYMBOLS.map((s, i) => (
              <option key={s.name} value={i}>
                {s.name}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none -ml-7 h-4 w-4 text-theme-muted" />
        </div>

        <div className="flex items-center gap-3">
          <span className="rh-mono text-xl font-semibold">
            ₹{currentPrice.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
          <span
            className={`rh-mono flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
              activeSym.chg >= 0
                ? 'bg-[#00C805]/15 text-[#009E04] dark:text-[#00C805]'
                : 'bg-[#FF5000]/15 text-[#e04400] dark:text-[#FF5000]'
            }`}
          >
            {activeSym.chg >= 0 ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
            {activeSym.chg >= 0 ? '+' : ''}
            {activeSym.chg.toFixed(2)}%
          </span>
        </div>

        <div className="flex items-center gap-1 md:ml-4">
          {['1m', '5m', '15m', '1H', '4H', '1D', '1W'].map((tf) => (
            <button
              key={tf}
              onClick={() => setTimeframe(tf)}
              className={`rh-mono rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                timeframe === tf
                  ? 'bg-[#0d0f0d] text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black'
                  : 'text-theme-muted hover:bg-theme-soft hover:text-theme-ink'
              }`}
            >
              {tf}
            </button>
          ))}
        </div>

        <div className="ml-auto hidden items-center gap-2 sm:flex">
          <span className="flex items-center gap-1.5 rounded-full border border-theme-border bg-theme-soft px-3 py-1.5 text-xs text-theme-muted">
            <TrendingUp className="h-3.5 w-3.5 text-[#009E04] dark:text-[#CCFF00]" /> Simulated Live Feed
          </span>
          <span className="flex items-center gap-1.5 rounded-full border border-theme-border bg-theme-soft px-3 py-1.5 text-xs text-theme-muted">
            <BarChart2 className="h-3.5 w-3.5 text-[#009E04] dark:text-[#00C805]" /> {timeframe}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col lg:flex-row">
        <div className="flex-1 p-4 md:p-6">
          <div className="flex h-[520px] flex-col overflow-hidden rounded-3xl border border-theme-border bg-theme-card lg:h-full">
            <div className="relative flex-1 p-4">
              <svg viewBox="0 0 100 80" className="h-full w-full" preserveAspectRatio="none">
                {[0, 20, 40, 60, 80].map((y) => (
                  <line key={y} x1="0" y1={y} x2="100" y2={y} stroke="rgba(128,128,128,0.16)" strokeWidth="0.2" />
                ))}
                {candleData.map((candle, i) => {
                  const x = i * candleWidth + candleWidth / 2;
                  const isGreen = candle.close >= candle.open;
                  const bodyTop = 80 - ((Math.max(candle.open, candle.close) - minPrice) / priceRange) * 80;
                  const bodyBottom = 80 - ((Math.min(candle.open, candle.close) - minPrice) / priceRange) * 80;
                  const wickTop = 80 - ((candle.high - minPrice) / priceRange) * 80;
                  const wickBottom = 80 - ((candle.low - minPrice) / priceRange) * 80;

                  return (
                    <g key={i}>
                      <line
                        x1={x}
                        y1={wickTop}
                        x2={x}
                        y2={wickBottom}
                        stroke={isGreen ? '#00C805' : '#FF5000'}
                        strokeWidth="0.16"
                      />
                      <rect
                        x={x - candleWidth * 0.34}
                        y={bodyTop}
                        width={candleWidth * 0.68}
                        height={Math.max(bodyBottom - bodyTop, 0.35)}
                        fill={isGreen ? '#00C805' : '#FF5000'}
                        rx="0.12"
                      />
                    </g>
                  );
                })}
              </svg>

              <div className="rh-mono pointer-events-none absolute bottom-0 right-3 top-0 flex flex-col justify-between py-4 text-[11px] text-theme-muted">
                <span>₹{maxPrice.toFixed(0)}</span>
                <span>₹{((maxPrice + minPrice) / 2).toFixed(0)}</span>
                <span>₹{minPrice.toFixed(0)}</span>
              </div>
            </div>

            <div className="h-24 border-t border-theme-border p-4 pt-2">
              <svg viewBox="0 0 100 20" className="h-full w-full" preserveAspectRatio="none">
                {candleData.map((candle, i) => {
                  const x = i * candleWidth;
                  const height = (candle.volume / maxVolume) * 20;
                  const isGreen = candle.close >= candle.open;
                  return (
                    <rect
                      key={i}
                      x={x + candleWidth * 0.12}
                      y={20 - height}
                      width={candleWidth * 0.76}
                      height={height}
                      fill={isGreen ? 'rgba(0, 200, 5, 0.45)' : 'rgba(255, 80, 0, 0.45)'}
                    />
                  );
                })}
              </svg>
            </div>
          </div>
        </div>

        <aside className="w-full border-t border-theme-border bg-theme-bg p-6 lg:w-80 lg:border-l lg:border-t-0">
          <p className="rh-kicker">Paper Ticket</p>
          <h3 className="mt-1 text-base font-semibold">{activeSym.name}</h3>

          <div className="mt-4 space-y-4">
            <div className="grid grid-cols-2 gap-1.5 rounded-full bg-theme-soft p-1">
              {(['BUY', 'SELL'] as const).map((side) => (
                <button
                  key={side}
                  type="button"
                  onClick={() => setOrderSide(side)}
                  className={`rounded-full py-2 text-xs font-semibold transition-all ${
                    orderSide === side
                      ? side === 'BUY'
                        ? 'bg-[#00C805] text-black'
                        : 'bg-[#FF5000] text-white'
                      : 'text-theme-muted hover:text-theme-ink'
                  }`}
                >
                  {side}
                </button>
              ))}
            </div>

            <div>
              <label className="mb-1.5 block text-xs text-theme-muted">Quantity</label>
              <input
                type="number"
                value={qty}
                onChange={(e) => setQty(e.target.value)}
                className="rh-input rh-mono"
              />
            </div>

            <button
              type="button"
              onClick={() => {
                setOrderPlaced(true);
                setTimeout(() => setOrderPlaced(false), 2500);
              }}
              className="rh-pill-dark w-full py-3"
            >
              {orderPlaced ? 'Virtual Order Logged ✓' : `Simulate ${orderSide}`}
            </button>

            {orderPlaced && (
              <p className="flex items-center gap-1.5 text-xs font-medium text-[#009E04] dark:text-[#00C805]">
                <Check className="h-3.5 w-3.5" /> {orderSide} {qty} qty @ ₹{currentPrice.toFixed(2)}
              </p>
            )}
          </div>

          <div className="mt-7 border-t border-theme-border pt-6">
            <h4 className="mb-4 text-xs font-semibold uppercase tracking-[0.16em] text-theme-muted">
              Market Depth
            </h4>
            <div className="rh-mono space-y-1.5 text-xs">
              {[5, 4, 3, 2, 1].map((i) => (
                <div key={`bid-${i}`} className="flex items-center justify-between gap-2">
                  <div className="h-4 rounded bg-[#00C805]/25" style={{ width: `${55 + i * 7}%` }} />
                  <span className="font-medium text-[#009E04] dark:text-[#00C805]">₹{(currentPrice - i * 4).toFixed(0)}</span>
                </div>
              ))}
              <div className="my-2 border-t border-dashed border-theme-border" />
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={`ask-${i}`} className="flex items-center justify-between gap-2">
                  <div className="h-4 rounded bg-[#FF5000]/25" style={{ width: `${70 - i * 7}%` }} />
                  <span className="font-medium text-[#e04400] dark:text-[#FF5000]">₹{(currentPrice + i * 4).toFixed(0)}</span>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
