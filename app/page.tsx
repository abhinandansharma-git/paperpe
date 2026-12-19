'use client';

import Link from 'next/link';
import { motion, useInView, animate, useScroll, AnimatePresence } from 'framer-motion';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowUpRight, Check, ShieldCheck } from 'lucide-react';
import JsonLd from '@/components/JsonLd';
import {
  HOME_COMPARISON_ROWS,
  HOME_FAQS,
  buildFaqSchema,
  buildHomeSoftwareSchema,
} from '@/lib/seo/schemas';

const EASE = [0.16, 1, 0.3, 1] as const;

const TICKERS = [
  { sym: 'NIFTY 50', px: '24,352.40', chg: '+0.84%', up: true },
  { sym: 'BANKNIFTY', px: '52,180.15', chg: '−0.42%', up: false },
  { sym: 'FINNIFTY', px: '23,640.80', chg: '+0.61%', up: true },
  { sym: 'GOLDM', px: '78,450.00', chg: '+1.20%', up: true },
  { sym: 'SILVERM', px: '89,200.00', chg: '−0.78%', up: false },
  { sym: 'CRUDEOILM', px: '6,890.00', chg: '+3.50%', up: true },
  { sym: 'INDIA VIX', px: '13.84', chg: '−2.15%', up: true },
];

const HERO_SERIES: Record<string, { value: number; pnl: number; pct: string; path: string; area: string }> = {
  '1D': {
    value: 1012680,
    pnl: 12680,
    pct: '+1.27% today',
    path: 'M0 78 C45 74, 82 60, 125 62 C168 64, 210 38, 255 34 C300 30, 345 18, 400 10',
    area: 'M0 78 C45 74, 82 60, 125 62 C168 64, 210 38, 255 34 C300 30, 345 18, 400 10 V100 H0 Z',
  },
  '1W': {
    value: 1038450,
    pnl: 38450,
    pct: '+3.85% past week',
    path: 'M0 84 C55 82, 95 66, 145 55 C195 44, 235 52, 285 30 C335 12, 370 16, 400 8',
    area: 'M0 84 C55 82, 95 66, 145 55 C195 44, 235 52, 285 30 C335 12, 370 16, 400 8 V100 H0 Z',
  },
  '1M': {
    value: 1094200,
    pnl: 94200,
    pct: '+9.42% past month',
    path: 'M0 88 C65 76, 110 78, 165 56 C220 34, 260 40, 315 22 C355 10, 382 11, 400 6',
    area: 'M0 88 C65 76, 110 78, 165 56 C220 34, 260 40, 315 22 C355 10, 382 11, 400 6 V100 H0 Z',
  },
  '3M': {
    value: 1184900,
    pnl: 184900,
    pct: '+18.49% past 3M',
    path: 'M0 90 C60 88, 105 70, 155 64 C205 58, 255 34, 305 24 C350 15, 378 9, 400 4',
    area: 'M0 90 C60 88, 105 70, 155 64 C205 58, 255 34, 305 24 C350 15, 378 9, 400 4 V100 H0 Z',
  },
};

const CHAPTERS = [
  {
    id: 'portfolio',
    kicker: 'Virtual Book',
    title: 'A live-grade book. Zero rupees at risk.',
    body: 'Begin with ₹10,00,000 in virtual capital. Watch margin utilization, equity curve, and intraday MTM move with realistic contract sizing before you ever fund a live broker.',
  },
  {
    id: 'positions',
    kicker: 'Open Positions',
    title: 'Real lots. Real Indian contracts.',
    body: 'Simulate NSE index F&O, all 218 NSE stock futures and options, and MCX GOLD, SILVER, CRUDEOIL, NATURALGAS plus minis. Lot sizes, expiries, tick values, and margin rules match the market you trade.',
  },
  {
    id: 'journal',
    kicker: 'Performance Journal',
    title: 'Let your win rate decide when you go live.',
    body: 'Every simulated entry logs to your performance ledger. Review profit factor, expectancy, and session-by-session discipline so readiness is measurable.',
  },
];

const HOLDINGS = [
  { name: 'NIFTY', px: '24,352.40', chg: '+0.84%', up: true },
  { name: 'BANKNIFTY', px: '52,180.15', chg: '−0.42%', up: false },
  { name: 'GOLDM', px: '78,450.00', chg: '+1.20%', up: true },
  { name: 'CRUDEOILM', px: '6,890.00', chg: '+3.50%', up: true },
];

const POSITIONS = [
  { name: 'NIFTY 24NOV FUT', side: 'BUY · 1 lot', meta: 'Entry 24,180 · LTP 24,352', pnl: '+₹12,900', up: true, fill: '78%' },
  { name: 'BANKNIFTY PE', side: 'SELL · 1 lot', meta: 'Entry 240 · LTP 184', pnl: '+₹1,960', up: true, fill: '62%' },
  { name: 'GOLDM DEC', side: 'BUY · 1 lot', meta: 'Entry 77,620 · LTP 78,450', pnl: '+₹8,300', up: true, fill: '84%' },
  { name: 'CRUDEOILM', side: 'BUY · 1 lot', meta: 'Entry 6,940 · LTP 6,890', pnl: '−₹500', up: false, fill: '30%' },
];

const JOURNAL_ROWS = [
  { when: '09:24', name: 'NIFTY', note: 'ORB long closed', pnl: '+₹3,840', up: true },
  { when: '10:06', name: 'GOLDM', note: 'Breakout long', pnl: '+₹4,210', up: true },
  { when: '11:18', name: 'BANKNIFTY', note: 'SL triggered', pnl: '−₹1,180', up: false },
  { when: '13:42', name: 'CRUDEOILM', note: 'VWAP reclaim', pnl: '+₹2,640', up: true },
  { when: '14:55', name: 'SILVERM', note: 'Mean reversion', pnl: '+₹1,920', up: true },
];

const INSTRUMENTS = [
  { name: 'NIFTY', market: 'NSE Weekly F&O', lot: '65 qty / lot', note: 'India’s benchmark index futures and weekly options. Master strike selection, slippage, and theta without blowing capital.' },
  { name: 'BANKNIFTY', market: 'NSE F&O', lot: '30 qty / lot', note: 'High-beta banking index. Practice strict stop-losses and position sizing in fast-moving expiry sessions.' },
  { name: 'RELIANCE', market: 'NSE Stock Options', lot: '500 qty / lot', note: 'Monthly stock futures and options across the full NSE F&O list, including RELIANCE, HDFCBANK, BAJAJ-AUTO, and TMPV. Practice lot size, strike step, and expiry without using real capital.' },
  { name: 'GOLDM', market: 'MCX', lot: '100 gm', note: 'Gold Mini futures. Study evening global macro reactions and USD/INR correlations risk-free.' },
  { name: 'SILVERM', market: 'MCX', lot: '5 kg', note: 'Silver Mini contracts with sharp intraday swings. Build patience and risk control on paper first.' },
  { name: 'CRUDEOILM', market: 'MCX', lot: '10 bbl', note: 'Crude Oil Mini. Test US inventory session volatility from 6:30 PM to 11:30 PM IST safely.' },
];

const INDICATORS = [
  {
    name: 'ARIA SUPREME',
    price: '₹2,999',
    original: '₹5,999',
    badge: 'FLAGSHIP',
    detail: 'Seven-module TradingView suite: 0–100 conviction score, smart money flow, regime detection, and Indian session awareness.',
  },
  {
    name: 'OI Pulse',
    price: '₹999',
    original: '₹1,999',
    badge: 'POPULAR',
    detail: 'Track institutional Open Interest buildup, live Put-Call Ratio shifts, and option-writer pain zones directly on your chart.',
  },
  {
    name: 'Fear & Greed Meter',
    price: '₹499',
    original: '₹999',
    badge: 'STARTER',
    detail: 'Session-aware market sentiment oscillator calibrated to catch stretched extremes before violent reversals.',
  },
  {
    name: 'Smart S/R',
    price: '₹999',
    original: '₹1,999',
    badge: 'ESSENTIAL',
    detail: 'Dynamic institutional support and resistance levels ranked by strength score across any timeframe.',
  },
];

const TOOLS = [
  { name: 'Option Greeks & BSM', href: '/calculator', tag: 'Pricing', detail: 'Black-Scholes fair value, Delta, Gamma, Theta, Vega, and payoff levels.' },
  { name: 'Position Size', href: '/tools/position-size', tag: 'Risk', detail: 'Calculate exact lots from your capital, stop-loss points, and 1–2% max risk.' },
  { name: 'Brokerage Compare', href: '/tools/brokerage', tag: 'Costs', detail: 'Compare Zerodha, Dhan, Groww, Angel One, and Upstox with STT, GST & stamp duty.' },
  { name: 'Margin Calculator', href: '/tools/margin', tag: 'Margin', detail: 'Estimate SPAN + exposure margin for NSE Index F&O and MCX commodities.' },
  { name: 'Max Pain & OI', href: '/max-pain', tag: 'Live NSE', detail: 'Identify expiry pin zones directly from NSE option chain open interest.' },
  { name: 'PCR Tracker', href: '/pcr', tag: 'Sentiment', detail: 'Monitor Put-Call Ratio extremes and intraday institutional option buildup.' },
];

const STEPS = [
  { step: '01', title: 'Open a free practice book', desc: 'Choose a sign-in method and open your free account. Receive ₹10,00,000 virtual capital instantly — zero KYC, zero PAN required.' },
  { step: '02', title: 'Trade NSE & MCX contracts', desc: 'Practice NIFTY, BANKNIFTY, FINNIFTY, MIDCPNIFTY, the full NSE F&O stock list, MCX GOLD/SILVER/CRUDE/NATURALGAS, and NSE cash equities alongside live-style charts and option tools.' },
  { step: '03', title: 'Prove your edge on paper', desc: 'Use our calculators, indicators, and trade journal to verify consistency before risking a single real rupee.' },
];

function CountUp({ to, className }: { to: number; className?: string }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-40px' });
  const [value, setValue] = useState(to);

  useEffect(() => {
    if (!isInView) return;
    const controls = animate(Math.round(to * 0.88), to, {
      duration: 1.4,
      ease: EASE,
      onUpdate: (v) => setValue(Math.round(v)),
    });
    return () => controls.stop();
  }, [isInView, to]);

  return (
    <span ref={ref} className={className}>
      {value.toLocaleString('en-IN')}
    </span>
  );
}

function Reveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.65, delay, ease: EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function PhoneStatus() {
  return (
    <div className="flex items-center justify-between text-[10px] font-medium text-[#5c625a] dark:text-neutral-400">
      <span className="rh-mono">09:21 IST</span>
      <span className="rounded-full bg-[#0d0f0d] px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black">
        Virtual
      </span>
    </div>
  );
}

function PortfolioScreen() {
  return (
    <div className="flex h-full flex-col bg-white px-4 pb-5 pt-9 text-left text-[#0d0f0d] dark:bg-[#0B0D0B] dark:text-white">
      <PhoneStatus />
      <p className="mt-4 text-[10px] uppercase tracking-[0.16em] text-[#5c625a] dark:text-neutral-400">Portfolio value</p>
      <p className="rh-mono mt-1 text-[27px] font-semibold leading-none tracking-tight">₹10,12,680</p>
      <p className="rh-mono mt-1.5 text-xs font-semibold text-[#009E04] dark:text-[#00C805]">+₹12,680 (1.27%) today</p>
      <svg viewBox="0 0 260 86" className="mt-3 h-[86px] w-full">
        <defs>
          <linearGradient id="phoneFillTheme" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#00C805" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#00C805" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d="M0 62 C28 60, 46 48, 72 50 C104 52, 118 28, 150 30 C178 32, 196 18, 222 16 C236 15, 248 12, 260 8 V86 H0 Z" fill="url(#phoneFillTheme)" />
        <path d="M0 62 C28 60, 46 48, 72 50 C104 52, 118 28, 150 30 C178 32, 196 18, 222 16 C236 15, 248 12, 260 8" fill="none" stroke="#00C805" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="260" cy="8" r="3.8" fill="#009E04" stroke="#ffffff" strokeWidth="1.5" className="dark:fill-[#CCFF00] dark:stroke-[#0d0f0d]" />
      </svg>
      <div className="mt-2 grid grid-cols-4 gap-1">
        {['1D', '1W', '1M', '3M'].map((label, i) => (
          <span
            key={label}
            className={`rh-mono rounded-full py-1 text-center text-[10px] font-semibold ${
              i === 0
                ? 'bg-[#0d0f0d] text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black'
                : 'bg-[#f4f6f1] text-[#464c44] dark:bg-white/5 dark:text-neutral-400'
            }`}
          >
            {label}
          </span>
        ))}
      </div>
      <div className="mt-3 flex-1 space-y-1.5">
        {HOLDINGS.map((row) => (
          <div
            key={row.name}
            className="flex items-center justify-between rounded-xl border border-[#dde1d7] bg-[#f4f6f1] px-2.5 py-2 dark:border-white/10 dark:bg-white/[0.04]"
          >
            <div>
              <p className="text-xs font-semibold">{row.name}</p>
              <p className="rh-mono text-[10px] text-[#5c625a] dark:text-neutral-400">₹{row.px}</p>
            </div>
            <span className={`rh-mono text-[11px] font-semibold ${row.up ? 'text-[#009E04] dark:text-[#00C805]' : 'text-[#e04400] dark:text-[#FF5000]'}`}>
              {row.chg}
            </span>
          </div>
        ))}
      </div>
      <div className="mt-3 flex items-center justify-between rounded-2xl border border-[#dde1d7] bg-[#f4f6f1] px-3 py-2.5 dark:border-white/10 dark:bg-[#141714]">
        <div>
          <p className="text-[10px] text-[#5c625a] dark:text-neutral-400">Buying power</p>
          <p className="rh-mono text-sm font-semibold">₹4,62,110</p>
        </div>
        <div className="text-right">
          <p className="text-[10px] text-[#5c625a] dark:text-neutral-400">Used margin</p>
          <p className="rh-mono text-sm font-semibold text-[#008f04] dark:text-[#CCFF00]">54%</p>
        </div>
      </div>
    </div>
  );
}

function PositionsScreen() {
  return (
    <div className="flex h-full flex-col bg-white px-4 pb-5 pt-9 text-left text-[#0d0f0d] dark:bg-[#0B0D0B] dark:text-white">
      <PhoneStatus />
      <div className="mt-4 flex items-end justify-between">
        <div>
          <p className="text-sm font-semibold">Open positions</p>
          <p className="text-[10px] text-[#5c625a] dark:text-neutral-400">4 contracts · simulated</p>
        </div>
        <p className="rh-mono text-xs font-semibold text-[#009E04] dark:text-[#00C805]">+₹22,660</p>
      </div>
      <div className="mt-3">
        <div className="mb-1 flex justify-between text-[10px] text-[#5c625a] dark:text-neutral-400">
          <span>Margin utilized</span>
          <span className="rh-mono font-semibold text-[#0d0f0d] dark:text-white">₹5,25,340</span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-[#e6e9e1] dark:bg-white/10">
          <div className="h-full w-[54%] rounded-full bg-[#00C805] dark:bg-[#CCFF00]" />
        </div>
      </div>
      <div className="mt-3 flex-1 space-y-2">
        {POSITIONS.map((row) => (
          <div
            key={row.name}
            className="rounded-2xl border border-[#dde1d7] bg-[#f4f6f1] px-3 py-2.5 dark:border-white/10 dark:bg-white/[0.04]"
          >
            <div className="flex items-start justify-between gap-2">
              <p className="text-xs font-semibold leading-4">{row.name}</p>
              <p className={`rh-mono text-xs font-semibold ${row.up ? 'text-[#009E04] dark:text-[#00C805]' : 'text-[#e04400] dark:text-[#FF5000]'}`}>{row.pnl}</p>
            </div>
            <div className="mt-1 flex justify-between text-[10px] text-[#5c625a] dark:text-neutral-400">
              <span>{row.side}</span>
              <span className="rh-mono">{row.meta}</span>
            </div>
            <div className="mt-2 h-1 overflow-hidden rounded-full bg-[#e2e5dd] dark:bg-white/10">
              <div className={`h-full rounded-full ${row.up ? 'bg-[#00C805]' : 'bg-[#FF5000]'}`} style={{ width: row.fill }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function JournalScreen() {
  return (
    <div className="flex h-full flex-col bg-white px-4 pb-5 pt-9 text-left text-[#0d0f0d] dark:bg-[#0B0D0B] dark:text-white">
      <PhoneStatus />
      <p className="mt-4 text-sm font-semibold">Performance</p>
      <div className="mt-3 flex items-center gap-4">
        <div className="relative h-[72px] w-[72px] shrink-0">
          <svg viewBox="0 0 72 72" className="h-full w-full -rotate-90">
            <circle cx="36" cy="36" r="28" fill="none" stroke="rgba(128,128,128,0.18)" strokeWidth="7" />
            <circle cx="36" cy="36" r="28" fill="none" stroke="#00C805" strokeWidth="7" strokeLinecap="round" strokeDasharray="176" strokeDashoffset="56" />
          </svg>
          <span className="rh-mono absolute inset-0 flex items-center justify-center text-sm font-semibold">68%</span>
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-wider text-[#5c625a] dark:text-neutral-400">Win rate · sample</p>
          <p className="text-sm font-semibold">84 of 124 trades</p>
          <p className="rh-mono mt-1 text-[11px] font-semibold text-[#008f04] dark:text-[#CCFF00]">Profit factor 1.82</p>
        </div>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {[
          ['Avg win', '+₹2,140'],
          ['Avg loss', '−₹980'],
          ['Best day', '+₹8,420'],
          ['Worst day', '−₹3,160'],
        ].map(([label, value]) => (
          <div key={label} className="rounded-xl border border-[#dde1d7] bg-[#f4f6f1] px-2.5 py-2 dark:border-white/10 dark:bg-white/[0.04]">
            <p className="text-[10px] text-[#5c625a] dark:text-neutral-400">{label}</p>
            <p className="rh-mono text-xs font-semibold">{value}</p>
          </div>
        ))}
      </div>
      <p className="mb-1.5 mt-3 text-[10px] uppercase tracking-wider text-[#5c625a] dark:text-neutral-400">Session log</p>
      <div className="flex-1 space-y-1.5">
        {JOURNAL_ROWS.map((row) => (
          <div key={row.when + row.name} className="flex items-center justify-between border-b border-[#dde1d7] pb-1.5 last:border-none dark:border-white/5">
            <div>
              <p className="text-xs font-semibold">{row.name}</p>
              <p className="text-[10px] text-[#5c625a] dark:text-neutral-400">{row.when} · {row.note}</p>
            </div>
            <span className={`rh-mono text-[11px] font-semibold ${row.up ? 'text-[#009E04] dark:text-[#00C805]' : 'text-[#e04400] dark:text-[#FF5000]'}`}>{row.pnl}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

const screens = [
  { id: 'portfolio', content: <PortfolioScreen /> },
  { id: 'positions', content: <PositionsScreen /> },
  { id: 'journal', content: <JournalScreen /> },
];

function StickyStory() {
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });
  const [active, setActive] = useState(0);

  useEffect(() => {
    return scrollYProgress.on('change', (v) => {
      if (v < 0.33) setActive(0);
      else if (v < 0.66) setActive(1);
      else setActive(2);
    });
  }, [scrollYProgress]);

  const chapter = CHAPTERS[active];

  return (
    <section ref={containerRef} className="relative border-y border-theme-border bg-theme-bg text-theme-ink lg:h-[250vh]">
      <div className="py-20 lg:sticky lg:top-[4.5rem] lg:flex lg:h-[calc(100vh-4.5rem)] lg:items-center lg:py-0">
        <div className="mx-auto grid w-full max-w-7xl items-center gap-12 px-6 lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            <div className="mb-8 flex flex-wrap gap-2">
              {CHAPTERS.map((item, i) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActive(i)}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] transition-all ${
                    i === active
                      ? 'bg-[#0d0f0d] text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black'
                      : 'border border-theme-border bg-theme-soft text-theme-muted hover:text-theme-ink'
                  }`}
                >
                  0{i + 1} · {item.kicker}
                </button>
              ))}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={chapter.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ duration: 0.45, ease: EASE }}
              >
                <p className="rh-kicker">{chapter.kicker}</p>
                <h2 className="rh-serif mt-4 max-w-xl text-4xl font-normal leading-[1.02] text-theme-ink md:text-5xl lg:text-[3.5rem]">
                  {chapter.title}
                </h2>
                <p className="mt-5 max-w-lg text-[17px] leading-7 text-theme-muted">
                  {chapter.body}
                </p>
              </motion.div>
            </AnimatePresence>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link href="/signup" className="rh-pill-dark">
                Open free practice book
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link href="/charts" className="rh-pill-outline-light">
                Launch chart terminal
              </Link>
            </div>
          </div>

          <div className="relative mx-auto h-[630px] w-[310px] [perspective:1600px]">
            <motion.div
              animate={{ rotateY: active === 0 ? -12 : active === 1 ? -4 : 10, rotateX: 5 }}
              transition={{ type: 'spring', stiffness: 52, damping: 18 }}
              className="relative h-full w-full"
              style={{ transformStyle: 'preserve-3d' }}
            >
              <div
                className="absolute left-5 top-5 h-[610px] w-[290px] rounded-[2.9rem] bg-black/15 dark:bg-white/10"
                style={{ transform: 'translateZ(-28px)' }}
              />
              <div className="relative h-[610px] w-[290px] overflow-hidden rounded-[2.7rem] border-[9px] border-[#1c201c] bg-theme-bg shadow-[0_32px_80px_-24px_rgba(0,0,0,0.45)]">
                <div className="absolute left-1/2 top-2.5 z-10 h-[18px] w-[92px] -translate-x-1/2 rounded-full bg-black" />
                <AnimatePresence mode="wait">
                  <motion.div
                    key={screens[active].id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.45, ease: EASE }}
                    className="h-full"
                  >
                    {screens[active].content}
                  </motion.div>
                </AnimatePresence>
                <div className="absolute bottom-2 left-1/2 z-10 h-1 w-24 -translate-x-1/2 rounded-full bg-neutral-400/50" />
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}

function FaqList() {
  const [open, setOpen] = useState(0);
  return (
    <div className="divide-y divide-theme-border border-y border-theme-border">
      {HOME_FAQS.map((item, i) => {
        const isOpen = open === i;
        return (
          <button
            key={item.q}
            type="button"
            onClick={() => setOpen(isOpen ? -1 : i)}
            aria-expanded={isOpen}
            className="block w-full py-6 text-left transition-colors"
          >
            <span className="flex items-center justify-between gap-6 text-lg font-medium text-theme-ink">
              {item.q}
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-theme-border text-sm text-theme-muted">
                {isOpen ? '−' : '+'}
              </span>
            </span>
            <span
              className={
                isOpen
                  ? 'mt-3 block max-w-2xl text-[15px] leading-7 text-theme-muted'
                  : 'sr-only'
              }
            >
              {item.a}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export default function PaperPeHome() {
  const [range, setRange] = useState<'1D' | '1W' | '1M' | '3M'>('1D');
  const activeSeries = HERO_SERIES[range];

  return (
    <main className="bg-theme-bg text-theme-ink">
      <JsonLd data={buildHomeSoftwareSchema()} />
      <JsonLd data={buildFaqSchema(HOME_FAQS)} />
      {/* Illustrative prices */}
      <div data-nosnippet="" aria-hidden="true" className="overflow-hidden border-b border-theme-border bg-theme-soft py-2.5 text-xs">
        <motion.div
          animate={{ x: ['0%', '-50%'] }}
          transition={{ duration: 36, repeat: Infinity, ease: 'linear' }}
          className="flex w-max items-center gap-8 whitespace-nowrap"
        >
          {[...TICKERS, ...TICKERS, ...TICKERS].map((t, idx) => (
            <div key={`${t.sym}-${idx}`} className="flex items-center gap-2.5">
              <span className="font-semibold tracking-wide text-theme-ink">{t.sym}</span>
              <span className="rh-mono text-theme-muted">{t.px}</span>
              <span className={`rh-mono font-semibold ${t.up ? 'text-[#009E04] dark:text-[#00C805]' : 'text-[#e04400] dark:text-[#FF5000]'}`}>
                {t.chg}
              </span>
              <span className="text-theme-border">·</span>
            </div>
          ))}
        </motion.div>
      </div>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-theme-bg text-theme-ink">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(0,158,4,0.07),transparent_52%),radial-gradient(ellipse_at_bottom_left,rgba(0,200,5,0.05),transparent_48%)] dark:bg-[radial-gradient(ellipse_at_top_right,rgba(204,255,0,0.16),transparent_52%),radial-gradient(ellipse_at_bottom_left,rgba(0,200,5,0.08),transparent_48%)]" />
        <div className="pointer-events-none absolute inset-0 bg-dots-dark opacity-40" />

        <div className="relative mx-auto max-w-7xl px-6 py-20 md:py-28 lg:py-32">
          <div className="grid items-center gap-14 lg:grid-cols-[1.1fr_0.9fr]">
            <motion.div
              initial={false}
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-[#0d0f0d] bg-[#0d0f0d] px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#CCFF00] dark:border-[#CCFF00]/30 dark:bg-[#CCFF00]/15 dark:text-[#CCFF00]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#CCFF00]" />
                Indian markets simulator
              </div>

              <h1 className="rh-serif mt-6 text-5xl font-normal leading-[0.95] text-theme-ink sm:text-6xl lg:text-[4.85rem]">
                Paper trading that feels like a real broker desk.
              </h1>

              <p className="mt-6 max-w-lg text-[17px] leading-7 text-theme-muted">
                Start free paper trading with a full Groww/Dhan-style terminal and one ₹10,00,000 book. Premium ₹399/month adds AI Coach diagnosis, weekly digest, and refill after a wipeout. Pine Scripts stay a separate catalog.
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-4">
                <Link href="/trade" className="rh-pill-dark">
                  Start free paper trading
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
                <Link href="/pricing" className="rh-pill-outline-light">
                  Premium ₹399/month · AI Coach
                </Link>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-theme-muted">
                <span className="flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5 text-[#009E04] dark:text-[#CCFF00]" /> Free ₹10L virtual account
                </span>
                <span className="flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5 text-[#009E04] dark:text-[#CCFF00]" /> No KYC or demat needed
                </span>
                <span className="flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5 text-[#009E04] dark:text-[#CCFF00]" /> 22+ free F&amp;O &amp; MCX calculators
                </span>
              </div>
            </motion.div>

            {/* Interactive Portfolio Simulation Card */}
            <motion.div
              initial={{ opacity: 0, y: 36 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.95, delay: 0.12, ease: EASE }}
              className="relative"
            >
              <div className="relative rounded-[2rem] border border-theme-border bg-theme-card p-7 shadow-[0_28px_80px_-28px_rgba(0,0,0,0.22)] dark:shadow-[0_32px_90px_-24px_rgba(0,0,0,0.9)] md:p-8">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-theme-muted">
                      Simulated Portfolio
                    </p>
                    <p className="rh-mono mt-2 text-4xl font-semibold tracking-tight text-theme-ink md:text-[2.75rem]">
                      ₹<CountUp to={activeSeries.value} />
                    </p>
                    <p className="rh-mono mt-1.5 text-sm font-semibold text-[#009E04] dark:text-[#00C805]">
                      +₹{activeSeries.pnl.toLocaleString('en-IN')} ({activeSeries.pct})
                    </p>
                  </div>
                  <span className="rounded-full bg-[#0d0f0d] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#CCFF00] dark:border dark:border-[#CCFF00]/30 dark:bg-[#CCFF00]/10">
                    Virtual Book
                  </span>
                </div>

                <div className="mt-7 h-32">
                  <svg viewBox="0 0 400 100" className="h-full w-full overflow-visible">
                    <defs>
                      <linearGradient id="heroCurveGlow" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#00C805" stopOpacity="0.32" />
                        <stop offset="100%" stopColor="#00C805" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    <motion.path
                      key={`area-${range}`}
                      d={activeSeries.area}
                      fill="url(#heroCurveGlow)"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.5 }}
                    />
                    <motion.path
                      key={`line-${range}`}
                      d={activeSeries.path}
                      fill="none"
                      stroke="#00C805"
                      strokeWidth="2.8"
                      strokeLinecap="round"
                      initial={{ pathLength: 0.3, opacity: 0.6 }}
                      animate={{ pathLength: 1, opacity: 1 }}
                      transition={{ duration: 0.7, ease: EASE }}
                    />
                    <circle cx="400" cy={range === '1D' ? 10 : range === '1W' ? 8 : range === '1M' ? 6 : 4} r="4.5" fill="#009E04" stroke="#ffffff" strokeWidth="1.5" className="dark:fill-[#CCFF00] dark:stroke-[#0d0f0d]" />
                  </svg>
                </div>

                <div className="mt-4 flex items-center justify-between border-b border-theme-border pb-5">
                  <div className="flex gap-1.5">
                    {(['1D', '1W', '1M', '3M'] as const).map((tf) => (
                      <button
                        key={tf}
                        type="button"
                        onClick={() => setRange(tf)}
                        className={`rh-mono rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                          range === tf
                            ? 'bg-[#0d0f0d] text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black'
                            : 'bg-theme-soft text-theme-muted hover:text-theme-ink'
                        }`}
                      >
                        {tf}
                      </button>
                    ))}
                  </div>
                  <Link href="/charts" className="text-xs font-semibold text-[#008f04] hover:underline dark:text-[#CCFF00]">
                    Open full chart →
                  </Link>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3">
                  <div className="rounded-2xl border border-theme-border bg-theme-soft px-4 py-3">
                    <p className="text-[11px] uppercase tracking-[0.14em] text-theme-muted">NIFTY 24NOV</p>
                    <p className="rh-mono mt-1 text-base font-semibold text-[#009E04] dark:text-[#00C805]">+₹12,900</p>
                  </div>
                  <div className="rounded-2xl border border-theme-border bg-theme-soft px-4 py-3">
                    <p className="text-[11px] uppercase tracking-[0.14em] text-theme-muted">GOLDM DEC</p>
                    <p className="rh-mono mt-1 text-base font-semibold text-[#009E04] dark:text-[#00C805]">+₹8,300</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Metrics Strip */}
      <section className="border-y border-theme-border bg-theme-soft py-14">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-6 md:grid-cols-4">
          {[
            { value: '₹10L', label: 'Virtual starting capital' },
            { value: 'NSE + MCX', label: 'Index F&O and commodities' },
            { value: '4', label: 'TradingView indicators' },
            { value: '22+', label: 'Free option, margin & tax tools' },
          ].map((stat) => (
            <div key={stat.label}>
              <p className="rh-mono text-3xl font-semibold tracking-tight text-[#0d0f0d] dark:text-[#CCFF00] md:text-4xl">
                {stat.value}
              </p>
              <p className="mt-2 text-sm text-theme-muted">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Sticky Editorial Device Showcase */}
      <StickyStory />

      {/* Markets Grid */}
      <section className="bg-theme-soft py-24 md:py-28">
        <div className="mx-auto max-w-7xl px-6">
          <Reveal>
            <p className="rh-kicker">What We Offer</p>
            <h2 className="rh-serif mt-4 max-w-2xl text-4xl font-normal leading-[1.03] text-theme-ink md:text-5xl">
              The contracts Indian traders actually trade.
            </h2>
            <p className="mt-4 max-w-xl text-[17px] leading-7 text-theme-muted">
              Practice exact lot sizes, margin rules, and intraday volatility before risking real capital.
            </p>
          </Reveal>

          <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {INSTRUMENTS.map((item, i) => (
              <Reveal key={item.name} delay={i * 0.04}>
                <div className="rh-card-light flex h-full flex-col justify-between p-7">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="rh-kicker">{item.market}</span>
                      <span className="rh-mono rounded-full bg-theme-soft px-2.5 py-1 text-[11px] font-medium text-theme-muted">
                        {item.lot}
                      </span>
                    </div>
                    <h3 className="rh-serif mt-4 text-3xl font-normal text-theme-ink">
                      {item.name}
                    </h3>
                    <p className="mt-3 text-sm leading-6 text-theme-muted">{item.note}</p>
                  </div>
                  <Link
                    href="/options"
                    className="mt-6 inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.14em] text-theme-ink hover:text-[#008f04] dark:hover:text-[#CCFF00]"
                  >
                    Inspect contract <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </Reveal>
            ))}

            <Reveal delay={0.2}>
              <Link
                href="/signup"
                className="flex h-full flex-col justify-between rounded-3xl border border-[#0d0f0d] bg-[#0d0f0d] p-7 text-white transition-all duration-300 hover:-translate-y-0.5 dark:border-[#CCFF00]/40 dark:bg-[#141714]"
              >
                <span className="inline-flex w-fit rounded-full bg-[#CCFF00] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-black">
                  Practice Book
                </span>
                <div className="mt-10">
                  <h3 className="rh-serif text-3xl font-normal text-white">
                    Open your free ₹10L book.
                  </h3>
                  <p className="mt-3 text-sm leading-6 text-neutral-300">
                    Test strategies in real market hours and track every win and loss automatically.
                  </p>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#CCFF00]">
                    Get started <ArrowUpRight className="h-4 w-4" />
                  </span>
                </div>
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* TradingView Indicators Showcase */}
      <section className="border-y border-theme-border bg-theme-bg py-24 md:py-32">
        <div className="mx-auto max-w-7xl px-6">
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <Reveal>
              <p className="rh-kicker">Pine Scripts · separate from Premium</p>
              <h2 className="rh-serif mt-4 max-w-2xl text-4xl font-normal leading-[1.02] text-theme-ink md:text-5xl lg:text-6xl">
                TradingView indicators built for the Indian session.
              </h2>
              <p className="mt-4 max-w-xl text-[17px] leading-7 text-theme-muted">
                One-time purchase. Works on free TradingView accounts across NIFTY, BANKNIFTY, stocks, and MCX.
              </p>
            </Reveal>

            <Reveal>
              <Link
                href="/indicators"
                className="flex items-center gap-6 rounded-3xl border border-[#0d0f0d] bg-[#0d0f0d] px-6 py-5 text-white transition-transform hover:-translate-y-0.5 dark:border-[#CCFF00]/40 dark:bg-[#141714]"
              >
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#CCFF00]">
                    Complete Bundle · Save ₹4,997
                  </span>
                  <p className="mt-1 text-lg font-semibold text-white">All 4 Indicators</p>
                </div>
                <div className="text-right">
                  <p className="rh-mono text-xs text-neutral-400 line-through">₹8,996</p>
                  <p className="rh-mono text-2xl font-semibold text-[#CCFF00]">₹3,999</p>
                </div>
              </Link>
            </Reveal>
          </div>

          <div className="mt-12 grid gap-4 md:grid-cols-2">
            {INDICATORS.map((item, idx) => (
              <Reveal key={item.name} delay={idx * 0.05}>
                <Link
                  href="/indicators"
                  className="rh-card-light flex h-full flex-col justify-between p-7"
                >
                  <div>
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <span className="inline-block rounded-full bg-[#0d0f0d] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#CCFF00] dark:bg-[#CCFF00]/15">
                          {item.badge}
                        </span>
                        <h3 className="rh-serif mt-3 text-3xl font-normal text-theme-ink">
                          {item.name}
                        </h3>
                      </div>
                      <div className="text-right">
                        <p className="rh-mono text-xs text-theme-muted line-through">{item.original}</p>
                        <p className="rh-mono text-2xl font-semibold text-theme-ink">{item.price}</p>
                      </div>
                    </div>
                    <p className="mt-4 text-sm leading-6 text-theme-muted">{item.detail}</p>
                  </div>
                  <div className="mt-6 flex items-center justify-between border-t border-theme-border pt-4 text-xs font-semibold text-[#008f04] dark:text-[#CCFF00]">
                    <span>Lifetime TradingView access</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Free Tools Grid */}
      <section className="bg-theme-soft py-24 md:py-28">
        <div className="mx-auto max-w-7xl px-6">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <Reveal>
              <p className="rh-kicker">Free Forever · No Login</p>
              <h2 className="rh-serif mt-4 text-4xl font-normal leading-[1.03] text-theme-ink md:text-5xl">
                Precision calculators before every trade.
              </h2>
              <p className="mt-4 max-w-xl text-[17px] leading-7 text-theme-muted">
                Calculate Black-Scholes Greeks, exact lot sizing, broker charges, margin, Max Pain, and PCR in seconds.
              </p>
            </Reveal>
            <Link href="/tools" className="rh-pill-outline-light w-fit">
              View all tools <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {TOOLS.map((tool, i) => (
              <Reveal key={tool.href} delay={i * 0.04}>
                <Link href={tool.href} className="rh-card-light flex h-full flex-col justify-between p-7">
                  <div>
                    <span className="rounded-full bg-theme-soft px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#008f04] dark:text-[#CCFF00]">
                      {tool.tag}
                    </span>
                    <h3 className="mt-4 text-xl font-semibold tracking-tight text-theme-ink">
                      {tool.name}
                    </h3>
                    <p className="mt-2.5 text-sm leading-6 text-theme-muted">{tool.detail}</p>
                  </div>
                  <span className="mt-6 inline-flex items-center gap-1 text-xs font-semibold text-theme-ink">
                    Open calculator <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Protection Guarantee & 3 Steps */}
      <section className="border-y border-theme-border bg-theme-bg py-24 md:py-28">
        <div className="mx-auto max-w-7xl px-6">
          <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
            <Reveal>
              <div className="inline-flex items-center gap-2 rounded-full border border-theme-border bg-theme-soft px-3.5 py-1.5 text-xs font-semibold text-[#008f04] dark:text-[#CCFF00]">
                <ShieldCheck className="h-4 w-4" /> Zero-Risk Simulation Promise
              </div>
              <h2 className="rh-serif mt-5 text-4xl font-normal leading-[1.03] text-theme-ink md:text-5xl">
                Start in minutes. Protect your real savings.
              </h2>
              <p className="mt-4 max-w-md text-[17px] leading-7 text-theme-muted">
                Your practice orders stay on PaperPe. We use delayed prices, simulations and replay data, so your results can differ from live trading. <Link href="/about" className="underline">See how pricing works</Link>.
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <Link href="/signup" className="rh-pill-dark">
                  Create free account
                </Link>
                <Link href="/blog/paper-trading-benefits" className="rh-pill-outline-light">
                  Read the paper trading guide
                </Link>
              </div>
            </Reveal>

            <div className="grid gap-4">
              {STEPS.map((item, i) => (
                <Reveal key={item.step} delay={i * 0.06}>
                  <div className="flex gap-5 rounded-3xl border border-theme-border bg-theme-soft p-6">
                    <span className="rh-mono flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0d0f0d] text-sm font-semibold text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black">
                      {item.step}
                    </span>
                    <div>
                      <h3 className="text-lg font-semibold text-theme-ink">{item.title}</h3>
                      <p className="mt-1.5 text-sm leading-6 text-theme-muted">{item.desc}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* AI Trading OS — 12 Modules */}
      <section className="border-b border-theme-border bg-theme-bg py-20 md:py-24">
        <div className="mx-auto max-w-7xl px-6">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="rh-kicker">AI Trading OS · 12 Live Modules</p>
              <h2 className="rh-serif mt-3 text-4xl font-normal leading-[1.03] text-theme-ink md:text-5xl">
                Charts + Paper Trading + AI Coach + Replay + Community.
              </h2>
            </div>
            <Link href="/trade" className="rh-pill-dark text-xs">
              Launch All Tools on /trade <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { title: '01 · AI Trading Coach', desc: 'Premium diagnosis after closed trades: weekday leaks, revenge, emotion vs P&L.', href: '/pricing' },
              { title: '02 · Fitbit Trade Journal', desc: 'Best weekday, setup win rate, max drawdown & hold time.', href: '/journal' },
              { title: '03 · Historical Replay Mode', desc: 'Step NIFTY, BANKNIFTY & GOLDM 5m candles with 1x–4x speed.', href: '/trade?mode=replay' },
              { title: '04 · Daily AI Challenge', desc: 'Morning discipline targets tracked live against today’s trades.', href: '/trade' },
              { title: '05 · Community Battles', desc: 'Equal ₹10L capital ranked by drawdown & consistency.', href: '/contests' },
              { title: '06 · Emotion Tracker', desc: 'Correlate Calm, Confident, Fearful, FOMO & Angry to P&L.', href: '/journal' },
              { title: '07 · Mistake Detector', desc: 'Flags missing SL, 4x R:R inversion, revenge & 9:15–9:30 chop.', href: '/trade' },
              { title: '08 · Click-Candle X-Ray', desc: 'Tap any chart candle to see liquidity sweeps & RSI divergence.', href: '/trade?mode=replay' },
              { title: '09 · Option Chain + Payoff', desc: '1-click CE/PE strikes with live SVG expiry payoff curve.', href: '/trade?panel=options' },
              { title: '10 · Discipline Scorecard PNG', desc: 'Shareable 1200×675 scorecard showing score, DD & win rate.', href: '/journal' },
              { title: '11 · Weekly Coach Digest', desc: 'Premium Sunday email behavior report. Telegram battles stay community-wide.', href: '/pricing' },
              { title: '12 · Personal Rule Lockout', desc: 'Hard-block 9:15–9:30 chop, revenge cooldowns & naked orders.', href: '/trade' },
            ].map((item) => (
              <Link
                key={item.title}
                href={item.href}
                className="rounded-2xl border border-theme-border bg-theme-soft p-5 transition hover:border-[#CCFF00]"
              >
                <p className="text-sm font-semibold text-theme-ink">{item.title}</p>
                <p className="mt-1.5 text-xs leading-relaxed text-theme-muted">{item.desc}</p>
                <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-[#008f04] dark:text-[#CCFF00]">
                  Open module <ArrowUpRight className="h-3 w-3" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Direct-Answer Comparison Matrix (AEO & GEO Extractable Table) */}
      <section className="border-t border-theme-border bg-theme-bg py-20 md:py-24">
        <div className="mx-auto max-w-6xl px-6">
          <p className="rh-kicker">India Comparison</p>
          <h2 className="rh-serif mt-3 text-3xl font-normal leading-[1.06] text-theme-ink md:text-5xl">
            How PaperPe compares for Indian F&amp;O &amp; MCX practice.
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-theme-muted md:text-base">
            Built for Indian retail beginners who want ₹0 permanent practice across weekly NIFTY options, monthly stock options, and MCX commodities with realistic brokerage, STT, slippage, and AI coaching before funding a live broker.
          </p>

          <div className="mt-8 overflow-x-auto rounded-2xl border border-theme-border">
            <table className="w-full min-w-[760px] text-left text-xs md:text-sm">
              <thead>
                <tr className="border-b border-theme-border bg-theme-soft text-[11px] font-semibold uppercase tracking-wider text-theme-muted">
                  <th className="px-4 py-3.5">Capability</th>
                  <th className="px-4 py-3.5 text-[#008f04] dark:text-[#CCFF00]">PaperPe</th>
                  <th className="px-4 py-3.5">Neostox</th>
                  <th className="px-4 py-3.5">TradingView Paper</th>
                  <th className="px-4 py-3.5">Sensibull</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-theme-border bg-theme-card">
                {HOME_COMPARISON_ROWS.map((row) => (
                  <tr key={row.capability} className="align-top">
                    <th scope="row" className="px-4 py-3.5 font-semibold text-theme-ink">
                      {row.capability}
                    </th>
                    <td className="px-4 py-3.5 font-medium text-theme-ink">{row.paperpe}</td>
                    <td className="px-4 py-3.5 text-theme-muted">{row.neostox}</td>
                    <td className="px-4 py-3.5 text-theme-muted">{row.tradingview}</td>
                    <td className="px-4 py-3.5 text-theme-muted">{row.sensibull}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="border-y border-theme-border bg-theme-soft px-6 py-12">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6">
          <div>
            <p className="rh-kicker">Learn in a minute</p>
            <h2 className="rh-serif mt-2 text-3xl">Watch a lesson. Try it with virtual funds.</h2>
            <p className="mt-2 text-sm text-theme-muted">Find short lessons on YouTube and Instagram, or get practice exercises on Telegram.</p>
          </div>
          <Link href="/connect" className="rh-pill-dark">Follow PaperPe</Link>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-theme-soft py-24 md:py-28">
        <div className="mx-auto max-w-4xl px-6">
          <p className="rh-kicker">Clarity</p>
          <h2 className="rh-serif mt-3 text-4xl font-normal leading-[1.02] text-theme-ink md:text-5xl">
            Frequently asked questions
          </h2>
          <div className="mt-10">
            <FaqList />
          </div>
        </div>
      </section>

      {/* Brand Manifesto CTA */}
      <section className="relative overflow-hidden bg-theme-bg px-6 py-28 text-center md:py-36">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(204,255,0,0.16),transparent_60%)]" />
        <div className="relative mx-auto max-w-4xl">
          <p className="rh-kicker">PaperPe · India</p>
          <h2 className="rh-serif mt-5 text-4xl font-normal leading-[0.98] text-theme-ink sm:text-5xl md:text-7xl">
            Learn the market before it charges you for the lesson.
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-[17px] leading-7 text-theme-muted">
            Build discipline on paper first. Move to a funded broker account only when your journal proves you’re ready.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link href="/signup" className="rh-pill-dark px-8 py-4 text-base">
              Start paper trading free
              <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link href="/learn" className="rh-pill-outline-light px-8 py-4 text-base">
              Explore learning center
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
