'use client';

import { useState, useEffect } from 'react';
import { TrendingUp, Activity, BarChart2, Zap, AlertTriangle, Shield } from 'lucide-react';

const moodScore = 68;
const moodHistory = [45, 52, 48, 55, 62, 58, 65, 68];

const indicators = [
  { name: 'India VIX (Fear Index)', value: '14.2', signal: 'Greed', score: 75, desc: 'Low volatility indicates calm market positioning' },
  { name: 'Put/Call Ratio', value: '0.82', signal: 'Neutral', score: 55, desc: 'Balanced call vs put open interest' },
  { name: 'FII Cash Flow', value: '+₹3,530 Cr', signal: 'Greed', score: 80, desc: 'Strong foreign institutional inflows' },
  { name: 'Advance / Decline', value: '1,245 / 756', signal: 'Greed', score: 70, desc: 'Broad participation across NSE mid & large caps' },
  { name: '52-Week Highs / Lows', value: '89 / 12', signal: 'Greed', score: 85, desc: 'Breakout breadth outpacing breakdowns' },
  { name: 'Market Breadth (200 DMA)', value: '62%', signal: 'Greed', score: 65, desc: 'Majority of Nifty 500 above long-term trend' },
  { name: 'Sector Momentum', value: '5 / 7 Green', signal: 'Greed', score: 72, desc: 'Banking, Auto & Metals leading higher' },
];

const getMoodLabel = (score: number) => {
  if (score <= 20) return { label: 'Extreme Fear', color: 'text-[#e04400] dark:text-[#FF5000]' };
  if (score <= 40) return { label: 'Fear', color: 'text-orange-600 dark:text-orange-400' };
  if (score <= 60) return { label: 'Neutral', color: 'text-theme-muted' };
  if (score <= 80) return { label: 'Greed', color: 'text-[#008f04] dark:text-[#CCFF00]' };
  return { label: 'Extreme Greed', color: 'text-[#009E04] dark:text-[#00C805]' };
};

const mood = getMoodLabel(moodScore);

export default function MoodPage() {
  const [animatedScore, setAnimatedScore] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setAnimatedScore(moodScore), 120);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen bg-theme-soft text-theme-ink">
      <section className="border-b border-theme-border bg-theme-bg px-6 py-14">
        <div className="mx-auto max-w-5xl text-center">
          <p className="rh-kicker">Sentiment Intelligence</p>
          <h1 className="rh-serif mt-3 text-4xl font-normal md:text-5xl">Market Mood Meter</h1>
          <p className="mt-2 text-sm text-theme-muted">
            Composite Indian market sentiment tracked across VIX, breadth, PCR, and institutional flows.
          </p>

          <div className="mx-auto mt-8 max-w-2xl rounded-[2rem] border border-theme-border bg-theme-soft p-8">
            <div className="relative mx-auto mb-4 h-40 w-72">
              <svg viewBox="0 0 200 100" className="h-full w-full">
                <path d="M 20 90 A 70 70 0 0 1 180 90" fill="none" stroke="rgba(128,128,128,0.22)" strokeWidth="16" strokeLinecap="round" />
                <path d="M 20 90 A 70 70 0 0 1 52 35" fill="none" stroke="#FF5000" strokeWidth="16" strokeLinecap="round" />
                <path d="M 52 35 A 70 70 0 0 1 100 20" fill="none" stroke="#f59e0b" strokeWidth="16" strokeLinecap="round" />
                <path d="M 100 20 A 70 70 0 0 1 148 35" fill="none" stroke="#84cc16" className="dark:stroke-[#CCFF00]" strokeWidth="16" strokeLinecap="round" />
                <path d="M 148 35 A 70 70 0 0 1 180 90" fill="none" stroke="#00C805" strokeWidth="16" strokeLinecap="round" />
                <line
                  x1="100"
                  y1="90"
                  x2={100 + 55 * Math.cos(((180 - animatedScore * 1.8) * Math.PI) / 180)}
                  y2={90 - 55 * Math.sin(((180 - animatedScore * 1.8) * Math.PI) / 180)}
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                  style={{ transition: 'all 1s ease-out' }}
                />
                <circle cx="100" cy="90" r="7" fill="#008f04" stroke="#ffffff" strokeWidth="1.5" className="dark:fill-[#CCFF00] dark:stroke-[#0d0f0d]" />
              </svg>
              <span className="absolute bottom-0 left-0 text-xs font-semibold text-[#e04400] dark:text-[#FF5000]">Fear</span>
              <span className="absolute bottom-0 right-0 text-xs font-semibold text-[#009E04] dark:text-[#00C805]">Greed</span>
            </div>

            <p className={`rh-mono text-5xl font-semibold ${mood.color}`}>{moodScore}</p>
            <p className="rh-serif mt-1 text-2xl">{mood.label}</p>
            <p className="mt-2 text-xs text-theme-muted">Sample daily sentiment reading</p>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-5xl px-6 py-12">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rh-surface-panel p-6">
            <h2 className="flex items-center gap-2 text-base font-semibold">
              <Activity className="h-4 w-4 text-[#009E04] dark:text-[#CCFF00]" /> 8-Session Mood History
            </h2>
            <div className="mt-6 flex h-36 items-end justify-between gap-2">
              {moodHistory.map((score, i) => (
                <div key={i} className="flex flex-1 flex-col items-center">
                  <div className="flex h-28 w-full items-end">
                    <div
                      className={`w-full rounded-t-xl ${score >= 60 ? 'bg-[#00C805]' : 'bg-[#0d0f0d] dark:bg-neutral-500'}`}
                      style={{ height: `${score}%` }}
                    />
                  </div>
                  <span className="rh-mono mt-2 text-[11px] text-theme-muted">D{i + 1}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rh-surface-panel p-6">
            <h2 className="flex items-center gap-2 text-base font-semibold">
              <Zap className="h-4 w-4 text-[#009E04] dark:text-[#CCFF00]" /> Interpreting Current Regime
            </h2>
            <div className="mt-5 space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <Shield className="mt-0.5 h-5 w-5 shrink-0 text-[#009E04] dark:text-[#00C805]" />
                <div>
                  <p className="font-semibold">Constructive Greed</p>
                  <p className="text-theme-muted">Risk appetite is healthy. Trail winning longs cleanly.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
                <div>
                  <p className="font-semibold">Watch Extreme Thresholds</p>
                  <p className="text-theme-muted">Above 80, chasing breakouts carries elevated mean-reversion risk.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <TrendingUp className="mt-0.5 h-5 w-5 shrink-0 text-[#009E04] dark:text-[#00C805]" />
                <div>
                  <p className="font-semibold">5-Day Rising Trend</p>
                  <p className="text-theme-muted">Momentum steadily improving across major index constituents.</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="rh-surface-panel mt-8 overflow-hidden">
          <div className="border-b border-theme-border px-6 py-4">
            <h2 className="flex items-center gap-2 font-semibold">
              <BarChart2 className="h-4 w-4 text-[#009E04] dark:text-[#CCFF00]" /> Contributing Indicators
            </h2>
          </div>
          <div className="divide-y divide-theme-border">
            {indicators.map((ind) => (
              <div key={ind.name} className="flex flex-wrap items-center justify-between gap-4 px-6 py-4">
                <div className="min-w-[220px] flex-1">
                  <p className="font-semibold">{ind.name}</p>
                  <p className="text-xs text-theme-muted">{ind.desc}</p>
                </div>
                <div className="text-right">
                  <p className="rh-mono font-semibold">{ind.value}</p>
                  <p className={`text-xs font-semibold ${ind.signal === 'Greed' ? 'text-[#009E04] dark:text-[#00C805]' : 'text-theme-muted'}`}>
                    {ind.signal}
                  </p>
                </div>
                <div className="w-32">
                  <div className="h-2 overflow-hidden rounded-full bg-theme-soft">
                    <div className="h-full rounded-full bg-[#00C805]" style={{ width: `${ind.score}%` }} />
                  </div>
                  <p className="rh-mono mt-1 text-right text-[11px] text-theme-muted">{ind.score}/100</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
