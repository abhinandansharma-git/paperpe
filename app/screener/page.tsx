'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Search, ArrowUpRight, ArrowDownRight, Star, TrendingUp, TrendingDown, Activity, Zap, RefreshCw } from 'lucide-react';

interface ScreenerStock {
  symbol: string;
  quoteId?: string;
  price: number;
  change: number;
  volume: string;
  rsi: number;
  macd: 'Buy' | 'Neutral' | 'Sell';
  sector: string;
  signal: 'Strong Buy' | 'Bullish' | 'Neutral' | 'Bearish';
}

const BASE_SCREENER_STOCKS: ScreenerStock[] = [
  { symbol: 'RELIANCE', quoteId: 'RELIANCE_EQ', price: 1280, change: 1.4, volume: '12.5M', rsi: 62, macd: 'Buy', sector: 'Energy', signal: 'Bullish' },
  { symbol: 'TCS', quoteId: 'TCS_EQ', price: 4120, change: -0.9, volume: '4.2M', rsi: 46, macd: 'Neutral', sector: 'IT', signal: 'Neutral' },
  { symbol: 'HDFCBANK', quoteId: 'HDFCBANK_EQ', price: 1740, change: 0.85, volume: '15.8M', rsi: 56, macd: 'Buy', sector: 'Banking', signal: 'Bullish' },
  { symbol: 'INFY', quoteId: 'INFY_EQ', price: 1880, change: 1.56, volume: '10.3M', rsi: 61, macd: 'Buy', sector: 'IT', signal: 'Bullish' },
  { symbol: 'ICICIBANK', quoteId: 'ICICIBANK_EQ', price: 1295, change: 1.12, volume: '14.2M', rsi: 63, macd: 'Buy', sector: 'Banking', signal: 'Bullish' },
  { symbol: 'SBIN', quoteId: 'SBIN_EQ', price: 830, change: 1.89, volume: '25.6M', rsi: 66, macd: 'Buy', sector: 'Banking', signal: 'Strong Buy' },
  { symbol: 'BHARTIARTL', quoteId: 'BHARTIARTL_EQ', price: 1620, change: 0.72, volume: '6.7M', rsi: 55, macd: 'Buy', sector: 'Telecom', signal: 'Bullish' },
  { symbol: 'AXISBANK', quoteId: 'AXISBANK_EQ', price: 1150, change: -0.45, volume: '9.4M', rsi: 47, macd: 'Neutral', sector: 'Banking', signal: 'Neutral' },
  { symbol: 'LT', quoteId: 'LT_EQ', price: 3640, change: 1.35, volume: '3.9M', rsi: 64, macd: 'Buy', sector: 'Infrastructure', signal: 'Bullish' },
  { symbol: 'ITC', quoteId: 'ITC_EQ', price: 470, change: 0.38, volume: '18.1M', rsi: 54, macd: 'Neutral', sector: 'FMCG', signal: 'Neutral' },
  { symbol: 'TATASTEEL', price: 145.8, change: 2.25, volume: '45.2M', rsi: 71, macd: 'Buy', sector: 'Metals', signal: 'Strong Buy' },
  { symbol: 'SUNPHARMA', price: 1810, change: 0.94, volume: '3.4M', rsi: 59, macd: 'Buy', sector: 'Pharma', signal: 'Bullish' },
  { symbol: 'M&M', price: 2980, change: 1.68, volume: '4.8M', rsi: 67, macd: 'Buy', sector: 'Auto', signal: 'Strong Buy' },
  { symbol: 'ADANIENT', price: 2456.0, change: -1.65, volume: '8.9M', rsi: 38, macd: 'Sell', sector: 'Infrastructure', signal: 'Bearish' },
  { symbol: 'WIPRO', price: 295.5, change: -0.78, volume: '12.1M', rsi: 42, macd: 'Sell', sector: 'IT', signal: 'Bearish' },
  { symbol: 'BAJFINANCE', price: 7120, change: -0.62, volume: '2.6M', rsi: 44, macd: 'Sell', sector: 'Banking', signal: 'Bearish' },
];

export default function ScreenerPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSector, setSelectedSector] = useState('All');
  const [activeScanner, setActiveScanner] = useState('all');
  const [liveMap, setLiveMap] = useState<Record<string, { price: number; pctChange: number }>>({});
  const [refreshing, setRefreshing] = useState(false);

  const loadDelayedQuotes = async () => {
    setRefreshing(true);
    try {
      const res = await fetch('/api/trade/quotes');
      if (res.ok) {
        const data = await res.json();
        const next: Record<string, { price: number; pctChange: number }> = {};
        for (const [k, v] of Object.entries<any>(data?.quotes || {})) {
          next[k] = { price: Number(v.price || 0), pctChange: Number(v.pctChange || 0) };
        }
        setLiveMap(next);
      }
    } catch {
      // keep fallback reference values cleanly
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadDelayedQuotes();
  }, []);

  const stocks = useMemo(() => {
    return BASE_SCREENER_STOCKS.map((s) => {
      const q = s.quoteId ? liveMap[s.quoteId] : undefined;
      if (!q || q.price <= 0) return s;
      const pct = Number(q.pctChange || 0);
      const signal: ScreenerStock['signal'] =
        pct >= 1.5 ? 'Strong Buy' : pct >= 0.35 ? 'Bullish' : pct <= -0.8 ? 'Bearish' : 'Neutral';
      const macd: ScreenerStock['macd'] = pct >= 0.35 ? 'Buy' : pct <= -0.8 ? 'Sell' : 'Neutral';
      return {
        ...s,
        price: q.price,
        change: pct,
        signal,
        macd,
      };
    });
  }, [liveMap]);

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
    () => ['All', ...Array.from(new Set(BASE_SCREENER_STOCKS.map((s) => s.sector)))],
    []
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

  return (
    <div className="min-h-screen bg-theme-soft text-theme-ink">
      <section className="border-b border-theme-border bg-theme-bg px-6 py-12">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="rh-kicker">NSE Equities · Delayed Reference Screener</p>
            <h1 className="rh-serif mt-2 text-3xl font-normal md:text-5xl">Indian Stock Screener</h1>
            <p className="mt-2 max-w-xl text-sm text-theme-muted">
              Scan {stocks.length} NIFTY large-cap equities across sectors with delayed Yahoo Finance reference quotes, momentum filters, and direct charting.
            </p>
          </div>
          <button
            type="button"
            onClick={loadDelayedQuotes}
            disabled={refreshing}
            className="rh-pill-outline-light shrink-0 text-xs disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} /> Refresh Reference Quotes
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
                  <th className="p-4 text-center">RSI</th>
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
                        href={stock.quoteId ? `/trade` : `/charts`}
                        className="rh-pill-outline-light px-3.5 py-1.5 text-xs"
                      >
                        {stock.quoteId ? 'Paper Trade' : 'Chart'}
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
