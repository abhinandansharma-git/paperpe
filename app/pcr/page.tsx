'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { RefreshCw } from 'lucide-react';
import PaperPeProofBand from '@/components/seo/PaperPeProofBand';

interface NSEData {
  symbol: string;
  underlyingValue: number;
  timestamp: string;
  nearestExpiry: string;
  pcr: number;
  totalCallOI: number;
  totalPutOI: number;
  maxPainStrike: number;
  strikeData: { strike: number; callOI: number; putOI: number; callChng: number; putChng: number }[];
}

const SYMBOLS = ['NIFTY', 'BANKNIFTY', 'FINNIFTY'];
const fmtOI = (n: number) => {
  if (n >= 10_000_000) return (n / 10_000_000).toFixed(2) + 'Cr';
  if (n >= 100_000) return (n / 100_000).toFixed(2) + 'L';
  if (n >= 1_000) return (n / 1_000).toFixed(1) + 'K';
  return String(n);
};
const fmtN = (n: number) => n.toLocaleString('en-IN');

function getSentiment(pcr: number) {
  if (pcr >= 1.4) return { label: 'Extremely Bearish (Contrarian Bullish)', color: '#FF5000', desc: 'Heavy put accumulation — market may be oversold.' };
  if (pcr >= 1.2) return { label: 'Bearish', color: '#f59e0b', desc: 'More protective puts than calls. Institutions hedging.' };
  if (pcr >= 0.8) return { label: 'Neutral', color: '#CCFF00', desc: 'Balanced positioning without extreme directional skew.' };
  if (pcr >= 0.6) return { label: 'Bullish', color: '#00C805', desc: 'Active call positioning — constructive sentiment.' };
  return { label: 'Extremely Bullish (Contrarian Bearish)', color: '#00C805', desc: 'Very low put coverage — watch for pullbacks.' };
}

export default function PCRPage() {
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

  useEffect(() => {
    const id = setInterval(() => fetchData(symbol), 3 * 60 * 1000);
    return () => clearInterval(id);
  }, [symbol, fetchData]);

  const sentiment = data ? getSentiment(data.pcr) : null;
  const totalOI = data ? data.totalCallOI + data.totalPutOI : 0;
  const callPct = totalOI > 0 ? (data!.totalCallOI / totalOI) * 100 : 50;
  const putPct = totalOI > 0 ? (data!.totalPutOI / totalOI) * 100 : 50;
  const gaugePct = data ? Math.min(100, Math.max(0, ((data.pcr - 0.3) / (2.0 - 0.3)) * 100)) : 50;
  const topBuildup = data
    ? [...data.strikeData].sort((a, b) => b.callChng + b.putChng - (a.callChng + a.putChng)).slice(0, 5)
    : [];

  return (
    <div className="min-h-screen bg-theme-soft text-theme-ink">
      <section className="border-b border-theme-border bg-theme-bg px-6 py-12">
        <div className="mx-auto flex max-w-5xl flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="rh-kicker">Live NSE Sentiment</p>
            <h1 className="rh-serif mt-2 text-3xl font-normal md:text-5xl">Put-Call Ratio (PCR)</h1>
            <p className="mt-2 text-sm text-theme-muted">
              Live NSE option chain Put-Call Ratio with automatic 3-minute refresh.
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
            <button onClick={() => fetchData(symbol)} disabled={loading} className="rh-pill-outline-light px-4 py-2 text-xs">
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-5xl px-6 py-10">
        {error && (
          <div className="mb-6 rounded-3xl border border-[#FF5000]/30 bg-[#FF5000]/10 p-6">
            <p className="font-semibold text-[#e04400] dark:text-[#FF5000]">Unable to load live data</p>
            <p className="mt-1 text-sm text-theme-muted">{error}</p>
          </div>
        )}

        {data && data.underlyingValue === 0 && !loading && (
          <div className="rh-surface-panel mb-6 border-[#FF5000]/30 p-6">
            <p className="font-semibold text-[#e04400] dark:text-[#FF5000]">NSE returned empty data</p>
            <p className="mt-1 text-sm text-theme-muted">
              NSE often limits automated requests outside market hours (9:15 AM – 3:30 PM IST). Check{' '}
              <a href="https://www.nseindia.com/option-chain" target="_blank" rel="noreferrer" className="font-semibold text-[#008f04] underline dark:text-[#CCFF00]">
                NSE Option Chain
              </a>
              .
            </p>
          </div>
        )}

        {data && data.underlyingValue > 0 && sentiment && (
          <>
            <div className="mb-6 rounded-3xl border border-[#0d0f0d] bg-[#0d0f0d] p-8 text-white dark:border-[#CCFF00]/45 dark:bg-[#141714]">
              <div className="flex flex-col gap-8 md:flex-row md:items-center">
                <div>
                  <p className="text-xs uppercase tracking-wider text-neutral-400">
                    {symbol} · {data.nearestExpiry}
                  </p>
                  <p className="rh-mono mt-2 text-6xl font-semibold" style={{ color: sentiment.color }}>
                    {data.pcr.toFixed(2)}
                  </p>
                  <span className="mt-3 inline-block rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white">
                    {sentiment.label}
                  </span>
                </div>
                <div className="flex-1">
                  <p className="text-sm text-neutral-300">{sentiment.desc}</p>
                  <div className="mt-5">
                    <div className="mb-1.5 flex justify-between text-[11px] text-neutral-400">
                      <span>0.3 Bullish</span>
                      <span>1.0 Neutral</span>
                      <span>2.0 Bearish</span>
                    </div>
                    <div className="relative h-3 rounded-full bg-gradient-to-r from-[#00C805] via-neutral-500 to-[#FF5000]">
                      <div
                        className="absolute top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-black bg-[#CCFF00]"
                        style={{ left: `${gaugePct}%` }}
                      />
                    </div>
                  </div>
                  <p className="rh-mono mt-4 text-xs text-neutral-400">
                    Spot <strong className="text-white">{fmtN(data.underlyingValue)}</strong> · Max Pain{' '}
                    <strong className="text-[#CCFF00]">{fmtN(data.maxPainStrike)}</strong>
                  </p>
                </div>
              </div>
            </div>

            <div className="mb-6 grid gap-4 md:grid-cols-2">
              <div className="rh-surface-panel p-6">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#e04400] dark:text-[#FF5000]">Total Call OI</p>
                <p className="rh-mono mt-2 text-3xl font-semibold text-[#e04400] dark:text-[#FF5000]">{fmtOI(data.totalCallOI)}</p>
                <p className="mt-1 text-xs text-theme-muted">{callPct.toFixed(1)}% of total OI</p>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-theme-soft">
                  <div className="h-full bg-[#FF5000]" style={{ width: `${callPct}%` }} />
                </div>
              </div>
              <div className="rh-surface-panel p-6">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#009E04] dark:text-[#00C805]">Total Put OI</p>
                <p className="rh-mono mt-2 text-3xl font-semibold text-[#009E04] dark:text-[#00C805]">{fmtOI(data.totalPutOI)}</p>
                <p className="mt-1 text-xs text-theme-muted">{putPct.toFixed(1)}% of total OI</p>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-theme-soft">
                  <div className="h-full bg-[#00C805]" style={{ width: `${putPct}%` }} />
                </div>
              </div>
            </div>

            <div className="rh-surface-panel mb-6 overflow-hidden">
              <div className="border-b border-theme-border px-6 py-4 font-semibold">Biggest OI Build-ups Today</div>
              <table className="rh-mono w-full text-sm">
                <thead>
                  <tr className="border-b border-theme-border bg-theme-soft text-xs uppercase text-theme-muted">
                    <th className="px-6 py-3 text-left">Strike</th>
                    <th className="px-6 py-3 text-right">Call OI</th>
                    <th className="px-6 py-3 text-right">Call Chng</th>
                    <th className="px-6 py-3 text-right">Put OI</th>
                    <th className="px-6 py-3 text-right">Put Chng</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-theme-border">
                  {topBuildup.map((r) => (
                    <tr key={r.strike}>
                      <td className="px-6 py-3 font-semibold">{fmtN(r.strike)}</td>
                      <td className="px-6 py-3 text-right">{fmtOI(r.callOI)}</td>
                      <td className={`px-6 py-3 text-right ${r.callChng >= 0 ? 'text-[#009E04] dark:text-[#00C805]' : 'text-[#e04400] dark:text-[#FF5000]'}`}>
                        {r.callChng >= 0 ? '+' : ''}
                        {fmtOI(r.callChng)}
                      </td>
                      <td className="px-6 py-3 text-right">{fmtOI(r.putOI)}</td>
                      <td className={`px-6 py-3 text-right ${r.putChng >= 0 ? 'text-[#009E04] dark:text-[#00C805]' : 'text-[#e04400] dark:text-[#FF5000]'}`}>
                        {r.putChng >= 0 ? '+' : ''}
                        {fmtOI(r.putChng)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="text-center text-xs text-theme-muted">
              NSE data: {data.timestamp} · Fetched {lastFetched?.toLocaleTimeString('en-IN')}
            </p>
          </>
        )}

        {loading && !data && (
          <div className="rh-surface-panel p-16 text-center text-sm text-theme-muted">Fetching live PCR data from NSE...</div>
        )}

        <div className="rh-surface-panel mt-8 p-6 text-sm leading-6 text-theme-muted">
          <strong className="text-theme-ink">Context matters:</strong> Pair PCR with{' '}
          <Link href="/max-pain" className="font-semibold text-[#008f04] underline dark:text-[#CCFF00]">
            Max Pain
          </Link>{' '}
          and simulate entries on{' '}
          <Link href="/trade" className="font-semibold text-[#008f04] underline dark:text-[#CCFF00]">
            PaperPe
          </Link>
          .
        </div>

        <PaperPeProofBand
          focusHeading="Free Live NIFTY & BANKNIFTY PCR Tracker (No Broker Login Needed)"
          focusSummary="Unlike paywalled option chain tools, PaperPe calculates live NSE Put-Call Ratio, Call vs Put OI concentration, and institutional strike buildups at ₹0 forever."
          primaryToolHref="/max-pain"
          primaryToolLabel="Compare With Live Max Pain"
          faqs={[
            {
              q: 'What is a good Put-Call Ratio (PCR) for NIFTY and BANKNIFTY intraday trading?',
              a: 'A PCR between 0.80 and 1.20 signals balanced index sentiment. Values above 1.40 often show crowded Put writing (watch for reversals), while readings below 0.60 indicate heavy Call overhead resistance.',
            },
            {
              q: 'Why track Change in OI alongside the overall NIFTY PCR?',
              a: 'Total Open Interest builds over an entire month, whereas Change in OI reveals where institutional writers are defending today’s session strikes.',
            },
            {
              q: 'How much does the PaperPe live PCR tracker cost?',
              a: 'It is ₹0 forever with no broker linking required. Optional TradingView Pine Script indicators (₹499–₹3,999 one-time) are separate add-ons.',
            },
          ]}
        />
      </main>
    </div>
  );
}
