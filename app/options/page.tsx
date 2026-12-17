'use client';

import { useState } from 'react';
import { ArrowUpRight, TrendingUp } from 'lucide-react';

const mockOptionChain = {
  spotPrice: 22456.8,
  expiries: ['27 Feb 2026', '06 Mar 2026', '13 Mar 2026', '27 Mar 2026'],
  strikes: [
    { strike: 22200, ceOI: 1245000, ceCOI: 125000, ceLTP: 312.5, ceIV: 14.2, peOI: 890000, peCOI: -45000, peLTP: 58.25, peIV: 12.8 },
    { strike: 22300, ceOI: 1890000, ceCOI: 234000, ceLTP: 225.75, ceIV: 13.5, peOI: 1120000, peCOI: 78000, peLTP: 72.5, peIV: 13.2 },
    { strike: 22400, ceOI: 2340000, ceCOI: 456000, ceLTP: 152.0, ceIV: 12.8, peOI: 1560000, peCOI: 123000, peLTP: 95.25, peIV: 13.8 },
    { strike: 22500, ceOI: 3120000, ceCOI: 890000, ceLTP: 92.5, ceIV: 12.2, peOI: 2890000, peCOI: 567000, peLTP: 132.75, peIV: 14.5 },
    { strike: 22600, ceOI: 2780000, ceCOI: -234000, ceLTP: 48.75, ceIV: 11.8, peOI: 1980000, peCOI: -89000, peLTP: 192.5, peIV: 15.2 },
    { strike: 22700, ceOI: 1560000, ceCOI: -178000, ceLTP: 22.25, ceIV: 11.5, peOI: 1230000, peCOI: -56000, peLTP: 268.0, peIV: 16.1 },
    { strike: 22800, ceOI: 890000, ceCOI: -45000, ceLTP: 9.5, ceIV: 11.2, peOI: 780000, peCOI: -23000, peLTP: 352.25, peIV: 17.0 },
  ],
};

export default function OptionsPage() {
  const [selectedExpiry, setSelectedExpiry] = useState(mockOptionChain.expiries[0]);
  const [selectedSymbol, setSelectedSymbol] = useState('NIFTY');

  const maxOI = Math.max(...mockOptionChain.strikes.flatMap((s) => [s.ceOI, s.peOI]));

  return (
    <div className="min-h-screen bg-theme-soft text-theme-ink">
      <section className="border-b border-theme-border bg-theme-bg px-6 py-12">
        <div className="mx-auto max-w-7xl">
          <p className="rh-kicker">Derivatives Matrix</p>
          <div className="mt-2 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <h1 className="rh-serif text-3xl font-normal md:text-5xl">Options Chain</h1>
              <p className="mt-2 text-sm text-theme-muted">
                Practice reading call and put open interest and implied volatility using a fixed sample. For exchange data, see the <a className="underline" href="https://www.nseindia.com/option-chain">NSE option chain</a>.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <select
                value={selectedSymbol}
                onChange={(e) => setSelectedSymbol(e.target.value)}
                className="rounded-full border border-theme-border bg-theme-soft px-5 py-2.5 text-sm font-semibold text-theme-ink focus:border-theme-ink focus:outline-none"
              >
                <option value="NIFTY">NIFTY</option>
                <option value="BANKNIFTY">BANKNIFTY</option>
                <option value="FINNIFTY">FINNIFTY</option>
              </select>
              <div className="rounded-full border border-theme-border bg-theme-soft px-5 py-2.5 text-sm">
                <span className="text-theme-muted">Spot </span>
                <span className="rh-mono font-semibold">
                  ₹{mockOptionChain.spotPrice.toLocaleString('en-IN')}
                </span>
                <span className="rh-mono ml-2 inline-flex items-center text-xs font-semibold text-[#009E04] dark:text-[#00C805]">
                  <ArrowUpRight className="h-3.5 w-3.5" /> +1.24%
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-6 py-10">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {mockOptionChain.expiries.map((exp) => (
              <button
                key={exp}
                onClick={() => setSelectedExpiry(exp)}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition-all ${
                  selectedExpiry === exp
                    ? 'bg-[#0d0f0d] text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black'
                    : 'border border-theme-border bg-theme-card text-theme-muted hover:text-theme-ink'
                }`}
              >
                {exp}
              </button>
            ))}
          </div>
          <span className="text-xs text-theme-muted">Sample option chain snapshot · {selectedSymbol}</span>
        </div>

        <div className="rh-surface-panel overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-theme-border text-xs font-semibold uppercase tracking-wider">
                  <th colSpan={5} className="bg-[#00C805]/10 p-3 text-center text-[#008f04] dark:text-[#00C805]">
                    CALLS
                  </th>
                  <th className="bg-[#0d0f0d] p-3 text-center text-[#CCFF00]">STRIKE</th>
                  <th colSpan={5} className="bg-[#FF5000]/10 p-3 text-center text-[#e04400] dark:text-[#FF5000]">
                    PUTS
                  </th>
                </tr>
                <tr className="border-b border-theme-border bg-theme-soft text-[11px] uppercase tracking-wider text-theme-muted">
                  <th className="p-3 text-left">OI</th>
                  <th className="p-3 text-left">Chng OI</th>
                  <th className="p-3 text-right">LTP</th>
                  <th className="p-3 text-right">IV</th>
                  <th className="p-3 text-left">OI Bar</th>
                  <th className="bg-[#161a16] p-3 text-center text-neutral-300">Price</th>
                  <th className="p-3 text-right">OI Bar</th>
                  <th className="p-3 text-left">IV</th>
                  <th className="p-3 text-left">LTP</th>
                  <th className="p-3 text-right">Chng OI</th>
                  <th className="p-3 text-right">OI</th>
                </tr>
              </thead>
              <tbody className="rh-mono text-sm">
                {mockOptionChain.strikes.map((row) => {
                  const isITM_CE = row.strike < mockOptionChain.spotPrice;
                  const isATM = Math.abs(row.strike - mockOptionChain.spotPrice) < 50;
                  const ceOIWidth = (row.ceOI / maxOI) * 100;
                  const peOIWidth = (row.peOI / maxOI) * 100;

                  return (
                    <tr
                      key={row.strike}
                      className={`border-b border-theme-border transition-colors hover:bg-theme-soft ${
                        isATM ? 'bg-[#00C805]/10 dark:bg-[#CCFF00]/12' : ''
                      }`}
                    >
                      <td className={`p-3 ${isITM_CE ? 'bg-[#00C805]/[0.04]' : ''}`}>{(row.ceOI / 1000).toFixed(0)}K</td>
                      <td className={`p-3 ${isITM_CE ? 'bg-[#00C805]/[0.04]' : ''}`}>
                        <span className={row.ceCOI >= 0 ? 'text-[#009E04] dark:text-[#00C805]' : 'text-[#e04400] dark:text-[#FF5000]'}>
                          {row.ceCOI >= 0 ? '+' : ''}
                          {(row.ceCOI / 1000).toFixed(0)}K
                        </span>
                      </td>
                      <td className={`p-3 text-right font-semibold ${isITM_CE ? 'bg-[#00C805]/[0.04]' : ''}`}>
                        ₹{row.ceLTP.toFixed(2)}
                      </td>
                      <td className={`p-3 text-right text-theme-muted ${isITM_CE ? 'bg-[#00C805]/[0.04]' : ''}`}>
                        {row.ceIV}%
                      </td>
                      <td className={`p-3 ${isITM_CE ? 'bg-[#00C805]/[0.04]' : ''}`}>
                        <div className="h-2.5 w-20 overflow-hidden rounded-full bg-theme-elevated">
                          <div className="h-full rounded-full bg-[#00C805]" style={{ width: `${ceOIWidth}%` }} />
                        </div>
                      </td>

                      <td className="bg-[#0d0f0d] p-3 text-center font-semibold text-white">
                        {row.strike}
                        {isATM && (
                          <span className="mt-0.5 block text-[10px] font-semibold uppercase tracking-wider text-[#CCFF00]">
                            ATM
                          </span>
                        )}
                      </td>

                      <td className={`p-3 ${!isITM_CE ? 'bg-[#FF5000]/[0.04]' : ''}`}>
                        <div className="ml-auto flex h-2.5 w-20 justify-end overflow-hidden rounded-full bg-theme-elevated">
                          <div className="h-full rounded-full bg-[#FF5000]" style={{ width: `${peOIWidth}%` }} />
                        </div>
                      </td>
                      <td className={`p-3 text-theme-muted ${!isITM_CE ? 'bg-[#FF5000]/[0.04]' : ''}`}>
                        {row.peIV}%
                      </td>
                      <td className={`p-3 font-semibold ${!isITM_CE ? 'bg-[#FF5000]/[0.04]' : ''}`}>
                        ₹{row.peLTP.toFixed(2)}
                      </td>
                      <td className={`p-3 text-right ${!isITM_CE ? 'bg-[#FF5000]/[0.04]' : ''}`}>
                        <span className={row.peCOI >= 0 ? 'text-[#009E04] dark:text-[#00C805]' : 'text-[#e04400] dark:text-[#FF5000]'}>
                          {row.peCOI >= 0 ? '+' : ''}
                          {(row.peCOI / 1000).toFixed(0)}K
                        </span>
                      </td>
                      <td className={`p-3 text-right ${!isITM_CE ? 'bg-[#FF5000]/[0.04]' : ''}`}>
                        {(row.peOI / 1000).toFixed(0)}K
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rh-surface-panel p-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-theme-muted">Total Call OI</p>
            <p className="rh-mono mt-2 text-3xl font-semibold text-[#009E04] dark:text-[#00C805]">1.38 Cr</p>
            <p className="mt-1 text-xs text-theme-muted">+12.5L contracts added</p>
          </div>
          <div className="rh-surface-panel p-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-theme-muted">Total Put OI</p>
            <p className="rh-mono mt-2 text-3xl font-semibold text-[#e04400] dark:text-[#FF5000]">1.04 Cr</p>
            <p className="mt-1 text-xs text-theme-muted">+5.5L contracts added</p>
          </div>
          <div className="rh-surface-panel p-6">
            <p className="rh-kicker">PCR (OI)</p>
            <p className="rh-mono mt-2 text-3xl font-semibold">0.75</p>
            <p className="mt-1 flex items-center gap-1 text-xs font-medium text-[#009E04] dark:text-[#00C805]">
              <TrendingUp className="h-3.5 w-3.5" /> Constructive Bullish Bias
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
