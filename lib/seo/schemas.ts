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
  }

  return schemas;
}
