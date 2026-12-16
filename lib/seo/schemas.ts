import { ROOT_DOMAIN } from './subdomains';

export interface SchemaRouteEntry {
  path: string;
  title: string;
  description: string;
  isCalculator?: boolean;
}

export const PAPERPE_FOUNDER = {
  '@type': 'Person',
  name: 'Abhinandan Sharma',
  url: `https://${ROOT_DOMAIN}/about`,
  jobTitle: 'Founder & Lead Engineer',
  worksFor: {
    '@type': 'Organization',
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
    'India’s educational paper trading simulator, AI trading coach, and 22-calculator suite for NSE F&O and MCX commodities.',
  logo: {
    '@type': 'ImageObject',
    url: `https://${ROOT_DOMAIN}/brand/og-card.png`,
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
  sameAs: [
    'https://twitter.com/paperpe_in',
    'https://www.instagram.com/paperpe.in/',
    'https://www.youtube.com/@PaperPe_in',
    'https://t.me/paperpe_in',
    'https://www.facebook.com/1542569392265528',
    'https://www.reddit.com/user/Paperpe_in/',
  ],
};

export const HOME_FAQS = [
  {
    q: 'Is any real money at risk on PaperPe?',
    a: 'Never. PaperPe simulates trading with ₹10,00,000 in virtual capital. You cannot deposit or withdraw virtual funds, and simulated losses never affect your bank account.',
  },
  {
    q: 'Do I need a demat account, broker, or KYC?',
    a: 'No. You only need an email or Google sign-in for your practice account. All calculators and market intelligence tools work immediately without login.',
  },
  {
    q: 'Which Indian markets and instruments are covered?',
    a: 'PaperPe covers NSE index derivatives (NIFTY, BANKNIFTY, FINNIFTY), MCX commodities (GOLDM, CRUDEOILM), and top NSE large-cap cash equities.',
  },
  {
    q: 'How do the TradingView indicators work?',
    a: 'Our Pine Script indicators (ARIA SUPREME ₹2,999, OI Pulse ₹999, Fear & Greed ₹499, Smart S/R ₹999 — or ₹3,999 for the complete bundle) are one-time purchases that work even on free TradingView plans.',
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
    paperpe: 'NIFTY (65), BANKNIFTY (30), FINNIFTY (60), GOLDM, CRUDEOILM',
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
    paperpe: '8 behavioral detectors + Replay X-Ray + Ready-to-Go-Live score',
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
  '/today': [
    {
      q: 'How does PaperPe’s "Should I Trade Today?" market regime checklist work?',
      a: 'It scores India VIX volatility regime, trend clarity, opening range behavior, and upcoming RBI/FOMC/NSE expiry catalysts so traders reduce size or stand aside on choppy no-edge days.',
    },
  ],
  '/mood': [
    {
      q: 'What signals drive the PaperPe India Market Mood Meter?',
      a: 'It combines India VIX level/direction, NIFTY Put-Call Ratio (PCR), market breadth, and FII/DII flow bias into a quick Extreme Fear to Extreme Greed gauge.',
    },
  ],
  '/news': [
    {
      q: 'What macro events move NSE NIFTY and MCX prices most sharply?',
      a: 'RBI MPC rate decisions, Union Budget announcements, India CPI/GDP prints, US FOMC rate guidance, US CPI/NFP releases, and weekly EIA crude inventory reports.',
    },
  ],
  '/events': [
    {
      q: 'Why track NSE expiry dates alongside RBI MPC and US FOMC meetings?',
      a: 'Major macro events spike Implied Volatility (IV) beforehand and trigger sharp IV crush afterward, dramatically altering option pricing for both CE/PE buyers and Iron Condor sellers.',
    },
  ],
  '/insider': [
    {
      q: 'Why do Indian F&O traders compare FII flows against DII flows?',
      a: 'Tracking net FII vs DII daily cash and derivatives positioning helps gauge whether domestic mutual fund/institutional buying is absorbing foreign outflows rather than reacting to single headlines.',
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
    schemas.push(
      buildFaqSchema([
        {
          q: 'How much virtual capital does PaperPe give on /trade?',
          a: 'Signed-in PaperPe accounts get ₹10,00,000 in simulated virtual capital at ₹0 forever, with zero KYC or demat linking required.',
        },
        {
          q: 'Does PaperPe simulate real Indian brokerage, STT, slippage, and margin?',
          a: 'Yes. PaperPe applies discount-broker ₹20/order fees, STT/CTT, SEBI and exchange charges, 18% GST, stamp duty, bid-ask slippage, SPAN margin checks, and 3:15 PM MIS intraday square-off.',
        },
        {
          q: 'Can I replay past NIFTY, BANKNIFTY, or MCX GOLDM sessions candle by candle?',
          a: 'Yes. Replay Mode on /trade lets you step through historical 5-minute sessions, place simulated orders, and click any candle for an AI VWAP/RSI/liquidity explanation.',
        },
      ])
    );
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
    schemas.push(
      buildFaqSchema([
        {
          q: 'What does PaperPe Trading Academy include for free?',
          a: 'PaperPe Academy includes 6 structured tracks, 18 interactive lessons with INR examples, a 16-term jargon buster, 3 live sandboxes (Theta Decay, 1% Lot Sizer, Option Expiry Payoff), Hindi guides, and a Go-Live Readiness checklist for ₹0.',
        },
        {
          q: 'How do I know when I am ready to move from paper trading to a live broker?',
          a: 'PaperPe’s Ready to Go Live meter tracks ≥25 closed simulated trades, positive profit factor, controlled max drawdown, consistent stop-loss usage, and ≤2% risk per trade.',
        },
      ])
    );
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
    schemas.push(
      buildFaqSchema([
        {
          q: 'Do PaperPe Pine Script indicators require a paid TradingView subscription?',
          a: 'No. Every PaperPe indicator works on a free TradingView account and is delivered as a one-time lifetime purchase with no monthly subscription.',
        },
        {
          q: 'How are indicators delivered after Razorpay payment?',
          a: 'Immediately after payment confirmation, your .zip package (Pine Script source + installation instructions) unlocks in your PaperPe dashboard and via confirmation email.',
        },
      ])
    );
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
      itemListElement: ['Zerodha', 'Dhan', 'Groww', 'Angel One', 'Upstox'].map((name, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: `${name} Discount Broker India`,
      })),
    });
    schemas.push(
      buildFaqSchema([
        {
          q: 'Which discount broker is best for TradingView options trading in India?',
          a: 'Dhan and Zerodha lead for F&O reliability and TradingView integration in India, though exact brokerage (typically ₹20 per executed order) and statutory STT/GST depend on turnover.',
        },
        {
          q: 'Should beginners open a broker account before paper trading?',
          a: 'Practice with virtual capital first until you prove positive risk-adjusted consistency across at least 25 simulated trades on PaperPe, then compare exact charges at brokerage.paperpe.in.',
        },
      ])
    );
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
    schemas.push(
      buildFaqSchema([
        {
          q: 'Can I view NSE NIFTY and BANKNIFTY option chain Open Interest without broker login?',
          a: 'Yes. PaperPe /options, /pcr, and /max-pain work at ₹0 with zero demat or broker login required.',
        },
        {
          q: 'How do Option Chain OI spikes help predict NIFTY expiry pins?',
          a: 'Heavy Call OI marks overhead resistance zones while concentrated Put OI acts as floor support; PaperPe /max-pain computes the exact strike where option writers incur minimum payout.',
        },
      ])
    );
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
    schemas.push(
      buildFaqSchema([
        {
          q: 'Are PaperPe charts built with TradingView Lightweight Charts?',
          a: 'Yes. PaperPe /charts runs interactive Lightweight Charts with 5m, 15m, 1h, and 1d timeframes, horizontal/trendline drawings, Click-a-Candle AI X-Ray, and fast strategy backtesting for ₹0.',
        },
      ])
    );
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
    schemas.push(
      buildFaqSchema([
        {
          q: 'How does PaperPe compute RSI-14 and MACD signals on /screener?',
          a: 'PaperPe /api/screener pulls delayed Yahoo Finance daily OHLCV bars for 16 large-cap NSE stocks and computes Wilder RSI(14) and MACD(12,26,9) server-side.',
        },
      ])
    );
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
    schemas.push(
      buildFaqSchema([
        {
          q: 'Are PaperPe weekly contests and campus rooms completely free with no cash entry fees?',
          a: 'Yes. Every battle uses equal ₹10,00,000 virtual capital, charges ₹0 entry fees, pays zero real-money prizes, and ranks participants by drawdown, discipline score, consistency streak, and risk-adjusted return.',
        },
      ])
    );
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

  const routeFaqs = TOOL_AND_INTEL_FAQS[entry.path];
  if (routeFaqs && routeFaqs.length > 0) {
    schemas.push(buildFaqSchema(routeFaqs));
  }

  return schemas;
}
