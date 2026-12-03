'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Lock, Crown, Building2, Users, ArrowUpRight } from 'lucide-react';

const isPro = false;

const bulkDeals = [
  { date: '02 Mar', symbol: 'TATAELXSI', client: 'Morgan Stanley Asia', type: 'BUY', qty: '2,45,000', price: 6842 },
  { date: '02 Mar', symbol: 'ZOMATO', client: 'Goldman Sachs India', type: 'BUY', qty: '1,20,00,000', price: 182 },
  { date: '02 Mar', symbol: 'PAYTM', client: 'Softbank Vision Fund', type: 'SELL', qty: '85,00,000', price: 412 },
  { date: '01 Mar', symbol: 'ADANIENT', client: 'Elara Capital', type: 'BUY', qty: '15,00,000', price: 2456 },
  { date: '01 Mar', symbol: 'RELIANCE', client: 'Vanguard Group', type: 'BUY', qty: '8,50,000', price: 2890 },
];

const insiderTrades = [
  { date: '02 Mar', symbol: 'INFY', person: 'Salil Parekh (CEO)', relation: 'KMP', type: 'BUY', qty: '50,000', price: 1456 },
  { date: '02 Mar', symbol: 'HDFCBANK', person: 'Sashidhar Jagdishan', relation: 'MD', type: 'BUY', qty: '25,000', price: 1623 },
  { date: '01 Mar', symbol: 'TCS', person: 'K Krithivasan (CEO)', relation: 'KMP', type: 'SELL', qty: '10,000', price: 3845 },
];

export default function InsiderPage() {
  const [activeTab, setActiveTab] = useState<'bulk' | 'insider' | 'fii-dii'>('bulk');

  return (
    <div className="min-h-screen bg-theme-soft text-theme-ink">
      <section className="border-b border-theme-border bg-theme-bg px-6 py-14">
        <div className="mx-auto max-w-7xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#0d0f0d] px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-[#CCFF00] dark:border dark:border-[#CCFF00]/30 dark:bg-[#CCFF00]/15 dark:text-[#CCFF00]">
            <Crown className="h-3.5 w-3.5" /> PaperPe Pro Intelligence
          </div>
          <h1 className="rh-serif mt-4 text-4xl font-normal md:text-5xl">Insider &amp; Institutional Flow</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-theme-muted">
            Track exchange-reported bulk deals, promoter transactions, and FII/DII net cash flows across NSE equities.
          </p>
        </div>
      </section>

      <main className="relative mx-auto max-w-7xl px-6 py-12">
        {!isPro && (
          <div className="absolute inset-x-0 top-24 z-20 flex justify-center px-4">
            <div className="rh-surface-panel w-full max-w-md border-[#0d0f0d]/30 p-8 text-center shadow-2xl dark:border-[#CCFF00]/45">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#0d0f0d] text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black">
                <Lock className="h-6 w-6" />
              </div>
              <h2 className="rh-serif mt-5 text-3xl font-normal">Unlock Institutional Data</h2>
              <p className="mt-2 text-sm leading-6 text-theme-muted">
                Get real-time bulk deals, promoter disclosures, and FII/DII sector flows with PaperPe Pro tools.
              </p>
              <Link href="/indicators" className="rh-pill-dark mt-6 w-full">
                Explore PaperPe Pro <ArrowUpRight className="h-4 w-4" />
              </Link>
              <p className="mt-3 text-xs text-theme-muted">One-time access · No recurring subscription</p>
            </div>
          </div>
        )}

        <div className={!isPro ? 'pointer-events-none select-none blur-sm' : ''}>
          <div className="mb-6 flex gap-2">
            {[
              { id: 'bulk', label: 'Bulk Deals' },
              { id: 'insider', label: 'Insider Trades' },
              { id: 'fii-dii', label: 'FII / DII Flows' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`rounded-full px-5 py-2 text-xs font-semibold ${
                  activeTab === tab.id
                    ? 'bg-[#0d0f0d] text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black'
                    : 'bg-theme-card text-theme-muted'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="rh-surface-panel overflow-hidden">
            <div className="flex items-center justify-between border-b border-theme-border px-6 py-4">
              <span className="flex items-center gap-2 font-semibold">
                {activeTab === 'bulk' ? <Building2 className="h-4 w-4 text-[#009E04]" /> : <Users className="h-4 w-4 text-[#009E04]" />}
                Sample Institutional Feed
              </span>
              <span className="text-xs text-theme-muted">NSE Exchange Disclosures</span>
            </div>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-theme-border bg-theme-soft text-left text-xs uppercase text-theme-muted">
                  <th className="p-4">Date</th>
                  <th className="p-4">Symbol</th>
                  <th className="p-4">Entity</th>
                  <th className="p-4 text-center">Side</th>
                  <th className="p-4 text-right">Qty</th>
                  <th className="p-4 text-right">Price</th>
                </tr>
              </thead>
              <tbody className="rh-mono">
                {(activeTab === 'insider' ? insiderTrades : bulkDeals).map((row: any, i) => (
                  <tr key={i} className="border-b border-theme-border">
                    <td className="p-4 text-theme-muted">{row.date}</td>
                    <td className="p-4 font-semibold">{row.symbol}</td>
                    <td className="font-sans p-4 text-theme-muted">{row.client || row.person}</td>
                    <td className="p-4 text-center">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          row.type === 'BUY'
                            ? 'bg-[#00C805]/15 text-[#009E04] dark:text-[#00C805]'
                            : 'bg-[#FF5000]/15 text-[#e04400] dark:text-[#FF5000]'
                        }`}
                      >
                        {row.type}
                      </span>
                    </td>
                    <td className="p-4 text-right">{row.qty}</td>
                    <td className="p-4 text-right font-semibold">₹{row.price}</td>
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
