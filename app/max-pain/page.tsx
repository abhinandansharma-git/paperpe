'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { RefreshCw } from 'lucide-react';
import PaperPeProofBand from '@/components/seo/PaperPeProofBand';

interface StrikeRow {
  strike: number;
  callOI: number;
  putOI: number;
  callChng: number;
  putChng: number;
  callLTP: number;
  putLTP: number;
}

interface NSEData {
  symbol: string;
  underlyingValue: number;
  timestamp: string;
  nearestExpiry: string;
  maxPainStrike: number;
  totalCallOI: number;
  totalPutOI: number;
  pcr: number;
  strikeData: StrikeRow[];
}

const SYMBOLS = ['NIFTY', 'BANKNIFTY', 'FINNIFTY'];
const fmtOI = (n: number) =>
  n >= 100_000 ? (n / 100_000).toFixed(2) + 'L' : n >= 1_000 ? (n / 1_000).toFixed(1) + 'K' : String(n);
const fmtN = (n: number) => n.toLocaleString('en-IN');

export default function MaxPainPage() {
  const [symbol, setSymbol] = useState('NIFTY');
  const [data, setData] = useState<NSEData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [lastFetched, setLastFetched] = useState<Date | null>(null);

  const fetchData = useCallback(async (sym: string) => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`/api/nse?symbol=${sym}`);
      const json = await res.json();
      if (json.error) throw new Error(json.error);
      setData(json);
      setLastFetched(new Date());
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData(symbol);
  }, [symbol, fetchData]);

  const atm = data?.underlyingValue ?? 0;
  const nearStrikes = data
    ? [...data.strikeData]
        .sort((a, b) => Math.abs(a.strike - atm) - Math.abs(b.strike - atm))
        .slice(0, 20)
        .sort((a, b) => b.strike - a.strike)
    : [];

  const maxOI = nearStrikes.reduce((m, r) => Math.max(m, r.callOI, r.putOI), 1);
  const dist = data ? data.underlyingValue - data.maxPainStrike : 0;
  const distAbs = Math.abs(dist);

  return (
    <div className="min-h-screen bg-theme-soft text-theme-ink">
      <section className="border-b border-theme-border bg-theme-bg px-6 py-12">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="rh-kicker">Live NSE Option Chain</p>
            <h1 className="rh-serif mt-2 text-3xl font-normal md:text-5xl">{symbol} Max Pain Calculator</h1>
            <p className="mt-2 max-w-xl text-sm text-theme-muted">
              Max Pain is the expiry strike where option writers incur the lowest payout.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {SYMBOLS.map((s) => (
              <button
                key={s}
                onClick={() => setSymbol(s)}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition-all ${
                  symbol === s
                    ? 'bg-[#0d0f0d] text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black'
                    : 'border border-theme-border bg-theme-soft text-theme-muted'
                }`}
              >
                {s}
              </button>
            ))}
            <button
              onClick={() => fetchData(symbol)}
              disabled={loading}
              className="rh-pill-outline-light px-4 py-2 text-xs disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              {loading ? 'Loading' : 'Refresh'}
            </button>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-6xl px-6 py-10">
        {error && (
          <div className="mb-6 rounded-3xl border border-[#FF5000]/30 bg-[#FF5000]/10 p-6">
            <p className="font-semibold text-[#e04400] dark:text-[#FF5000]">Unable to load live NSE data</p>
            <p className="mt-1 text-sm text-theme-muted">{error}</p>
          </div>
        )}

        {data && data.underlyingValue === 0 && !loading && (
          <div className="rh-surface-panel mb-6 border-[#FF5000]/30 p-6">
            <p className="font-semibold text-[#e04400] dark:text-[#FF5000]">NSE returned empty option chain data</p>
            <p className="mt-1 text-sm text-theme-muted">
              NSE frequently limits automated feeds outside market hours (9:15 AM – 3:30 PM IST). Check{' '}
              <a href="https://www.nseindia.com/option-chain" target="_blank" rel="noreferrer" className="font-semibold text-[#008f04] underline dark:text-[#CCFF00]">
                NSE India directly
              </a>
              .
            </p>
          </div>
        )}

        {data && data.underlyingValue > 0 && !loading && (
          <>
            <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-4">
              {[
                { label: `${symbol} Spot`, value: fmtN(data.underlyingValue), sub: 'Current spot', accent: 'text-theme-ink' },
                { label: 'Max Pain', value: fmtN(data.maxPainStrike), sub: 'Expiry magnet', accent: 'text-[#009E04] dark:text-[#00C805]' },
                {
                  label: 'Distance',
                  value: `${distAbs} pts`,
                  sub: dist > 0 ? 'Spot above max pain' : 'Spot below max pain',
                  accent: dist > 0 ? 'text-[#e04400] dark:text-[#FF5000]' : 'text-[#009E04] dark:text-[#00C805]',
                },
                { label: 'Nearest Expiry', value: data.nearestExpiry, sub: 'Active contract', accent: 'text-theme-ink' },
              ].map((m) => (
                <div key={m.label} className="rh-surface-panel p-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-theme-muted">{m.label}</p>
                  <p className={`rh-mono mt-2 text-2xl font-semibold ${m.accent}`}>{m.value}</p>
                  <p className="mt-1 text-xs text-theme-muted">{m.sub}</p>
                </div>
              ))}
            </div>

            <div className="rh-surface-panel mb-6 overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-theme-border px-6 py-4">
                <span className="font-semibold">Open Interest by Strike</span>
                <div className="flex gap-4 text-xs text-theme-muted">
                  <span><span className="text-[#FF5000]">■</span> Call OI</span>
                  <span><span className="text-[#00C805]">■</span> Put OI</span>
                  <span className="font-semibold text-theme-ink">● Max Pain</span>
                </div>
              </div>
              <div className="py-2">
                {nearStrikes.map((row) => {
                  const isMaxPain = row.strike === data.maxPainStrike;
                  const isATM = Math.abs(row.strike - atm) < 50;
                  const callWidth = (row.callOI / maxOI) * 100;
                  const putWidth = (row.putOI / maxOI) * 100;
                  return (
                    <div
                      key={row.strike}
                      className={`grid grid-cols-[1fr_92px_1fr] items-center px-4 py-1.5 ${
                        isMaxPain ? 'bg-[#00C805]/10 dark:bg-[#CCFF00]/15' : isATM ? 'bg-theme-soft' : ''
                      }`}
                    >
                      <div className="flex items-center justify-end gap-2">
                        <span className="rh-mono text-[11px] text-theme-muted">{fmtOI(row.callOI)}</span>
                        <div className="h-4 rounded-l bg-[#FF5000]/75" style={{ width: `${callWidth}%`, minWidth: callWidth > 0 ? 2 : 0 }} />
                      </div>
                      <div className="rh-mono text-center text-xs font-semibold">
                        {isMaxPain && <span className="block text-[9px] text-[#008f04] dark:text-[#CCFF00]">MAX PAIN</span>}
                        {isATM && !isMaxPain && <span className="block text-[9px] text-[#009E04] dark:text-[#00C805]">ATM</span>}
                        {row.strike.toLocaleString('en-IN')}
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="h-4 rounded-r bg-[#00C805]/75" style={{ width: `${putWidth}%`, minWidth: putWidth > 0 ? 2 : 0 }} />
                        <span className="rh-mono text-[11px] text-theme-muted">{fmtOI(row.putOI)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mb-6 grid gap-6 md:grid-cols-2">
              <div className="rh-surface-panel overflow-hidden">
                <div className="border-b border-theme-border bg-[#FF5000]/10 px-5 py-3 text-sm font-semibold text-[#e04400] dark:text-[#FF5000]">
                  Top Call OI — Resistance
                </div>
                <table className="rh-mono w-full text-sm">
                  <tbody>
                    {[...data.strikeData]
                      .filter((r) => r.strike >= atm)
                      .sort((a, b) => b.callOI - a.callOI)
                      .slice(0, 5)
                      .map((r) => (
                        <tr key={r.strike} className="border-b border-theme-border">
                          <td className="px-5 py-2.5 font-semibold">{fmtN(r.strike)}</td>
                          <td className="px-5 py-2.5 text-right">{fmtOI(r.callOI)}</td>
                          <td className={`px-5 py-2.5 text-right text-xs ${r.callChng >= 0 ? 'text-[#009E04] dark:text-[#00C805]' : 'text-[#e04400] dark:text-[#FF5000]'}`}>
                            {r.callChng >= 0 ? '+' : ''}
                            {fmtOI(r.callChng)}
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>

              <div className="rh-surface-panel overflow-hidden">
                <div className="border-b border-theme-border bg-[#00C805]/10 px-5 py-3 text-sm font-semibold text-[#009E04] dark:text-[#00C805]">
                  Top Put OI — Support
                </div>
                <table className="rh-mono w-full text-sm">
                  <tbody>
                    {[...data.strikeData]
                      .filter((r) => r.strike <= atm)
                      .sort((a, b) => b.putOI - a.putOI)
                      .slice(0, 5)
                      .map((r) => (
                        <tr key={r.strike} className="border-b border-theme-border">
                          <td className="px-5 py-2.5 font-semibold">{fmtN(r.strike)}</td>
                          <td className="px-5 py-2.5 text-right">{fmtOI(r.putOI)}</td>
                          <td className={`px-5 py-2.5 text-right text-xs ${r.putChng >= 0 ? 'text-[#009E04] dark:text-[#00C805]' : 'text-[#e04400] dark:text-[#FF5000]'}`}>
                            {r.putChng >= 0 ? '+' : ''}
                            {fmtOI(r.putChng)}
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>

            <p className="text-center text-xs text-theme-muted">
              NSE snapshot: {data.timestamp} · Fetched {lastFetched?.toLocaleTimeString('en-IN')}
            </p>
          </>
        )}

        {loading && !data && (
          <div className="rh-surface-panel p-16 text-center text-sm text-theme-muted">Fetching live NSE option chain...</div>
        )}

        <div className="rh-surface-panel mt-8 p-6 text-sm leading-6 text-theme-muted">
          <strong className="text-theme-ink">Combining Max Pain + PCR:</strong> Cross-check this anchor against the{' '}
          <Link href="/pcr" className="font-semibold text-[#008f04] underline dark:text-[#CCFF00]">
            PCR Tracker
          </Link>{' '}
          and simulate setups on{' '}
          <Link href="/trade" className="font-semibold text-[#008f04] underline dark:text-[#CCFF00]">
            PaperPe
          </Link>
          .
        </div>

        <PaperPeProofBand
          focusHeading="How NIFTY & BANKNIFTY Weekly Expiry Max Pain Works"
          focusSummary="Check the exact strike where combined option seller payout is minimized before picking expiry targets—paired with ₹0 virtual simulation and live OI walls."
          primaryToolHref="/pcr"
          primaryToolLabel="Cross-Check Live PCR Sentiment"
          faqs={[
            {
              q: 'Does NIFTY always close exactly at the Max Pain strike on expiry?',
              a: 'No—strong macro news, FII cash flows, or sudden VIX spikes can push NIFTY past OI walls. Max Pain works best as an equilibrium magnet during low-volatility range sessions.',
            },
            {
              q: 'Should I check Max Pain alongside India VIX and Greeks?',
              a: 'Yes. Compare distance-to-Max-Pain against today’s 1-SD expected VIX move before buying far-OTM weekly strikes.',
            },
            {
              q: 'Is PaperPe’s Max Pain calculator free?',
              a: 'Yes, ₹0 forever across NIFTY, BANKNIFTY, and FINNIFTY without login or broker API setup.',
            },
          ]}
        />
      </main>
    </div>
  );
}
