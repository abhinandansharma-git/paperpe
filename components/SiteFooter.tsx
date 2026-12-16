'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowUpRight } from 'lucide-react';
import BrandLogo from './BrandLogo';
import { CALCULATOR_SUBDOMAINS, ROOT_DOMAIN } from '@/lib/seo/subdomains';

const FOOTER_COLUMNS = [
  {
    title: 'Product',
    links: [
      { label: 'Paper Trading', href: '/trade' },
      { label: 'Legend Charts', href: '/charts' },
      { label: 'Options Chain', href: '/options' },
      { label: 'Stock Screener', href: '/screener' },
      { label: 'TradingView Indicators', href: '/indicators' },
      { label: 'Dashboard', href: '/dashboard' },
    ],
  },
  {
    title: 'Free Tools',
    links: [
      { label: 'All 22 Calculators', href: '/tools' },
      { label: 'Interest Calculator', href: '/tools/interest' },
      { label: 'SIP & Step-Up SIP', href: '/tools/sip' },
      { label: 'Option Greeks & BSM', href: '/calculator' },
      { label: 'India VIX Range', href: '/tools/vix-range' },
      { label: 'Brokerage Calculator', href: '/tools/brokerage' },
      { label: 'F&O Tax & Turnover', href: '/tools/tax-turnover' },
    ],
  },
  {
    title: 'Learn & Insights',
    links: [
      { label: "Today's Outlook", href: '/today' },
      { label: 'Market Mood', href: '/mood' },
      { label: 'Market News', href: '/news' },
      { label: 'Events Calendar', href: '/events' },
      { label: 'Courses', href: '/learn' },
      { label: 'Trading Guides', href: '/blog' },
      { label: 'Compare Brokers', href: '/brokers' },
    ],
  },
  {
    title: 'Company & Legal',
    links: [
      { label: 'About PaperPe', href: '/about' },
      { label: 'Contact', href: '/contact' },
      { label: 'Support', href: '/support' },
      { label: 'Terms of Service', href: '/legal/terms' },
      { label: 'Privacy Policy', href: '/legal/privacy' },
      { label: 'Refund Policy', href: '/legal/refund' },
    ],
  },
];

export default function SiteFooter() {
  const path = usePathname() || '/';
  if (path.startsWith('/admin')) return null;

  return (
    <footer className="border-t border-[#dde1d7] bg-[#f4f6f1] text-[#464c44] transition-colors duration-200 dark:border-white/10 dark:bg-[#000000] dark:text-neutral-300">
      <div className="mx-auto max-w-7xl px-6 py-16 md:py-20">
        <div className="grid gap-12 lg:grid-cols-[1.35fr_2fr]">
          <div>
            <Link href="/" className="group inline-flex items-center">
              <BrandLogo size="lg" />
            </Link>

            <h2 className="rh-serif mt-6 max-w-sm text-3xl font-normal leading-[1.08] text-[#0d0f0d] dark:text-white">
              Practice Indian markets with the clarity of a live desk.
            </h2>

            <p className="mt-4 max-w-sm text-sm leading-6 text-[#464c44] dark:text-neutral-400">
              ₹10,00,000 virtual capital across NSE F&amp;O and MCX commodities, paired with professional calculators and TradingView indicators.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link href="/signup" className="rh-pill-dark">
                Start paper trading
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <a
                href="https://t.me/paperpe_in"
                target="_blank"
                rel="noopener noreferrer"
                className="rh-pill-outline-light text-xs"
              >
                Join @paperpe_in Telegram
              </a>
              <a href="mailto:hello@paperpe.in" className="rh-pill-outline-light text-xs">
                hello@paperpe.in
              </a>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {FOOTER_COLUMNS.map((col) => (
              <div key={col.title}>
                <p className="rh-kicker">{col.title}</p>
                <ul className="mt-4 space-y-2.5">
                  {col.links.map((item) => (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className="text-sm text-[#464c44] transition-colors hover:text-[#0d0f0d] dark:text-neutral-400 dark:hover:text-white"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 border-t border-[#dde1d7] pt-8 dark:border-white/10">
          <p className="rh-kicker">Direct Calculator Subdomains</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {CALCULATOR_SUBDOMAINS.map((item) => (
              <a
                key={item.subdomain}
                href={`https://${item.subdomain}.${ROOT_DOMAIN}`}
                className="rounded-full border border-[#dde1d7] bg-white px-3 py-1 text-xs font-medium text-[#464c44] transition-colors hover:border-[#0d0f0d] hover:text-[#0d0f0d] dark:border-white/10 dark:bg-[#121512] dark:text-neutral-400 dark:hover:border-[#CCFF00]/50 dark:hover:text-[#CCFF00]"
              >
                {item.subdomain}.{ROOT_DOMAIN}
              </a>
            ))}
          </div>
        </div>

        <div className="mt-10 border-t border-[#dde1d7] pt-8 text-xs leading-6 text-[#5c625a] dark:border-white/10 dark:text-neutral-500">
          <p className="font-semibold text-[#0d0f0d] dark:text-neutral-300">
            Educational &amp; Simulation Disclosures
          </p>
          <p className="mt-2 max-w-5xl">
            PaperPe uses delayed market data for educational simulation (public Yahoo Finance endpoints with 20s cache, COMEX/WTI INR parity, Black-Scholes-Merton modeled option chains, and historical session replay). Virtual capital (₹10,00,000) has no monetary value, cannot be withdrawn, carries zero entry fees or cash payouts (virtual badges only), and does not involve real-money brokerage execution. Nothing on PaperPe constitutes SEBI-registered investment advice, portfolio management, or a recommendation to buy or sell any security or derivative contract.
          </p>
          <div className="mt-6 flex flex-col items-start justify-between gap-4 border-t border-[#dde1d7] pt-6 dark:border-white/10 sm:flex-row sm:items-center">
            <p>© {new Date().getFullYear()} PaperPe Technologies. Built in India.</p>
            <div className="flex flex-wrap gap-6 text-[#464c44] dark:text-neutral-400">
              <a
                href="https://t.me/paperpe_in"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#0d0f0d] dark:hover:text-[#CCFF00]"
              >
                Telegram
              </a>
              <a
                href="https://twitter.com/paperpe_in"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#0d0f0d] dark:hover:text-[#CCFF00]"
              >
                X / Twitter
              </a>
              <Link href="/legal/terms" className="hover:text-[#0d0f0d] dark:hover:text-white">
                Terms
              </Link>
              <Link href="/legal/privacy" className="hover:text-[#0d0f0d] dark:hover:text-white">
                Privacy
              </Link>
              <Link href="/legal/refund" className="hover:text-[#0d0f0d] dark:hover:text-white">
                Refunds
              </Link>
              <Link href="/sitemap.xml" className="hover:text-[#0d0f0d] dark:hover:text-white">
                Sitemap
              </Link>
              <Link href="/sitemap-index.xml" className="hover:text-[#0d0f0d] dark:hover:text-white">
                Subdomain Sitemaps
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
