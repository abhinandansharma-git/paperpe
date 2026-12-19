import { profiles } from '@/lib/social/profiles';
import { ROOT_DOMAIN } from './subdomains';

export interface SchemaRouteEntry {
  path: string;
  title: string;
  description: string;
  isCalculator?: boolean;
}

export const PAPERPE_FOUNDER = {
  '@type': 'Person',
  '@id': `https://${ROOT_DOMAIN}/about#founder`,
  name: 'Abhinandan Sharma',
  url: `https://${ROOT_DOMAIN}/about`,
  jobTitle: 'Founder & Lead Engineer',
  worksFor: {
    '@type': 'Organization',
    '@id': `https://${ROOT_DOMAIN}/#organization`,
    name: 'PaperPe',
    url: `https://${ROOT_DOMAIN}`,
  },
};

export const PAPERPE_ORGANIZATION_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': `https://${ROOT_DOMAIN}/#organization`,
  name: 'PaperPe',
  url: `https://${ROOT_DOMAIN}`,
  description:
    'India’s educational paper trading simulator, AI trading coach, and 22-calculator suite for NSE index options, stock options, and MCX commodities.',
  logo: {
    '@type': 'ImageObject',
    url: `https://${ROOT_DOMAIN}/icon-512.png`,
  },
  founder: PAPERPE_FOUNDER,
  areaServed: {
    '@type': 'Country',
    name: 'India',
  },
  contactPoint: {
    '@type': 'ContactPoint',
    contactType: 'customer support',
    email: 'hello@paperpe.in',
    availableLanguage: ['English', 'Hindi'],
    url: `https://${ROOT_DOMAIN}/contact`,
  },
  sameAs: profiles.map(profile => profile.url),
};

export const HOME_FAQS = [
  {
    q: 'What is paper trading?',
    a: 'Paper trading means placing simulated buy and sell orders with virtual money. On PaperPe, you can practice an order, see how estimated charges affect the result and review the trade in your journal. Orders stay in the simulator.',
  },
  {
    q: 'Is PaperPe free to use?',
    a: 'Yes. Free includes the full paper terminal, one ₹10,00,000 book, Replay, LIMIT/SL orders, option chain, and Rule Lockout. Free cannot reset after a wipeout. Premium ₹399/month adds AI Coach diagnosis, weekly digest, and ₹10L refill. Pine Scripts are a separate one-time catalog and do not unlock Premium.',
  },
  {
    q: 'What happens if I lose the ₹10 lakh virtual capital?',
    a: 'Free accounts stop trading when the book is wiped out and cannot reset. Premium ₹399/month can refill the ₹10L book and keep practicing. Guest demo mode stays local and is not the signed-in one-book account.',
  },
  {
    q: 'Does the simulator use live NSE or MCX prices?',
    a: 'PaperPe uses delayed reference prices, modelled option prices and replay data. Commodity estimates use international benchmarks converted to rupees. Simulated fills can differ from exchange prices.',
  },
  {
    q: 'Is any real money at risk on PaperPe?',
    a: 'Never. PaperPe simulates trading with ₹10,00,000 in virtual capital. You cannot deposit or withdraw virtual funds, and simulated losses never affect your bank account.',
  },
  {
    q: 'Do I need a demat account, broker, or KYC?',
    a: 'No. You only need an email or Google sign-in for your practice account. You can use the calculators without signing in.',
  },
  {
    q: 'Which Indian markets and instruments are covered?',
    a: 'PaperPe covers NSE index derivatives (NIFTY, BANKNIFTY, FINNIFTY, MIDCPNIFTY, NIFTYNXT50), the full NSE F&O stock list with cash, futures and options, MCX GOLD, GOLDM, SILVER, SILVERM, CRUDEOIL, CRUDEOILM, NATURALGAS and NATGASMINI, and NSE cash equities.',
  },
  {
    q: 'How do the TradingView indicators work?',
    a: 'Our Pine Script indicators (ARIA SUPREME ₹2,999, OI Pulse ₹999, Fear & Greed ₹499, Smart S/R ₹999 — or ₹3,999 for the complete bundle) are one-time purchases that work even on free TradingView plans. Buying an indicator does not unlock Premium or AI Coach.',
  },
  {
    q: 'Where can I get support or ask a question?',
    a: 'Write to hello@paperpe.in anytime. Refunds and delivery policies are clearly documented on our refund page.',
  },
];

export const HOME_COMPARISON_ROWS = [
  {
    capability: 'Free Virtual Trading Capital',
    paperpe: '₹10,00,000 forever (no trial cutoff)',
    neostox: 'Short trial, then ₹308+/mo paid plans',
    tradingview: 'Paper account included; live NSE data ₹995+/mo',
    sensibull: 'Broker login required for full F&O suite',
  },
  {
    capability: 'MCX Gold & Crude + Weekly NSE Options',
    paperpe: 'NSE index + 218 stock F&O names, MCX GOLD/SILVER/CRUDE/NATURALGAS and minis',
    neostox: 'NSE equity & F&O focused',
    tradingview: 'Requires paid feeds / manual lot math',
    sensibull: 'NSE options focused (no MCX simulator)',
  },
  {
    capability: 'Brokerage, STT, Slippage & 3:15 MIS Realism',
    paperpe: 'Built-in Realism Engine + SPAN margin & expiry settlement',
    neostox: 'Basic virtual fills',
    tradingview: 'Commission setting manual; no Indian STT/CTT/GST',
    sensibull: 'Strategy builder only (no standalone execution realism)',
  },
  {
    capability: 'AI Coach, Mistake Detector & Rule Lockout',
    paperpe: 'Free terminal + Premium AI Coach diagnosis ₹399/month',
    neostox: 'Basic P&L analytics',
    tradingview: 'Charting platform (no behavioral rule lockout)',
    sensibull: 'Option payoff & builder focus',
  },
  {
    capability: '22 Indian Calculators (PCR, Max Pain, VIX, Tax)',
    paperpe: '₹0 forever, zero login required',
    neostox: 'Limited utilities',
    tradingview: 'No native NSE Tax / Max Pain / MCX tick tools',
    sensibull: 'Payoff & Greeks inside broker ecosystem',
  },
];

export function buildHomeSoftwareSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'PaperPe Indian Paper Trading & F&O Simulator',
    applicationCategory: 'FinanceApplication',
    operatingSystem: 'Web Browser',
    inLanguage: 'en-IN',
    url: `https://${ROOT_DOMAIN}`,
    isAccessibleForFree: true,
    featureList: [
      '₹10,00,000 virtual capital for NSE F&O, MCX Gold/Crude & cash equities',
      'Execution Realism Engine with brokerage, STT, CTT, GST, slippage & 3:15 PM MIS square-off',
      'AI Trading Coach with 8 mistake detectors, emotion tracker & rule lockout mode',
      'Historical 5-minute session Replay with Click-a-Candle AI X-Ray',
      '22 free Indian trading, margin, option Greeks, Max Pain, PCR, and wealth calculators',
    ],
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'INR',
    },
    publisher: { '@id': `https://${ROOT_DOMAIN}/#organization` },
  };
}

export function buildFaqSchema(faqs: { q: string; a: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a,
      },
    })),
  };
}

export function buildBreadcrumbSchema(items: { name: string; url: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export const TOOL_AND_INTEL_FAQS: Record<string, { q: string; a: string }[]> = {
  '/trade': [
    {
      q: 'How do I place my first paper trade?',
      a: 'Sign in, select an instrument and choose Buy or Sell. Enter a quantity, review the estimated charges and submit the simulated order. Check your positions to see the result against your ₹10 lakh virtual balance.',
    },
    {
      q: 'Why might my simulated fill differ from a broker quote?',
      a: 'PaperPe uses delayed reference prices and models execution costs, slippage and available quantity. Replay uses a saved session. The simulator sends no orders to a broker or exchange.',
    },
  ],
  '/learn': [
    {
      q: 'Where can I practice what I learn?',
      a: 'Open an Academy exercise to change the inputs for time decay, lot sizing or option payoff. Then use the paper trading terminal to try a simulated order and review the result.',
    },
    {
      q: 'Can I learn in Hindi?',
      a: 'Yes. The Hindi guides cover paper trading, NIFTY options, reading an option chain and common reasons for losses in F&O.',
    },
  ],
  '/options': [
    {
      q: 'How do I read a row in this option chain?',
      a: 'Find the strike in the middle of the row. Compare the call and put columns for that strike. OI means open interest, IV means implied volatility and LTP means last traded price.',
    },
    {
      q: 'Does changing the index or expiry load current prices?',
      a: 'No. The example uses the same sample figures for each selection so you can practice reading the columns. Check the NSE option chain for exchange data.',
    },
  ],
  '/charts': [
    {
      q: 'Which prices are used on PaperPe charts?',
      a: 'The charts use delayed reference data for educational simulations. If the data request fails, a replay session can appear instead. Check the source label before interpreting a chart.',
    },
  ],
  '/screener': [
    {
      q: 'How current are the screener results?',
      a: 'PaperPe calculates indicators from delayed daily price bars. If the data feed is unavailable, the screener can display sample rows for practice.',
    },
  ],
  '/brokers': [
    {
      q: 'Do I need to open a brokerage account to practice?',
      a: 'No. PaperPe uses virtual funds for practice. You can also compare estimated transaction costs with the brokerage calculator without connecting a broker account.',
    },
  ],
  '/contests': [
    {
      q: 'Can I win cash in a paper trading contest?',
      a: 'No. PaperPe contests use virtual balances and award badges. There are no entry fees or cash payouts.',
    },
  ],
  '/leaderboard': [
    {
      q: 'Do leaderboard results reflect real investments?',
      a: 'No. Rankings reflect simulated trades with virtual capital. They do not establish a real investment track record.',
    },
  ],
  '/options-pl-calculator': [
    {
      q: 'How can I compare two expiry scenarios?',
      a: 'Choose the option type, strike and premium. Read the profit or loss at two different expiry levels in the table. Change one input at a time to see its effect on the result.',
    },
  ],
  '/tools/vix-range': [
    {
      q: 'How is the 1-SD expected NIFTY daily move calculated from India VIX?',
      a: 'Daily Expected Move (%) = India VIX ÷ √252 (≈ 15.87). For example, if India VIX is 14.44 and NIFTY is at 25,000, the 1-SD daily band is ±0.91% (around ±227 points).',
    },
    {
      q: 'What does a 1-SD India VIX range mean for weekly option buyers?',
      a: 'Statistically, closing prices stay inside ±1 standard deviation roughly 68% of the time; buying far-OTM options outside the weekly VIX range lowers probability unless volatility expands.',
    },
  ],
  '/tools/brokerage': [
    {
      q: 'What charges apply to an NSE F&O options trade besides the ₹20 flat brokerage?',
      a: 'Alongside ₹20 per executed order, Indian brokers pass through sell-side STT, NSE transaction charges, SEBI turnover fees (₹10/crore), 18% GST on brokerage + exchange fees, and buy-side Maharashtra stamp duty.',
    },
    {
      q: 'How many points must a NIFTY option move just to break even after brokerage and taxes?',
      a: 'Even on ₹20/order discount brokers, a 1-lot (65 qty) round trip typically requires ~₹50–₹65 in total brokerage + statutory taxes (~0.8 to 1.0 NIFTY points) depending on premium value.',
    },
  ],
  '/tools/margin': [
    {
      q: 'What is the difference between option buying capital and option selling margin in India?',
      a: 'Option buyers only pay option premium × lot size (e.g., 65 for NIFTY, 30 for BANKNIFTY), whereas futures and short option writers must maintain full SEBI SPAN + Exposure margin upfront.',
    },
    {
      q: 'How can traders reduce SEBI SPAN margin when selling NIFTY or BANKNIFTY options?',
      a: 'Hedging a short leg with a protective OTM option wing (Bull Put Spread, Bear Call Spread, or Iron Condor) caps maximum risk and substantially lowers required SPAN + Exposure margin.',
    },
  ],
  '/tools/mcx-tick': [
    {
      q: 'What is the tick size and rupee value per ₹1 move in MCX GOLDM and CRUDEOILM?',
      a: 'GOLDM (Gold Mini 100g, quoted per 10g) moves ₹10 per ₹1 price change (tick size ₹1), while CRUDEOILM (Crude Oil Mini 10 barrels) also moves ₹10 per ₹1 move (tick size ₹1).',
    },
    {
      q: 'When are MCX commodities most active for Indian retail traders?',
      a: 'MCX trades from 9:00 AM to 11:30/11:55 PM IST, with sharpest liquidity and volatility between 5:30 PM and 10:30 PM IST when US COMEX/NYMEX sessions and US macro/EIA data release.',
    },
  ],
  '/tools/position-size': [
    {
      q: 'How do you calculate the right F&O lot size using the 1%–2% risk rule?',
      a: 'Position Size (Lots) = Max Risk in Rupees (Capital × Risk %) ÷ (Stop-Loss Points × Lot Size). Never size a trade purely on available margin without fixing the stop-loss first.',
    },
    {
      q: 'Why does risking 2% or less per trade prevent account blowups?',
      a: 'Even across a realistic 8-loss streak, a 2% fixed risk budget keeps ~85% of your capital intact, whereas risking 15%–20% per trade can wipe over 65% in 5 bad trades.',
    },
  ],
  '/tools/pivots': [
    {
      q: 'How are Classic Floor Pivot levels (P, R1, S1) calculated?',
      a: 'Pivot P = (Previous High + Low + Close) ÷ 3; R1 = 2×P − Low; S1 = 2×P − High. Traders pair Central Pivot Range (CPR) width with opening price structure to spot trending vs sideways sessions.',
    },
    {
      q: 'What is the difference between Classic, Camarilla, and Fibonacci pivots?',
      a: 'Classic pivots emphasize equal range symmetry around (H+L+C)/3, Camarilla tightens R3/S3 breakout vs reversal zones around the close, and Fibonacci applies 38.2%, 61.8%, and 100% multipliers.',
    },
  ],
  '/tools/tax-turnover': [
    {
      q: 'How is F&O turnover calculated for Income Tax audit in India?',
      a: 'Under Indian Income Tax norms (non-speculative business income for F&O), turnover equals the sum of absolute profits and absolute losses across closed trades (plus option sale proceeds where applicable under ICAI guidance).',
    },
    {
      q: 'Why should F&O traders check tax turnover before March 31?',
      a: 'Tracking F&O turnover and profit/loss helps determine whether ITR-3 reporting or a Section 44AB tax audit applies, and preserves carry-forward eligibility for verified trading losses.',
    },
  ],
  '/tools/drawdown-risk': [
    {
      q: 'How much gain does it take to recover from a 50% trading drawdown?',
      a: 'Drawdown recovery is mathematically asymmetric: a 20% loss requires a +25% gain to break even, while a 50% loss requires a full +100% return just to return to starting capital.',
    },
    {
      q: 'What is risk-of-ruin in trading?',
      a: 'Risk of ruin measures the probability of losing a defined threshold of account equity given your win rate, average win-to-loss ratio (payoff), and percentage capital risked per trade.',
    },
  ],
  '/tools/expectancy': [
    {
      q: 'What is the Expectancy formula for evaluating a trading strategy?',
      a: 'Expectancy (R) = (Win Rate × Average Win) − (Loss Rate × Average Loss). A system with a 40% win rate still makes money over time if average winners are 2.5× average losers.',
    },
    {
      q: 'Why do PaperPe traders often use Half-Kelly instead of Full Kelly sizing?',
      a: 'Full Kelly maximizes theoretical geometric growth but causes severe equity volatility; Half-Kelly keeps ~75% of the growth rate while cutting drawdown swings roughly in half.',
    },
  ],
  '/tools/averaging': [
    {
      q: 'How is the weighted average buy price calculated after adding to a stock position?',
      a: 'Average Price = Total Rupees Invested across all tranches ÷ Total Shares Held. You can test averaging scenarios cleanly at averaging.paperpe.in before deploying capital.',
    },
    {
      q: 'Why is averaging down dangerous in expiring F&O options compared to delivery equities?',
      a: 'Equities have no expiry date, whereas weekly F&O options bleed Theta every day — averaging losing OTM calls/puts accelerates total capital wipeout unless backed by a strict pre-defined stop.',
    },
  ],
  '/tools/mtf': [
    {
      q: 'How does MTF (Margin Trading Facility) interest affect swing stock returns?',
      a: 'Brokers typically charge ~12%–18% annualized daily interest on funded MTF portions plus pledge/unpledge DP fees. Holding a flat position in MTF steadily erodes net ROI.',
    },
    {
      q: 'When should traders check breakeven holding days on MTF?',
      a: 'Calculate your exact daily interest cost per ₹1 lakh borrowed before entering a swing trade so your expected price target meaningfully beats carry cost and brokerage.',
    },
  ],
  '/tools/sip': [
    {
      q: 'How much faster does a 10% annual Step-Up SIP grow corpus vs a flat SIP?',
      a: 'Increasing your monthly SIP by 10% every year (Step-Up SIP) typically finishes with 40%–65% larger wealth over 15–20 years at the same CAGR compared to a static monthly amount.',
    },
    {
      q: 'Can PaperPe traders combine active skill practice with long-term SIP planning?',
      a: 'Yes — PaperPe pairs zero-risk F&O practice on /trade with transparent wealth calculators (SIP, Step-Up SIP, CAGR/XIRR, SWP, FD/PPF) so risk capital stays separated from core savings.',
    },
  ],
  '/tools/cagr-xirr': [
    {
      q: 'When should Indian investors use XIRR instead of CAGR?',
      a: 'Use CAGR for a single lump-sum investment from start date to end date, and XIRR for recurring SIP cashflows or irregular deposits/withdrawals across exact calendar dates.',
    },
    {
      q: 'Why is absolute return misleading without measuring CAGR?',
      a: 'A +100% gain looks identical on a screenshot whether earned in 1 year (100% CAGR) or 10 years (7.2% CAGR — barely above FD returns).',
    },
  ],
  '/tools/swp': [
    {
      q: 'How does a Systematic Withdrawal Plan (SWP) work for monthly retirement income?',
      a: 'An SWP withdraws a fixed monthly rupee sum from an invested mutual fund/debt corpus while the remaining balance continues compounding, extending longevity when withdrawal rate stays below portfolio return.',
    },
  ],
  '/tools/fd-rd-ppf': [
    {
      q: 'How do FD, RD, and PPF compare for conservative Indian savings?',
      a: 'Bank FDs and RDs lock fixed rates with taxable interest (EEE-exempt only for 5-year tax-saver locks on principal), whereas PPF offers sovereign-backed compounding with EEE tax-free maturity over 15 years.',
    },
  ],
  '/tools/emi': [
    {
      q: 'How do extra annual prepayments reduce home loan EMI tenure and total interest?',
      a: 'Because interest is computed on reducing principal, paying even one extra EMI per year directly trims principal and can shave years off a 20-year housing loan.',
    },
  ],
  '/tools/interest': [
    {
      q: 'What is the difference between simple interest and monthly/quarterly compounding?',
      a: 'Simple interest calculates returns solely on initial principal (P × R × T), whereas compound interest earns interest on previously accrued interest — accelerating long-term growth curves.',
    },
  ],
  '/mood': [
    {
      q: 'What signals drive the PaperPe India Market Mood Meter?',
      a: 'The sample display shows India VIX, put-call ratio, institutional flows, market breadth and sector momentum alongside a fixed example score.',
    },
  ],
};

export function getRouteFaqs(routePath: string): { q: string; a: string }[] {
  return TOOL_AND_INTEL_FAQS[routePath] || [];
}

export function buildRouteSpecificSchemas(entry: SchemaRouteEntry, canonicalUrl: string): Record<string, unknown>[] {
  const schemas: Record<string, unknown>[] = [];
  const label = entry.title.replace(/\s*\|\s*PaperPe.*$/i, '');

  if (entry.path !== '/') {
    schemas.push(
      buildBreadcrumbSchema([
        { name: 'Home', url: `https://${ROOT_DOMAIN}` },
        ...(entry.isCalculator ? [{ name: 'Tools', url: `https://${ROOT_DOMAIN}/tools` }] : []),
        { name: label, url: canonicalUrl },
      ])
    );
  }

  if (entry.path === '/trade') {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: 'PaperPe Virtual F&O & MCX Trading Terminal',
      applicationCategory: 'FinanceApplication',
      operatingSystem: 'Web Browser',
      inLanguage: 'en-IN',
      url: canonicalUrl,
      isAccessibleForFree: true,
      description: entry.description,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
    });
  } else if (entry.path === '/learn') {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'Course',
      name: 'PaperPe Trading Academy — Indian Options, MCX & Risk Mastery',
      description: entry.description,
      url: canonicalUrl,
      inLanguage: ['en-IN', 'hi-IN'],
      isAccessibleForFree: true,
      provider: { '@id': `https://${ROOT_DOMAIN}/#organization` },
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR', category: 'Free' },
    });
  } else if (entry.path === '/indicators') {
    const items = [
      { id: 'fear-greed', name: 'Fear & Greed Meter TradingView Indicator', price: 499 },
      { id: 'oi-pulse', name: 'OI Pulse Open Interest Indicator', price: 999 },
      { id: 'smart-sr', name: 'Smart S/R Support & Resistance Indicator', price: 999 },
      { id: 'aria-supreme', name: 'ARIA SUPREME 7-Module TradingView Suite', price: 2999 },
      { id: 'complete-bundle', name: 'PaperPe Complete 4-Indicator Bundle', price: 3999 },
    ];
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'PaperPe TradingView Pine Script Indicators',
      url: canonicalUrl,
      numberOfItems: items.length,
      itemListElement: items.map((item, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        item: {
          '@type': 'Product',
          name: item.name,
          sku: item.id,
          brand: { '@type': 'Brand', name: 'PaperPe' },
          offers: {
            '@type': 'Offer',
            price: String(item.price),
            priceCurrency: 'INR',
            availability: 'https://schema.org/InStock',
            url: canonicalUrl,
          },
        },
      })),
    });
  } else if (entry.path === '/about') {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'AboutPage',
      name: 'About PaperPe',
      url: canonicalUrl,
      mainEntity: PAPERPE_FOUNDER,
    });
  } else if (entry.path === '/brokers') {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'Indian Discount Brokers Comparison for F&O & TradingView',
      url: canonicalUrl,
      itemListElement: ['Zerodha', 'Groww', 'Angel One', 'Upstox', 'Dhan', '5Paisa'].map((name, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: `${name} Discount Broker India`,
      })),
    });
  } else if (entry.path === '/options') {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: 'PaperPe Indian Option Chain & Open Interest Analyzer',
      applicationCategory: 'FinanceApplication',
      operatingSystem: 'Web Browser',
      inLanguage: 'en-IN',
      url: canonicalUrl,
      isAccessibleForFree: true,
      description: entry.description,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
    });
  } else if (entry.path === '/charts') {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: 'PaperPe Interactive Market Charts & Strategy Backtester',
      applicationCategory: 'FinanceApplication',
      operatingSystem: 'Web Browser',
      inLanguage: 'en-IN',
      url: canonicalUrl,
      isAccessibleForFree: true,
      description: entry.description,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
    });
  } else if (entry.path === '/screener') {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: 'PaperPe NSE Stock RSI & MACD Technical Screener',
      applicationCategory: 'FinanceApplication',
      operatingSystem: 'Web Browser',
      inLanguage: 'en-IN',
      url: canonicalUrl,
      isAccessibleForFree: true,
      description: entry.description,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
    });
  } else if (entry.path === '/contests' || entry.path === '/leaderboard') {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: 'PaperPe Equal-Capital Risk-Adjusted Paper Trading Battles',
      applicationCategory: 'FinanceApplication',
      operatingSystem: 'Web Browser',
      inLanguage: 'en-IN',
      url: canonicalUrl,
      isAccessibleForFree: true,
      description: entry.description,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
    });
  } else if (entry.path === '/today' || entry.path === '/mood' || entry.path === '/news' || entry.path === '/events' || entry.path === '/insider') {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: label,
      applicationCategory: 'FinanceApplication',
      operatingSystem: 'Web Browser',
      inLanguage: 'en-IN',
      url: canonicalUrl,
      isAccessibleForFree: true,
      description: entry.description,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
    });
  }

  const routeFaqs = getRouteFaqs(entry.path);
  if (routeFaqs && routeFaqs.length > 0) {
    schemas.push(buildFaqSchema(routeFaqs));
  }

  return schemas;
}
