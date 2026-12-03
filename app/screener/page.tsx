'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Search, ArrowUpRight, ArrowDownRight, Star, TrendingUp, TrendingDown, Activity, Zap } from 'lucide-react';

const mockScreenerData = [
  { symbol: 'RELIANCE', price: 2847.5, change: 2.15, volume: '12.5M', rsi: 62, macd: 'Buy', sector: 'Energy', signal: 'Bullish' },
  { symbol: 'TCS', price: 4123.75, change: -1.32, volume: '8.2M', rsi: 45, macd: 'Neutral', sector: 'IT', signal: 'Neutral' },
  { symbol: 'HDFCBANK', price: 1654.2, change: 0.89, volume: '15.8M', rsi: 55, macd: 'Buy', sector: 'Banking', signal: 'Bullish' },
  { symbol: 'INFY', price: 1876.25, change: 1.56, volume: '10.3M', rsi: 58, macd: 'Buy', sector: 'IT', signal: 'Bullish' },
  { symbol: 'ICICIBANK', price: 1098.5, change: -0.34, volume: '18.2M', rsi: 48, macd: 'Sell', sector: 'Banking', signal: 'Bearish' },
  { symbol: 'SBIN', price: 812.25, change: 1.89, volume: '25.6M', rsi: 65, macd: 'Buy', sector: 'Banking', signal: 'Bullish' },
  { symbol: 'TATASTEEL', price: 145.8, change: 3.25, volume: '45.2M', rsi: 72, macd: 'Buy', sector: 'Metals', signal: 'Strong Buy' },
  { symbol: 'ADANIENT', price: 2456.0, change: -2.15, volume: '8.9M', rsi: 38, macd: 'Sell', sector: 'Infrastructure', signal: 'Bearish' },
  { symbol: 'BHARTIARTL', price: 1456.75, change: 0.45, volume: '6.7M', rsi: 52, macd: 'Neutral', sector: 'Telecom', signal: 'Neutral' },
  { symbol: 'WIPRO', price: 487.5, change: -0.78, volume: '12.1M', rsi: 42, macd: 'Sell', sector: 'IT', signal: 'Bearish' },
];

const scanners = [
  { id: 'all', name: 'All Stocks', count: 10, icon: Activity },
  { id: 'bullish', name: 'Bullish Breakout', count: 5, icon: TrendingUp },
  { id: 'bearish', name: 'Bearish Breakdown', count: 3, icon: TrendingDown },
  { id: 'high-rsi', name: 'Momentum RSI > 60', count: 3, icon: Zap },
];

export default function ScreenerPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSector, setSelectedSector] = useState('All');
  const [activeScanner, setActiveScanner] = useState('all');

  const filteredData = mockScreenerData.filter((stock) => {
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
        <div className="mx-auto max-w-7xl">
          <p className="rh-kicker">NSE Equities</p>
          <h1 className="rh-serif mt-2 text-3xl font-normal md:text-5xl">Stock Screener</h1>
          <p className="mt-2 max-w-xl text-sm text-theme-muted">
            Filter large-cap NSE stocks by RSI momentum, MACD trend alignment, and sector strength.
          </p>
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
              placeholder="Search symbol (e.g. RELIANCE, SBIN)..."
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
            <option value="All">All Sectors</option>
            <option value="IT">IT</option>
            <option value="Banking">Banking</option>
            <option value="Energy">Energy</option>
            <option value="Metals">Metals</option>
            <option value="Infrastructure">Infrastructure</option>
            <option value="Telecom">Telecom</option>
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
                  <th className="p-4 text-right">Price</th>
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
                        {stock.change}%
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
                      <Link href="/charts" className="rh-pill-outline-light px-3.5 py-1.5 text-xs">
                        Chart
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
