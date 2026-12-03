export const ROOT_DOMAIN = (process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'paperpe.in').toLowerCase();

export interface SubdomainEntry {
  subdomain: string;
  targetPath: string;
  label: string;
  title: string;
  description: string;
  keywords: string[];
  category: string;
}

export const CALCULATOR_SUBDOMAINS: SubdomainEntry[] = [
  {
    subdomain: 'calculators',
    targetPath: '/tools',
    label: 'All 22 Calculators',
    title: '22 Free Indian Trading, F&O & Wealth Calculators | PaperPe',
    description:
      'Complete suite of 22 free calculators for Indian traders and investors: SIP, EMI, brokerage, SPAN margin, Option Greeks, Max Pain, PCR, XIRR, SWP, MTF, VIX range, and F&O tax.',
    keywords: ['trading calculators india', 'f&o calculators', 'sip calculator', 'brokerage calculator', 'margin calculator'],
    category: 'FinanceApplication',
  },
  {
    subdomain: 'interest',
    targetPath: '/tools/interest',
    label: 'Interest Calculator',
    title: 'Simple & Compound Interest Calculator India (₹) | PaperPe',
    description:
      'Compare simple interest vs compound interest across daily, monthly, quarterly, and yearly compounding with year-by-year rupee schedules.',
    keywords: ['compound interest calculator india', 'simple interest calculator', 'interest rate calculator inr'],
    category: 'FinanceApplication',
  },
  {
    subdomain: 'sip',
    targetPath: '/tools/sip',
    label: 'SIP & Step-Up',
    title: 'SIP Calculator India — Step-Up SIP & Inflation Adjusted | PaperPe',
    description:
      'Calculate mutual fund SIP returns with annual step-up percentage, inflation-adjusted real wealth, and year-by-year growth schedule.',
    keywords: ['sip calculator india', 'step up sip calculator', 'mutual fund sip return calculator'],
    category: 'FinanceApplication',
  },
  {
    subdomain: 'fd',
    targetPath: '/tools/fd-rd-ppf',
    label: 'FD / RD / PPF',
    title: 'FD, RD & PPF Calculator India — Post-Tax Yield by Slab | PaperPe',
    description:
      'Compare Fixed Deposit, Recurring Deposit, and PPF maturity amounts with effective post-tax returns across Indian income tax slabs.',
    keywords: ['fd calculator india', 'rd calculator', 'ppf calculator', 'post tax fd return'],
    category: 'FinanceApplication',
  },
  {
    subdomain: 'cagr',
    targetPath: '/tools/cagr-xirr',
    label: 'CAGR & XIRR',
    title: 'CAGR & XIRR Calculator for Stocks & Mutual Funds | PaperPe',
    description:
      'Compute annualized CAGR, multi-date cashflow XIRR via Newton-Raphson solver, and absolute return for irregular investments.',
    keywords: ['cagr calculator', 'xirr calculator india', 'mutual fund xirr calculator'],
    category: 'FinanceApplication',
  },
  {
    subdomain: 'emi',
    targetPath: '/tools/emi',
    label: 'EMI & Prepayment',
    title: 'Loan EMI & Prepayment Calculator India (Home, Car, Personal) | PaperPe',
    description:
      'Calculate monthly loan EMI, total interest payable, and interest + tenure saved via extra monthly prepayments.',
    keywords: ['emi calculator india', 'home loan emi prepayment calculator', 'car loan emi calculator'],
    category: 'FinanceApplication',
  },
  {
    subdomain: 'swp',
    targetPath: '/tools/swp',
    label: 'SWP Planner',
    title: 'SWP Calculator India — Monthly Withdrawal & Corpus Survival | PaperPe',
    description:
      'Plan monthly retirement income with inflation-stepped Systematic Withdrawal Plan simulations and corpus depletion warnings.',
    keywords: ['swp calculator india', 'systematic withdrawal plan calculator', 'retirement corpus calculator'],
    category: 'FinanceApplication',
  },
  {
    subdomain: 'mtf',
    targetPath: '/tools/mtf',
    label: 'MTF Margin Cost',
    title: 'MTF Interest & Breakeven Calculator (Groww, Dhan, Upstox, Mstock) | PaperPe',
    description:
      'Compare Margin Trading Facility daily interest charges, pledge fees, brokerage, and minimum holding days/return needed to break even.',
    keywords: ['mtf calculator', 'margin trading facility interest calculator', 'zerodha dhan mtf charges'],
    category: 'FinanceApplication',
  },
  {
    subdomain: 'margin',
    targetPath: '/tools/margin',
    label: 'SPAN Margin',
    title: 'NSE F&O & MCX SPAN + Exposure Margin Calculator | PaperPe',
    description:
      'Estimate SPAN and exposure margin required for NIFTY, BANKNIFTY, FINNIFTY, SENSEX options & futures plus MCX Gold/Silver/Crude.',
    keywords: ['span margin calculator', 'nifty futures margin calculator', 'mcx margin calculator'],
    category: 'FinanceApplication',
  },
  {
    subdomain: 'brokerage',
    targetPath: '/tools/brokerage',
    label: 'Brokerage Compare',
    title: 'F&O & Equity Brokerage Calculator — Zerodha vs Dhan vs Groww vs Upstox | PaperPe',
    description:
      'Compare exact brokerage, STT, SEBI fees, stamp duty, exchange turnover, and GST across 5 major Indian brokers.',
    keywords: ['brokerage calculator india', 'zerodha vs dhan brokerage', 'f&o stt charges calculator'],
    category: 'FinanceApplication',
  },
  {
    subdomain: 'position-size',
    targetPath: '/tools/position-size',
    label: 'Position Sizing',
    title: 'F&O Position Size & Stop-Loss Lot Calculator | PaperPe',
    description:
      'Calculate safe contract lots based on account capital, risk percentage (1–2%), entry price, and stop-loss distance.',
    keywords: ['position sizing calculator india', 'lot size calculator nifty', 'trading risk calculator'],
    category: 'FinanceApplication',
  },
  {
    subdomain: 'fo-sizing',
    targetPath: '/position-sizing-calculator',
    label: 'F&O Risk Tiers',
    title: 'F&O Options Risk Tier Sizing Calculator (1% / 2% / 5%) | PaperPe',
    description:
      'Compute exact maximum option lots for NIFTY and BANKNIFTY across 1%, 2%, and 5% risk tiers with minimum capital warnings.',
    keywords: ['options position sizing calculator', 'nifty risk per trade lots', 'banknifty lot sizing'],
    category: 'FinanceApplication',
  },
  {
    subdomain: 'vix',
    targetPath: '/tools/vix-range',
    label: 'India VIX Range',
    title: 'India VIX Expected Move & NIFTY Range Calculator | PaperPe',
    description:
      'Convert annualized India VIX into 1-sigma and 2-sigma expected upper/lower bounds for daily, weekly, and monthly NIFTY/BANKNIFTY moves.',
    keywords: ['india vix range calculator', 'nifty expected move calculator', 'standard deviation option range'],
    category: 'FinanceApplication',
  },
  {
    subdomain: 'pivots',
    targetPath: '/tools/pivots',
    label: 'Pivots & Fibonacci',
    title: 'Camarilla, Classic Pivot Points & Fibonacci Retracement Calculator | PaperPe',
    description:
      'Compute Classic Floor, Camarilla H3/H4/L3/L4 intraday breakout zones, and Fibonacci retracement/extension levels from OHLC prices.',
    keywords: ['pivot point calculator', 'camarilla pivot calculator', 'fibonacci retracement calculator'],
    category: 'FinanceApplication',
  },
  {
    subdomain: 'mcx',
    targetPath: '/tools/mcx-tick',
    label: 'MCX Tick P&L',
    title: 'MCX Commodity Tick Size & P&L Calculator (Gold, Silver, Crude) | PaperPe',
    description:
      'Calculate tick value, target reward, stop-loss rupee risk, and risk-reward ratio across Gold, GoldM, Silver, Crude Oil, and Natural Gas.',
    keywords: ['mcx tick value calculator', 'crude oil profit calculator mcx', 'goldm tick size p&l'],
    category: 'FinanceApplication',
  },
  {
    subdomain: 'tax',
    targetPath: '/tools/tax-turnover',
    label: 'F&O Tax & LTCG',
    title: 'F&O Tax Turnover, Audit Threshold & STCG/LTCG Calculator India | PaperPe',
    description:
      'Calculate F&O speculative/non-speculative turnover, Section 44AB tax audit check, STCG (20%), and LTCG (12.5% after ₹1.25L exemption).',
    keywords: ['f&o turnover calculator', 'tax audit 44ab f&o', 'stcg ltcg tax calculator india'],
    category: 'FinanceApplication',
  },
  {
    subdomain: 'drawdown',
    targetPath: '/tools/drawdown-risk',
    label: 'Drawdown Recovery',
    title: 'Drawdown Recovery % & Probability of Ruin Calculator | PaperPe',
    description:
      'See exact gain % needed to recover from drawdowns, edge per rupee risked, and probability of losing streaks.',
    keywords: ['drawdown recovery calculator', 'risk of ruin calculator', 'trading expectancy tool'],
    category: 'FinanceApplication',
  },
  {
    subdomain: 'expectancy',
    targetPath: '/tools/expectancy',
    label: 'Kelly & Expectancy',
    title: 'Kelly Criterion & Trading System Expectancy Simulator | PaperPe',
    description:
      'Compute optimal Kelly / Half-Kelly bet sizing, profit factor, and expectancy per trade across win rates and reward-to-risk ratios.',
    keywords: ['kelly criterion calculator trading', 'trading expectancy calculator', 'profit factor calculator'],
    category: 'FinanceApplication',
  },
  {
    subdomain: 'averaging',
    targetPath: '/tools/averaging',
    label: 'Stock Average Price',
    title: 'Stock Average Price Calculator (Multiple Tranches) | PaperPe',
    description:
      'Calculate new blended average buy price across multiple share tranches and check capital required to hit a target average.',
    keywords: ['stock average calculator', 'share average down calculator', 'target average price calculator'],
    category: 'FinanceApplication',
  },
  {
    subdomain: 'greeks',
    targetPath: '/calculator',
    label: 'Option Greeks BSM',
    title: 'Black-Scholes Option Greeks Calculator (Delta, Gamma, Theta, Vega) | PaperPe',
    description:
      'Calculate theoretical NIFTY/BANKNIFTY call & put prices, all 4 Greeks, IV scenarios, and expiry P&L matrices.',
    keywords: ['option greeks calculator india', 'black scholes calculator nifty', 'theta delta vega calculator'],
    category: 'FinanceApplication',
  },
  {
    subdomain: 'maxpain',
    targetPath: '/max-pain',
    label: 'Live Max Pain',
    title: 'NIFTY & BANKNIFTY Live Max Pain Calculator — Option Chain | PaperPe',
    description:
      'Track live NSE option chain Max Pain strike for NIFTY, BANKNIFTY, and FINNIFTY alongside Call & Put OI concentration.',
    keywords: ['nifty max pain today', 'banknifty max pain live', 'nse option chain max pain'],
    category: 'FinanceApplication',
  },
  {
    subdomain: 'pcr',
    targetPath: '/pcr',
    label: 'Live PCR Tracker',
    title: 'Live Put Call Ratio (PCR) Tracker — NIFTY & BANKNIFTY Today | PaperPe',
    description:
      'Monitor live NSE Put-Call Ratio, sentiment meter (fear/greed), and fresh Call/Put OI buildup across expiry strikes.',
    keywords: ['nifty pcr live today', 'put call ratio tracker', 'banknifty pcr live'],
    category: 'FinanceApplication',
  },
  {
    subdomain: 'payoff',
    targetPath: '/options-pl-calculator',
    label: 'Options P&L Payoff',
    title: 'Options P&L Payoff Matrix Calculator (Long & Short CE/PE) | PaperPe',
    description:
      'Simulate Call & Put option profit/loss across 21 NIFTY expiry levels with instant breakeven, max profit, and max loss.',
    keywords: ['options p&l calculator india', 'call put payoff matrix', 'nifty expiry payoff calculator'],
    category: 'FinanceApplication',
  },
];

export function getSubdomainForPath(routePath: string): SubdomainEntry | undefined {
  return CALCULATOR_SUBDOMAINS.find((s) => s.targetPath === routePath);
}
