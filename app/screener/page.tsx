'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Search,
  ArrowUpRight,
  ArrowDownRight,
  Star,
  TrendingUp,
  TrendingDown,
  Activity,
  Zap,
  RefreshCw,
} from 'lucide-react';
import type { ScreenerRow } from '@/app/api/screener/route';

const INITIAL_FALLBACK_ROWS: ScreenerRow[] = [
  { symbol: 'RELIANCE', yahooSymbol: 'RELIANCE.NS', quoteId: 'RELIANCE_EQ', price: 1280, change: 0, volume: '—', rsi: 50, macd: 'Neutral', sector: 'Energy', signal: 'Neutral', liveComputed: false },
  { symbol: 'TCS', yahooSymbol: 'TCS.NS', quoteId: 'TCS_EQ', price: 4120, change: 0, volume: '—', rsi: 50, macd: 'Neutral', sector: 'IT', signal: 'Neutral', liveComputed: false },
  { symbol: 'HDFCBANK', yahooSymbol: 'HDFCBANK.NS', quoteId: 'HDFCBANK_EQ', price: 1740, change: 0, volume: '—', rsi: 50, macd: 'Neutral', sector: 'Banking', signal: 'Neutral', liveComputed: false },
  { symbol: 'INFY', yahooSymbol: 'INFY.NS', quoteId: 'INFY_EQ', price: 1880, change: 0, volume: '—', rsi: 50, macd: 'Neutral', sector: 'IT', signal: 'Neutral', liveComputed: false },
  { symbol: 'ICICIBANK', yahooSymbol: 'ICICIBANK.NS', quoteId: 'ICICIBANK_EQ', price: 1295, change: 0, volume: '—', rsi: 50, macd: 'Neutral', sector: 'Banking', signal: 'Neutral', liveComputed: false },
  { symbol: 'SBIN', yahooSymbol: 'SBIN.NS', quoteId: 'SBIN_EQ', price: 830, change: 0, volume: '—', rsi: 50, macd: 'Neutral', sector: 'Banking', signal: 'Neutral', liveComputed: false },
  { symbol: 'BHARTIARTL', yahooSymbol: 'BHARTIARTL.NS', quoteId: 'BHARTIARTL_EQ', price: 1620, change: 0, volume: '—', rsi: 50, macd: 'Neutral', sector: 'Telecom', signal: 'Neutral', liveComputed: false },
  { symbol: 'AXISBANK', yahooSymbol: 'AXISBANK.NS', quoteId: 'AXISBANK_EQ', price: 1150, change: 0, volume: '—', rsi: 50, macd: 'Neutral', sector: 'Banking', signal: 'Neutral', liveComputed: false },
  { symbol: 'LT', yahooSymbol: 'LT.NS', quoteId: 'LT_EQ', price: 3640, change: 0, volume: '—', rsi: 50, macd: 'Neutral', sector: 'Infrastructure', signal: 'Neutral', liveComputed: false },
  { symbol: 'ITC', yahooSymbol: 'ITC.NS', quoteId: 'ITC_EQ', price: 470, change: 0, volume: '—', rsi: 50, macd: 'Neutral', sector: 'FMCG', signal: 'Neutral', liveComputed: false },
  { symbol: 'TATASTEEL', yahooSymbol: 'TATASTEEL.NS', price: 146, change: 0, volume: '—', rsi: 50, macd: 'Neutral', sector: 'Metals', signal: 'Neutral', liveComputed: false },
  { symbol: 'SUNPHARMA', yahooSymbol: 'SUNPHARMA.NS', price: 1810, change: 0, volume: '—', rsi: 50, macd: 'Neutral', sector: 'Pharma', signal: 'Neutral', liveComputed: false },
  { symbol: 'M&M', yahooSymbol: 'M&M.NS', price: 2980, change: 0, volume: '—', rsi: 50, macd: 'Neutral', sector: 'Auto', signal: 'Neutral', liveComputed: false },
  { symbol: 'ADANIENT', yahooSymbol: 'ADANIENT.NS', price: 2456, change: 0, volume: '—', rsi: 50, macd: 'Neutral', sector: 'Infrastructure', signal: 'Neutral', liveComputed: false },
  { symbol: 'WIPRO', yahooSymbol: 'WIPRO.NS', price: 295, change: 0, volume: '—', rsi: 50, macd: 'Neutral', sector: 'IT', signal: 'Neutral', liveComputed: false },
  { symbol: 'BAJFINANCE', yahooSymbol: 'BAJFINANCE.NS', price: 7120, change: 0, volume: '—', rsi: 50, macd: 'Neutral', sector: 'Banking', signal: 'Neutral', liveComputed: false },
];

export default function ScreenerPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSector, setSelectedSector] = useState('All');
  const [activeScanner, setActiveScanner] = useState('all');
  const [stocks, setStocks] = useState<ScreenerRow[]>(INITIAL_FALLBACK_ROWS);
  const [sourceText, setSourceText] = useState('Loading delayed Yahoo Finance OHLCV + RSI(14) + MACD...');
  const [refreshing, setRefreshing] = useState(true);

  const loadScreener = async () => {
    setRefreshing(true);
    try {
      const res = await fetch('/api/screener', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.rows) && data.rows.length > 0) {
          setStocks(data.rows);
          setSourceText(data.source || 'Yahoo Finance Delayed Daily OHLCV');
        }
      }
    } catch {
      setSourceText('Using reference fallback presets (feed unreachable)');
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadScreener();
  }, []);

  const scanners = useMemo(
    () => [
      { id: 'all', name: 'All NSE Stocks', count: stocks.length, icon: Activity },
      {
        id: 'bullish',
        name: 'Bullish Momentum',
        count: stocks.filter((s) => s.signal === 'Bullish' || s.signal === 'Strong Buy').length,
        icon: TrendingUp,
      },
      {
        id: 'bearish',
        name: 'Bearish Weakness',
        count: stocks.filter((s) => s.signal === 'Bearish').length,
        icon: TrendingDown,
      },
      {
        id: 'high-rsi',
        name: 'Strong RSI ≥ 60',
        count: stocks.filter((s) => s.rsi >= 60).length,
        icon: Zap,
      },
    ],
    [stocks]
  );

  const sectors = useMemo(
    () => ['All', ...Array.from(new Set(stocks.map((s) => s.sector)))],
    [stocks]
  );

  const filteredData = stocks.filter((stock) => {
    const matchesSearch = stock.symbol.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSector = selectedSector === 'All' || stock.sector === selectedSector;
    const matchesScan =
      activeScanner === 'all' ||
      (activeScanner === 'bullish' && (stock.signal === 'Bullish' || stock.signal === 'Strong Buy')) ||
      (activeScanner === 'bearish' && stock.signal === 'Bearish') ||
      (activeScanner === 'high-rsi' && stock.rsi >= 60);
    return matchesSearch && matchesSector && matchesScan;
  });

  const liveCount = stocks.filter((s) => s.liveComputed).length;

  return (
    <div className="min-h-screen bg-theme-soft text-theme-ink">
      <section className="border-b border-theme-border bg-theme-bg px-6 py-12">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="rh-kicker">NSE Equities · Computed Technical Screener</p>
            <h1 className="rh-serif mt-2 text-3xl font-normal md:text-5xl">Indian Stock Screener</h1>
            <p className="mt-2 max-w-2xl text-sm text-theme-muted">
              {sourceText} — {liveCount}/{stocks.length} tickers computed from delayed daily bars for educational simulation.
            </p>
          </div>
          <button
            type="button"
            onClick={loadScreener}
            disabled={refreshing}
            className="rh-pill-outline-light shrink-0 text-xs disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} /> Recompute RSI &amp; MACD
          </button>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-6 py-10">
        <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-4">
          {scanners.map((scanner) => {
            const Icon = scanner.icon;
            const active = activeScanner === scanner.id;
            return (
              <button
                key={scanner.id}
                type="button"
                onClick={() => setActiveScanner(scanner.id)}
                className={`rounded-3xl border p-5 text-left transition-all ${
                  active
                    ? 'border-[#0d0f0d] bg-[#0d0f0d] text-white dark:border-[#CCFF00] dark:bg-[#CCFF00] dark:text-black'
                    : 'border-theme-border bg-theme-card text-theme-ink hover:border-theme-ink'
                }`}
              >
                <div className="mb-3 flex items-center justify-between">
                  <Icon className={`h-5 w-5 ${active ? 'text-[#CCFF00] dark:text-black' : 'text-[#009E04] dark:text-[#CCFF00]'}`} />
                  <span className="rh-mono text-2xl font-semibold">{scanner.count}</span>
                </div>
                <p className={`text-sm font-medium ${active ? 'opacity-90' : 'text-theme-muted'}`}>{scanner.name}</p>
              </button>
            );
          })}
        </div>

        <div className="mb-6 flex flex-wrap items-center gap-3">
          <div className="relative min-w-[240px] flex-1">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-theme-muted" />
            <input
              type="text"
              placeholder="Search symbol (e.g. RELIANCE, SBIN, INFY)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="rh-input rounded-full pl-11"
            />
          </div>
          <select
            value={selectedSector}
            onChange={(e) => setSelectedSector(e.target.value)}
            className="rounded-full border border-theme-border bg-theme-card px-5 py-3 text-sm font-medium text-theme-ink focus:border-theme-ink focus:outline-none"
          >
            {sectors.map((sec) => (
              <option key={sec} value={sec}>
                {sec === 'All' ? 'All Sectors' : sec}
              </option>
            ))}
          </select>
        </div>

        <div className="rh-surface-panel overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-theme-border bg-theme-soft text-left text-xs font-semibold uppercase tracking-wider text-theme-muted">
                  <th className="p-4" />
                  <th className="p-4">Symbol</th>
                  <th className="p-4">Sector</th>
                  <th className="p-4 text-right">Ref. Price</th>
                  <th className="p-4 text-right">Change</th>
                  <th className="p-4 text-right">Volume</th>
                  <th className="p-4 text-center">RSI(14)</th>
                  <th className="p-4 text-center">MACD</th>
                  <th className="p-4 text-center">Signal</th>
                  <th className="p-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredData.map((stock) => (
                  <tr key={stock.symbol} className="border-b border-theme-border transition-colors hover:bg-theme-soft">
                    <td className="p-4">
                      <Star className="h-4 w-4 text-theme-muted hover:text-[#009E04]" />
                    </td>
                    <td className="p-4 font-semibold">{stock.symbol}</td>
                    <td className="p-4 text-sm text-theme-muted">{stock.sector}</td>
                    <td className="rh-mono p-4 text-right font-semibold">
                      ₹{stock.price.toLocaleString('en-IN')}
                    </td>
                    <td className="rh-mono p-4 text-right">
                      <span
                        className={`inline-flex items-center gap-0.5 font-semibold ${
                          stock.change >= 0 ? 'text-[#009E04] dark:text-[#00C805]' : 'text-[#e04400] dark:text-[#FF5000]'
                        }`}
                      >
                        {stock.change >= 0 ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
                        {stock.change >= 0 ? '+' : ''}
                        {stock.change.toFixed(2)}%
                      </span>
                    </td>
                    <td className="rh-mono p-4 text-right text-sm text-theme-muted">{stock.volume}</td>
                    <td className="rh-mono p-4 text-center">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                          stock.rsi > 70
                            ? 'bg-[#FF5000]/15 text-[#e04400] dark:text-[#FF5000]'
                            : stock.rsi < 40
                              ? 'bg-theme-soft text-theme-muted'
                              : 'bg-[#00C805]/15 text-[#009E04] dark:text-[#00C805]'
                        }`}
                      >
                        {stock.rsi}
                      </span>
                    </td>
                    <td className="p-4 text-center">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                          stock.macd === 'Buy'
                            ? 'bg-[#00C805]/15 text-[#009E04] dark:text-[#00C805]'
                            : stock.macd === 'Sell'
                              ? 'bg-[#FF5000]/15 text-[#e04400] dark:text-[#FF5000]'
                              : 'bg-theme-soft text-theme-muted'
                        }`}
                      >
                        {stock.macd}
                      </span>
                    </td>
                    <td className="p-4 text-center">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          stock.signal === 'Bullish' || stock.signal === 'Strong Buy'
                            ? 'bg-[#0d0f0d] text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black'
                            : stock.signal === 'Bearish'
                              ? 'bg-[#FF5000]/15 text-[#e04400] dark:text-[#FF5000]'
                              : 'bg-theme-soft text-theme-muted'
                        }`}
                      >
                        {stock.signal}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <Link
                        href={stock.quoteId ? `/charts?symbol=${encodeURIComponent(stock.quoteId)}` : '/charts'}
                        className="rh-pill-outline-light px-3.5 py-1.5 text-xs"
                      >
                        Chart &amp; Backtest
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
