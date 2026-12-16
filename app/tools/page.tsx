'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { CALCULATOR_SUBDOMAINS, ROOT_DOMAIN, getSubdomainForPath } from '@/lib/seo/subdomains';
import PaperPeProofBand from '@/components/seo/PaperPeProofBand';
import JsonLd from '@/components/JsonLd';
import { buildBreadcrumbSchema } from '@/lib/seo/schemas';
import {
  Calculator,
  TrendingUp,
  BarChart3,
  Shield,
  ExternalLink,
  Sparkles,
  ArrowUpRight,
  Target,
  Gauge,
  Activity,
  Percent,
  Landmark,
  Home,
  Wallet,
  ShieldAlert,
  LineChart,
  Layers,
  Compass,
  Coins,
  FileSpreadsheet,
  Search,
} from 'lucide-react';

type ToolItem = {
  name: string;
  desc: string;
  href: string;
  icon: typeof Calculator;
  tag: string;
  group: 'F&O & Risk' | 'Wealth & Interest' | 'Tax & Compliance';
  features: string[];
};

const ourTools: ToolItem[] = [
  // Existing Core F&O + Live NSE Tools
  {
    name: 'Option Greeks & BSM Calculator',
    desc: 'Calculate option Greeks (Delta, Gamma, Theta, Vega), theoretical Black-Scholes price, P&L scenarios, and breakeven points.',
    href: '/calculator',
    icon: Calculator,
    tag: 'Options',
    group: 'F&O & Risk',
    features: ['Black-Scholes pricing', 'All 4 Greeks', 'Scenario matrix'],
  },
  {
    name: 'Position Size Calculator',
    desc: 'Calculate optimal lot size based on your account capital, stop loss, and 1–2% risk tolerance.',
    href: '/tools/position-size',
    icon: TrendingUp,
    tag: 'Risk',
    group: 'F&O & Risk',
    features: ['Risk-based sizing', 'Stop loss points', 'Max lots'],
  },
  {
    name: 'Brokerage & Tax Calculator',
    desc: 'Compare brokerage, STT, exchange fees, GST, and stamp duty across Zerodha, Dhan, Groww, Angel One, and Upstox.',
    href: '/tools/brokerage',
    icon: BarChart3,
    tag: 'Costs',
    group: 'Tax & Compliance',
    features: ['5 major brokers', 'F&O & Equity', 'Net P&L'],
  },
  {
    name: 'SPAN & Exposure Margin',
    desc: 'Estimate margin requirements for NIFTY, BANKNIFTY, SENSEX, and MCX gold/silver/crude contracts.',
    href: '/tools/margin',
    icon: Shield,
    tag: 'Margin',
    group: 'F&O & Risk',
    features: ['SPAN + Exposure', 'NSE Index & MCX', 'Leverage ratio'],
  },
  {
    name: 'Max Pain Calculator',
    desc: 'Live NSE option chain equilibrium strike where option buyers face maximum aggregate loss at expiry.',
    href: '/max-pain',
    icon: Target,
    tag: 'Live NSE',
    group: 'F&O & Risk',
    features: ['Live NSE feed', 'Call/Put OI bars', 'ATM distance'],
  },
  {
    name: 'PCR Tracker',
    desc: 'Live Put-Call Ratio gauge with institutional buildup tracking across NIFTY, BANKNIFTY, and FINNIFTY.',
    href: '/pcr',
    icon: Gauge,
    tag: 'Live NSE',
    group: 'F&O & Risk',
    features: ['Live NSE PCR', 'Sentiment meter', 'Fresh OI buildup'],
  },
  {
    name: 'Options P&L Payoff Matrix',
    desc: 'Inspect exact rupee profit and loss across 21 expiry levels for Call & Put buyers and sellers.',
    href: '/options-pl-calculator',
    icon: Activity,
    tag: 'Payoff',
    group: 'F&O & Risk',
    features: ['Buy & Sell CE/PE', 'Breakeven marker', 'Max profit/loss'],
  },
  {
    name: 'F&O Position Sizing (2% Rule)',
    desc: 'Quickly determine how many NIFTY or BANKNIFTY option lots fit safely within your account risk budget.',
    href: '/position-sizing-calculator',
    icon: Shield,
    tag: 'Capital',
    group: 'F&O & Risk',
    features: ['1% / 2% / 5% tiers', 'Underfunded check', 'Risk meter'],
  },

  // New F&O, Risk & MCX Calculators
  {
    name: 'India VIX & Expected Move Range',
    desc: 'Calculate 1-SD (68%) and 2-SD (95%) expected NIFTY & BANKNIFTY expiry ranges from India VIX or strike IV.',
    href: '/tools/vix-range',
    icon: Compass,
    tag: 'Volatility',
    group: 'F&O & Risk',
    features: ['1-SD & 2-SD bands', 'Intraday / Expiry DTE', 'Strangle wings'],
  },
  {
    name: 'MTF Margin Interest Calculator',
    desc: 'Compute daily broker interest on Margin Trading Facility positions, pledge fees, and breakeven % stock move.',
    href: '/tools/mtf',
    icon: Gauge,
    tag: 'Leverage',
    group: 'F&O & Risk',
    features: ['2x–5x leverage', 'Daily interest burn', 'ROE drag %'],
  },
  {
    name: 'Drawdown Recovery & Risk-of-Ruin',
    desc: 'Visualize how much % gain is needed to recover drawdowns and calculate consecutive losing-streak odds.',
    href: '/tools/drawdown-risk',
    icon: ShieldAlert,
    tag: 'Risk Control',
    group: 'F&O & Risk',
    features: ['Recovery table', 'R-multiple edge', 'Streak probability'],
  },
  {
    name: 'Trading Expectancy & Kelly Criterion',
    desc: 'Compute strategy profit factor, per-trade rupee expectancy, and optimal Half-Kelly risk allocation.',
    href: '/tools/expectancy',
    icon: LineChart,
    tag: 'Strategy Math',
    group: 'F&O & Risk',
    features: ['Profit factor', 'Half-Kelly sizing', '100-trade forecast'],
  },
  {
    name: 'Stock & Option Averaging Calculator',
    desc: 'Calculate weighted average price, total deployed capital, and target P&L across multiple buy tranches.',
    href: '/tools/averaging',
    icon: Layers,
    tag: 'Execution',
    group: 'F&O & Risk',
    features: ['Multi-tranche rows', 'Weighted avg entry', 'Target P&L'],
  },
  {
    name: 'Pivot Points & Fibonacci Levels',
    desc: 'Generate Classic Floor Pivots, Camarilla intraday levels, and Fibonacci retracement/extension targets.',
    href: '/tools/pivots',
    icon: BarChart3,
    tag: 'Technicals',
    group: 'F&O & Risk',
    features: ['Classic & Camarilla', 'Fib extensions', 'Intraday S/R'],
  },
  {
    name: 'MCX Commodity Tick & P&L',
    desc: 'Calculate exact rupee-per-point value and target/stop P&L for Gold, Silver, Crude Oil, and Natural Gas.',
    href: '/tools/mcx-tick',
    icon: Coins,
    tag: 'MCX',
    group: 'F&O & Risk',
    features: ['8 MCX contracts', 'Tick P&L value', 'Risk-reward check'],
  },

  // New Wealth & Interest Calculators
  {
    name: 'Simple & Compound Interest Calculator',
    desc: 'Calculate compound or simple interest across custom compounding frequencies and inflation-adjusted real value.',
    href: '/tools/interest',
    icon: Percent,
    tag: 'Interest',
    group: 'Wealth & Interest',
    features: ['Daily to Yearly', 'Inflation adjustment', 'Yearly schedule'],
  },
  {
    name: 'SIP & Step-Up SIP Calculator',
    desc: 'Model monthly mutual fund or ETF SIPs with annual % step-ups and optional initial lumpsum boosts.',
    href: '/tools/sip',
    icon: TrendingUp,
    tag: 'Mutual Funds',
    group: 'Wealth & Interest',
    features: ['Annual step-up %', 'Flat vs Step-Up', 'Year-by-year table'],
  },
  {
    name: 'FD, RD & PPF Calculator',
    desc: 'Compare Fixed Deposit, Recurring Deposit, and tax-free PPF returns after your income tax slab.',
    href: '/tools/fd-rd-ppf',
    icon: Landmark,
    tag: 'Fixed Income',
    group: 'Wealth & Interest',
    features: ['FD / RD / PPF tabs', 'Post-tax yield', '0%–30% tax slabs'],
  },
  {
    name: 'CAGR & XIRR Return Calculator',
    desc: 'Measure annualized CAGR growth or multi-date cashflow XIRR across irregular deposits and withdrawals.',
    href: '/tools/cagr-xirr',
    icon: Activity,
    tag: 'Returns',
    group: 'Wealth & Interest',
    features: ['CAGR solver', 'Multi-date XIRR', 'Absolute return'],
  },
  {
    name: 'Loan EMI & Prepayment Calculator',
    desc: 'Compute monthly loan EMIs and see how extra monthly prepayments cut total interest and tenure.',
    href: '/tools/emi',
    icon: Home,
    tag: 'Loans',
    group: 'Wealth & Interest',
    features: ['EMI breakdown', 'Interest saved', 'Months shaved'],
  },
  {
    name: 'SWP & FIRE Retirement Corpus',
    desc: 'Simulate Systematic Withdrawal Plans with inflation-indexed payouts and corpus survival horizon.',
    href: '/tools/swp',
    icon: Wallet,
    tag: 'Retirement',
    group: 'Wealth & Interest',
    features: ['Inflation step-up', 'Depletion warning', 'Milestone table'],
  },

  // Tax & Compliance
  {
    name: 'F&O Turnover & Capital Gains Tax',
    desc: 'Compute Income Tax F&O turnover (absolute profit + loss) and STCG 20% / LTCG 12.5% equity tax.',
    href: '/tools/tax-turnover',
    icon: FileSpreadsheet,
    tag: 'Tax',
    group: 'Tax & Compliance',
    features: ['F&O audit check', 'STCG 20% / LTCG 12.5%', '₹1.25L exemption'],
  },
];

const externalTools = [
  { name: 'TradingView', url: 'https://tradingview.com', desc: 'World-class charting for Indian indices & MCX' },
  { name: 'Sensibull', url: 'https://sensibull.com', desc: 'Options strategy builder and payoff analyzer' },
  { name: 'Screener.in', url: 'https://screener.in', desc: 'Fundamental screening for Indian listed equities' },
  { name: 'Zerodha Varsity', url: 'https://zerodha.com/varsity', desc: 'Open market education curriculum' },
  { name: 'NSE Option Chain', url: 'https://nseindia.com/option-chain', desc: 'Official NIFTY & BANKNIFTY option chain' },
  { name: 'Opstra', url: 'https://opstra.definedge.com', desc: 'Options analytics and historical IV tools' },
];

const GROUPS = ['All', 'F&O & Risk', 'Wealth & Interest', 'Tax & Compliance'] as const;

export default function ToolsPage() {
  const [group, setGroup] = useState<(typeof GROUPS)[number]>('All');
  const [query, setQuery] = useState('');

  const filteredTools = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ourTools.filter((t) => {
      const matchesGroup = group === 'All' || t.group === group;
      const matchesQuery =
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.desc.toLowerCase().includes(q) ||
        t.tag.toLowerCase().includes(q);
      return matchesGroup && matchesQuery;
    });
  }, [group, query]);

  return (
    <div className="min-h-screen bg-theme-soft text-theme-ink transition-colors">
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: 'Home', url: 'https://paperpe.in' },
          { name: 'Tools', url: 'https://paperpe.in/tools' },
        ])}
      />
      <section className="border-b border-theme-border bg-theme-bg px-6 py-16">
        <div className="mx-auto max-w-5xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#0d0f0d] px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#CCFF00] dark:border dark:border-[#CCFF00]/30 dark:bg-[#CCFF00]/15 dark:text-[#CCFF00]">
            <Sparkles className="h-3.5 w-3.5" /> {ourTools.length} Free Calculators · No Login Required
          </div>
          <h1 className="rh-serif mt-5 text-4xl font-normal md:text-6xl">
            Trading, Interest &amp; Wealth Calculators
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-[17px] leading-7 text-theme-muted">
            Every formula Indian traders and investors need — Option Greeks, India VIX ranges, MTF interest, F&amp;O turnover tax, SIP, EMI, and Compound Interest.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-12">
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap gap-2">
            {GROUPS.map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGroup(g)}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition-all ${
                  group === g
                    ? 'bg-[#0d0f0d] text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black'
                    : 'border border-theme-border bg-theme-card text-theme-muted hover:text-theme-ink'
                }`}
              >
                {g}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-theme-muted" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search calculators..."
              className="rh-input rounded-full py-2.5 pl-10 pr-4 text-xs"
            />
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredTools.map((tool) => {
            const Icon = tool.icon;
            const sub = getSubdomainForPath(tool.href);
            return (
              <Link key={tool.href} href={tool.href} className="rh-card-light group flex flex-col justify-between p-6">
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0d0f0d] text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="rounded-full bg-theme-soft px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#008f04] dark:text-[#CCFF00]">
                      {tool.tag}
                    </span>
                  </div>
                  <h2 className="mt-5 text-lg font-semibold group-hover:text-[#008f04] dark:group-hover:text-[#CCFF00]">
                    {tool.name}
                  </h2>
                  {sub && (
                    <p className="rh-mono mt-1 text-[11px] text-[#008f04] dark:text-[#CCFF00]/80">
                      {sub.subdomain}.{ROOT_DOMAIN}
                    </p>
                  )}
                  <p className="mt-2 text-xs leading-5 text-theme-muted">{tool.desc}</p>
                </div>
                <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-theme-border pt-4">
                  <div className="flex flex-wrap gap-1.5">
                    {tool.features.map((f) => (
                      <span key={f} className="rounded-full bg-theme-soft px-2.5 py-0.5 text-[10px] text-theme-muted">
                        {f}
                      </span>
                    ))}
                  </div>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-theme-ink" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="border-t border-theme-border bg-theme-soft px-6 py-14">
        <div className="mx-auto max-w-6xl">
          <p className="rh-kicker">Dedicated Calculator Domains</p>
          <h2 className="rh-serif mt-2 text-3xl font-normal">Direct URL for every PaperPe tool</h2>
          <p className="mt-2 max-w-2xl text-sm text-theme-muted">
            Bookmark or open any calculator directly on its dedicated subdomain across the PaperPe network.
          </p>
          <div className="mt-7 grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {CALCULATOR_SUBDOMAINS.map((sub) => (
              <a
                key={sub.subdomain}
                href={`https://${sub.subdomain}.${ROOT_DOMAIN}`}
                className="flex items-center justify-between rounded-2xl border border-theme-border bg-theme-card px-4 py-3 text-xs transition-colors hover:border-theme-ink"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold text-theme-ink">{sub.label}</p>
                  <p className="rh-mono mt-0.5 truncate text-[11px] text-[#008f04] dark:text-[#CCFF00]">
                    {sub.subdomain}.{ROOT_DOMAIN}
                  </p>
                </div>
                <ArrowUpRight className="ml-2 h-3.5 w-3.5 shrink-0 text-theme-muted" />
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-theme-border bg-theme-bg px-6 py-14">
        <div className="mx-auto max-w-6xl">
          <p className="rh-kicker">External Directory</p>
          <h2 className="rh-serif mt-2 text-3xl font-normal">Recommended Market Resources</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {externalTools.map((tool) => (
              <a
                key={tool.url}
                href={tool.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-3 rounded-2xl border border-theme-border bg-theme-soft p-5 transition-all hover:border-theme-ink"
              >
                <ExternalLink className="mt-0.5 h-4 w-4 shrink-0 text-[#009E04] dark:text-[#CCFF00]" />
                <div>
                  <h3 className="text-sm font-semibold">{tool.name}</h3>
                  <p className="mt-1 text-xs text-theme-muted">{tool.desc}</p>
                </div>
              </a>
            ))}
          </div>
        </div>

        <div className="mx-auto max-w-6xl">
          <PaperPeProofBand
            focusHeading="22 Indian Trading & Wealth Calculators — 100% Free Forever"
            focusSummary="Every calculator—spanning F&O Greeks, Live PCR, Max Pain, India VIX Expected Move, MCX Commodities, Brokerage vs Dhan/Zerodha/Groww, MTF Interest, and F&O Turnover Tax—runs free at ₹0."
            primaryToolHref="/trade"
            primaryToolLabel="Try ₹10L Virtual Paper Desk"
          />
        </div>
      </section>
    </div>
  );
}
