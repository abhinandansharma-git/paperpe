import type { Metadata } from 'next';
import {
  CALCULATOR_SUBDOMAINS,
  ROOT_DOMAIN,
  getSubdomainForPath,
  type SubdomainEntry,
} from './subdomains';

export { CALCULATOR_SUBDOMAINS, ROOT_DOMAIN, getSubdomainForPath };
export type { SubdomainEntry };

export interface RouteSeoEntry {
  path: string;
  title: string;
  description: string;
  keywords: string[];
  isCalculator?: boolean;
  category?: string;
  noindex?: boolean;
}

export const ROUTE_SEO: Record<string, RouteSeoEntry> = {
  '/': {
    path: '/',
    title: 'Paper Trading in India for NSE F&O and MCX | PaperPe',
    description:
      'Free Groww/Dhan-style paper terminal with ₹10 lakh virtual funds. Premium ₹399/month adds AI Coach diagnosis. Pine Scripts sold separately.',
    keywords: ['paper trading india', 'virtual trading nse', 'nifty options simulator', 'stock options paper trading', 'mcx paper trading'],
  },
  '/trade': {
    path: '/trade',
    title: 'Paper Trading Terminal — NSE F&O & MCX Virtual Desk | PaperPe',
    description:
      'Full paper terminal with lots, expiry, MIS/NRML/CNC, SL orders, and F&O option chains. One ₹10L book on Free. AI Coach diagnosis on Premium.',
    keywords: ['paper trading terminal india', 'virtual f&o simulator', 'practice options trading', 'stock options simulator india'],
  },
  '/charts': {
    path: '/charts',
    title: 'NSE & MCX Practice Charts and Strategy Backtesting | PaperPe',
    description: 'Explore NIFTY, BANKNIFTY, stocks and commodities with candlestick charts, delayed reference prices and simulated trades.',
    keywords: ['nifty live chart', 'banknifty candlestick chart', 'nse technical charts'],
  },
  '/options': {
    path: '/options',
    title: 'NSE Option Chain Example — Open Interest and IV | PaperPe',
    description: 'Learn to read calls, puts, changes in open interest and implied volatility by strike using a sample index and stock option chain.',
    keywords: ['nse option chain example', 'nifty open interest', 'banknifty option chain', 'stock option chain india'],
  },
  '/screener': {
    path: '/screener',
    title: 'NSE Stock & F&O Breakout Screener | PaperPe',
    description: 'Filter high-momentum NSE stocks and F&O setups by RSI, trend strength, and volume surges.',
    keywords: ['nse stock screener', 'indian stock momentum screener', 'rsi screener india'],
  },
  '/pricing': {
    path: '/pricing',
    title: 'PaperPe Pricing — Free Terminal vs Premium ₹399/month',
    description:
      'Free full paper terminal with one ₹10 lakh book. Premium ₹399/month adds AI Coach diagnosis, weekly digest, and refill. Pine Scripts sold separately.',
    keywords: ['paperpe pricing', 'paper trading premium india', 'ai trading coach'],
  },
  '/indicators': {
    path: '/indicators',
    title: 'TradingView Pine Script Indicators for NIFTY & MCX | PaperPe',
    description:
      'One-time TradingView Pine Script indicators for NSE NIFTY, BANKNIFTY, and MCX. Separate from PaperPe Premium ₹399/month.',
    keywords: ['tradingview indicators india', 'nifty buy sell indicator', 'pine script indicators'],
  },
  '/brokers': {
    path: '/brokers',
    title: 'Indian Discount Brokers Comparison (Zerodha, Dhan, Groww, Upstox) | PaperPe',
    description:
      'Compare brokerage fees, F&O features, TradingView integration, and reliability across leading Indian stock brokers.',
    keywords: ['best discount broker india', 'zerodha vs dhan vs groww', 'options trading broker india'],
  },
  '/blog': {
    path: '/blog',
    title: 'Indian Options, F&O & Risk Management Guides | PaperPe Blog',
    description:
      'Practical guides in English and Hindi on option chain reading, theta decay, IV crush, Iron Condors, position sizing, and MCX trading.',
    keywords: ['options trading blog india', 'f&o trading guides', 'option chain tutorial'],
  },
  '/learn': {
    path: '/learn',
    title: 'Trading Academy — Learn F&O, Option Greeks & Risk Limits | PaperPe',
    description: 'Structured free lessons for Indian retail traders covering Greeks, OI analysis, spreads, and risk management.',
    keywords: ['learn options trading india', 'f&o course free', 'trading academy india'],
  },
  '/about': {
    path: '/about',
    title: 'About PaperPe — India’s Risk-Free Trading Practice Platform',
    description: 'Why we built PaperPe to help Indian retail traders master sizing, expiry decay, and discipline risk-free.',
    keywords: ['about paperpe', 'paperpe india'],
  },
  '/connect': {
    path: '/connect',
    title: 'Follow PaperPe — Instagram, YouTube, Telegram and More',
    description: 'Find PaperPe on Instagram, YouTube, Telegram, Facebook, X and Reddit. Try a free calculator, start a paper trade or explore Hindi and English lessons.',
    keywords: ['PaperPe social channels', 'PaperPe Instagram', 'PaperPe YouTube'],
  },
  '/contact': {
    path: '/contact',
    title: 'Contact & Support Desk | PaperPe',
    description: 'Reach PaperPe support, orders, account recovery, or educator partnership desks.',
    keywords: ['contact paperpe', 'paperpe support'],
  },
  '/events': {
    path: '/events',
    noindex: true,
    title: 'F&O Events Calendar 2026 — RBI MPC, FOMC & NSE Expiry Dates | PaperPe',
    description:
      'Sample 2026 calendar of NSE F&O expiries, RBI policy meetings, FOMC rate decisions, and market-moving events.',
    keywords: ['rbi policy dates 2026', 'f&o expiry calendar', 'nse holiday events'],
  },
  '/mood': {
    path: '/mood',
    title: 'India Market Mood Meter (Fear & Greed Index) | PaperPe',
    description: 'Explore a sample Indian market sentiment score and the factors behind it, including volatility and the put-call ratio.',
    keywords: ['india fear and greed index', 'nifty market mood', 'market sentiment meter'],
  },
  '/today': {
    path: '/today',
    noindex: true,
    title: 'Should I Trade Today? Sample Market Checklist | PaperPe',
    description: 'See how a sample checklist groups volatility, market events and institutional activity for a simulated trading session.',
    keywords: ['market outlook today nifty', 'should i trade today', 'daily trading regime'],
  },
  '/news': {
    path: '/news',
    noindex: true,
    title: 'Sample Indian Stock Market News Brief | PaperPe',
    description: 'Explore example market headlines, sector moves and calendar events in a simulated Indian market briefing.',
    keywords: ['nifty market news', 'indian stock market updates', 'sebi rbi trading news'],
  },
  '/insider': {
    path: '/insider',
    noindex: true,
    title: 'FII / DII & Institutional Activity Example | PaperPe',
    description: 'Explore a sample of institutional flows and bulk deals in Indian equities. Learn how to read the FII and DII figures.',
    keywords: ['fii dii data today', 'institutional activity nse', 'bulk deals india'],
  },
  '/leaderboard': {
    path: '/leaderboard',
    title: 'Paper Trading Leaderboard — Top Indian Simulated Traders | PaperPe',
    description: 'See top-performing virtual F&O and MCX traders ranked by risk-adjusted return and consistency.',
    keywords: ['paper trading leaderboard', 'top virtual traders india'],
  },
  '/contests': {
    path: '/contests',
    title: 'Weekly Paper Trading Contests | PaperPe',
    description: 'Join risk-free NSE & MCX paper trading challenges and benchmark your strategy against peers.',
    keywords: ['paper trading contest india', 'virtual trading competition'],
  },
  '/legal/privacy': {
    path: '/legal/privacy',
    title: 'Privacy Policy | PaperPe',
    description: 'Privacy Policy detailing how PaperPe handles account and platform telemetry data.',
    keywords: ['paperpe privacy policy'],
  },
  '/legal/refund': {
    path: '/legal/refund',
    title: 'Refund & Cancellation Policy | PaperPe',
    description: 'Digital product refund terms and support process for PaperPe TradingView indicators.',
    keywords: ['paperpe refund policy'],
  },
  '/legal/terms': {
    path: '/legal/terms',
    title: 'Terms of Service | PaperPe',
    description: 'Terms and educational risk disclosures for using PaperPe virtual trading and calculators.',
    keywords: ['paperpe terms of service'],
  },
  '/login': {
    path: '/login',
    title: 'Sign In to Your ₹10L Paper Trading Account | PaperPe',
    description: 'Access your PaperPe virtual trading book, indicator downloads, and saved journal.',
    keywords: [],
    noindex: true,
  },
  '/signup': {
    path: '/signup',
    title: 'Create Free ₹10L Paper Trading Account | PaperPe',
    description: 'Start practicing NSE NIFTY F&O and MCX commodities risk-free with ₹10 lakh virtual capital.',
    keywords: ['paperpe signup', 'free paper trading account india'],
  },
  '/forgot-password': {
    path: '/forgot-password',
    title: 'Reset Password | PaperPe',
    description: 'Password recovery guidance for PaperPe accounts.',
    keywords: ['paperpe password reset'],
    noindex: true,
  },
  '/reset-password': {
    path: '/reset-password',
    title: 'Choose New Password | PaperPe',
    description: 'Choose a new password for your PaperPe account.',
    keywords: [],
    noindex: true,
  },
  '/support': {
    path: '/support',
    title: 'Customer Support | PaperPe',
    description: 'Account, Razorpay order, and TradingView indicator support for PaperPe users.',
    keywords: ['paperpe support'],
  },
  '/admin': {
    path: '/admin',
    title: 'Admin Console | PaperPe',
    description: 'Internal PaperPe admin console.',
    keywords: [],
    noindex: true,
  },
  '/dashboard': {
    path: '/dashboard',
    title: 'Your Paper Trading Dashboard | PaperPe',
    description: 'Manage your virtual portfolio, indicator downloads, and trading performance.',
    keywords: [],
    noindex: true,
  },
  '/alerts': {
    path: '/alerts',
    title: 'Price & OI Alerts | PaperPe',
    description: 'Configure personal market price and Open Interest alerts.',
    keywords: [],
    noindex: true,
  },
  '/analytics': {
    path: '/analytics',
    title: 'Trade Performance Analytics | PaperPe',
    description: 'Personal trade journal analytics and drawdown metrics.',
    keywords: [],
    noindex: true,
  },
  '/journal': {
    path: '/journal',
    title: 'Trading Journal | PaperPe',
    description: 'Personal simulated trade log and execution review.',
    keywords: [],
    noindex: true,
  },
  '/auth/callback': {
    path: '/auth/callback',
    title: 'Signing In... | PaperPe',
    description: 'Completing authentication redirect.',
    keywords: [],
    noindex: true,
  },
  '/brokerage-calculator': {
    path: '/tools/brokerage',
    title: 'NSE & MCX Brokerage Calculator — Zerodha, Dhan, Groww, Upstox | PaperPe',
    description:
      'Calculate exact F&O and equity brokerage, STT, SEBI charges, exchange transaction fees, GST, and stamp duty in India.',
    keywords: ['brokerage calculator india', 'f&o stt charges calculator', 'zerodha brokerage calculator'],
    isCalculator: true,
    category: 'FinanceApplication',
    noindex: true,
  },
};

for (const sub of CALCULATOR_SUBDOMAINS) {
  ROUTE_SEO[sub.targetPath] = {
    path: sub.targetPath,
    title: sub.title,
    description: sub.description,
    keywords: sub.keywords,
    isCalculator: sub.targetPath !== '/tools',
    category: sub.category,
  };
}

// Calculator subdomains are shortcuts to the same content as these public paths.
export function canonicalUrlFor(path: string) {
  return `https://${ROOT_DOMAIN}${path}`;
}

export function buildRouteMetadata(routePath: string): Metadata {
  const entry = ROUTE_SEO[routePath];
  const canonicalUrl = canonicalUrlFor(entry.path);

  return {
    title: entry.title,
    description: entry.description,
    keywords: entry.keywords,
    alternates: entry.noindex ? null : { canonical: canonicalUrl },
    robots: entry.noindex
      ? { index: false, follow: false, nocache: true }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            'max-image-preview': 'large',
            'max-snippet': -1,
          },
        },
    openGraph: {
      title: entry.title,
      description: entry.description,
      url: canonicalUrl,
      siteName: 'PaperPe',
      locale: 'en_IN',
      type: 'website',
      images: [{ url: '/brand/og-card.png', width: 1200, height: 630, alt: 'PaperPe' }],
    },
    twitter: {
      card: 'summary_large_image',
      site: '@paperpe_in',
      title: entry.title,
      description: entry.description,
      images: ['/brand/og-card.png'],
    },
  };
}

export function buildCalculatorSchema(entry: RouteSeoEntry, canonicalUrl: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: entry.title.replace(/\s*\|\s*PaperPe$/i, ''),
    description: entry.description,
    url: canonicalUrl,
    applicationCategory: entry.category || 'FinanceApplication',
    operatingSystem: 'Any',
    browserRequirements: 'Requires JavaScript',
    inLanguage: 'en-IN',
    isAccessibleForFree: true,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'INR',
    },
    publisher: { '@id': canonicalUrlFor('/#organization') },
  };
}
