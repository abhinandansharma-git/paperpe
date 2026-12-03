'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowUpRight } from 'lucide-react';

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
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0d0f0d] text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black">
                <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                  <path d="M19.5 3.5C13.2 4.1 8.2 7.8 5.6 13.7L4 17.5l2.2 1 1.6-3.7c1.9.4 4.2.1 6.3-1.1 2.9-1.7 5-5.1 5.4-10.2zM9.2 12.6c1.5-2.5 3.9-4.5 6.8-5.5-.9 2.5-2.6 4.4-4.7 5.3-.7.3-1.4.3-2.1.2z" />
                </svg>
              </span>
              <span className="text-xl font-semibold tracking-[-0.03em] text-[#0d0f0d] dark:text-white">
                PaperPe
              </span>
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

        <div className="mt-16 border-t border-[#dde1d7] pt-8 text-xs leading-6 text-[#5c625a] dark:border-white/10 dark:text-neutral-500">
          <p className="font-semibold text-[#0d0f0d] dark:text-neutral-300">
            Educational &amp; Simulation Disclosures
          </p>
          <p className="mt-2 max-w-5xl">
            PaperPe is an educational market simulation and analytics platform built for Indian retail traders. Virtual capital (₹10,00,000) has no monetary value, cannot be withdrawn, and does not involve real-money brokerage execution. Nothing on PaperPe constitutes SEBI-registered investment advice, portfolio management, or a recommendation to buy or sell any security or derivative contract. Trading Futures &amp; Options involves substantial risk of loss in live markets.
          </p>
          <div className="mt-6 flex flex-col items-start justify-between gap-4 border-t border-[#dde1d7] pt-6 dark:border-white/10 sm:flex-row sm:items-center">
            <p>© {new Date().getFullYear()} PaperPe Technologies. Built in India.</p>
            <div className="flex flex-wrap gap-6 text-[#464c44] dark:text-neutral-400">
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
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
