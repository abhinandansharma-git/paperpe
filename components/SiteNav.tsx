'use client';

import Link from 'next/link';
import BrandLogo from './BrandLogo';
import { usePathname, useRouter } from 'next/navigation';
import { useState, useRef, useEffect } from 'react';
import { signOutFirebase, subscribeAuthState } from '@/lib/firebase/client';
import type { User as FirebaseUser } from 'firebase/auth';
import {
  ChevronDown,
  Menu,
  X,
  LineChart,
  Target,
  Search,
  Calculator,
  Gauge,
  Newspaper,
  Calendar,
  Trophy,
  BookOpen,
  BarChart3,
  Zap,
  Lock,
  Bell,
  ArrowUpRight,
  Compass,
  Shield,
  Sun,
  Moon,
  Percent,
  FileSpreadsheet,
  Coins,
  LogOut,
} from 'lucide-react';
import { useTheme } from '@/components/ThemeProvider';

type NavItem = {
  href: string;
  label: string;
  desc: string;
  icon: any;
  badge?: string;
};

const NAV_GROUPS: { id: string; label: string; items: NavItem[] }[] = [
  {
    id: 'offer',
    label: 'What We Offer',
    items: [
      { href: '/trade', label: 'Paper Trading Terminal', desc: 'Full F&O desk, lots, expiry, SL orders', icon: Zap, badge: 'FREE' },
      { href: '/trade?mode=replay', label: 'Historical Replay Mode', desc: 'Step 5m sessions + Click-Candle X-Ray', icon: LineChart },
      { href: '/trade?panel=options', label: 'Option Chain + Payoff', desc: 'Index and stock strikes with expiry curve', icon: Target },
      { href: '/options', label: 'Full Options Chain', desc: 'NIFTY, BANKNIFTY & stock OI + Greeks', icon: Compass },
      { href: '/screener', label: 'Stock Screener', desc: 'Breakouts, RSI & volume scans', icon: Search },
      { href: '/pricing', label: 'Free vs Premium', desc: 'Premium ₹399/month · AI Coach & refill', icon: Zap, badge: '₹399' },
      { href: '/indicators', label: 'Pine Script Indicators', desc: 'One-time TradingView scripts, separate catalog', icon: BarChart3 },
    ],
  },
  {
    id: 'tools',
    label: 'Tools',
    items: [
      { href: '/tools', label: 'All 22 Calculators', desc: 'F&O, Interest, SIP, Tax & MCX hub', icon: Compass },
      { href: '/calculator', label: 'Option Greeks & BSM', desc: 'Black-Scholes price, Delta, Theta', icon: Calculator },
      { href: '/tools/interest', label: 'Interest & Compounding', desc: 'Compound/Simple + real inflation value', icon: Percent },
      { href: '/tools/sip', label: 'SIP & Step-Up SIP', desc: 'Mutual fund & ETF wealth planner', icon: BarChart3 },
      { href: '/tools/vix-range', label: 'India VIX Expected Range', desc: '1-SD & 2-SD expiry bands from VIX', icon: Compass },
      { href: '/tools/brokerage', label: 'Brokerage & MTF Costs', desc: 'Zerodha, Dhan, Groww & Angel One', icon: Shield },
      { href: '/tools/mcx-tick', label: 'MCX Tick & P&L', desc: 'Gold, Silver, Crude & Natural Gas', icon: Coins },
      { href: '/tools/tax-turnover', label: 'F&O Turnover & CG Tax', desc: 'Audit check, STCG 20% & LTCG 12.5%', icon: FileSpreadsheet },
      { href: '/max-pain', label: 'Max Pain & Live PCR', desc: 'Live NSE option chain equilibrium', icon: Gauge },
    ],
  },
  {
    id: 'insights',
    label: 'Markets & Insights',
    items: [
      { href: '/today', label: "Today's Outlook", desc: 'Daily market readiness score', icon: Compass },
      { href: '/mood', label: 'Market Mood Meter', desc: 'India VIX, FII flow & breadth', icon: Gauge },
      { href: '/news', label: 'Market News', desc: 'RBI, earnings & sector movers', icon: Newspaper },
      { href: '/events', label: 'Events Calendar', desc: 'RBI, FOMC, expiry & Budget dates', icon: Calendar },
      { href: '/insider', label: 'Insider & Bulk Deals', desc: 'Institutional FII/DII block flows', icon: Lock, badge: 'PRO' },
    ],
  },
  {
    id: 'community',
    label: 'Track & Compete',
    items: [
      { href: '/dashboard', label: 'Dashboard', desc: 'Purchases, downloads & account', icon: BarChart3 },
      { href: '/journal', label: 'Fitbit Trade Journal', desc: 'Weekdays, emotions, scorecard PNG', icon: BookOpen },
      { href: '/analytics', label: 'Edge Analytics', desc: 'IST time windows & drawdown', icon: LineChart },
      { href: '/contests', label: 'Community Battles', desc: '₹10L equal risk-adjusted cups', icon: Zap },
      { href: '/leaderboard', label: 'Risk Leaderboard', desc: 'Lowest drawdown & consistency ranks', icon: Trophy },
      { href: '/alerts', label: 'Price Alerts', desc: 'Instant level & breakout triggers', icon: Bell },
      { href: '/brokers', label: 'Compare Brokers', desc: 'Honest Indian broker breakdown', icon: Shield },
    ],
  },
];

export default function SiteNav() {
  const path = usePathname() || '/';
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [authUser, setAuthUser] = useState<FirebaseUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const unsub = subscribeAuthState((u) => {
      setAuthUser(u);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  const isAdminUser = authUser?.email?.trim().toLowerCase() === 'data.abhinandan73@gmail.com';
  const displayName =
    authUser?.displayName?.trim() ||
    authUser?.email?.split('@')[0] ||
    'Account';
  const initials = displayName
    .split(/[\s._-]+/)
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() || 'U';

  const handleLogout = async () => {
    await signOutFirebase();
    setMobileOpen(false);
    if (path.startsWith('/dashboard') || path.startsWith('/admin')) {
      router.push('/');
    }
  };

  useEffect(() => {
    setOpenMenu(null);
    setMobileOpen(false);
  }, [path]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (path.startsWith('/admin')) return null;

  return (
    <header
      ref={navRef}
      className="sticky top-0 z-50 border-b border-[#dde1d7] bg-white/95 text-[#0d0f0d] backdrop-blur-xl transition-colors duration-200 dark:border-[#262b25] dark:bg-[#000000]/95 dark:text-[#f7f8f5]"
    >
      <div className="mx-auto flex h-[4.5rem] max-w-7xl items-center justify-between px-6">
        <div className="flex items-center gap-8">
          <Link href="/" className="group flex items-center">
            <BrandLogo size="md" />
          </Link>

          <nav className="hidden items-center gap-1 lg:flex">
            {NAV_GROUPS.map((group) => {
              const isOpen = openMenu === group.id;
              const hasActiveChild = group.items.some(
                (i) => path === i.href || (i.href !== '/' && path.startsWith(i.href))
              );
              return (
                <div
                  key={group.id}
                  className="relative"
                  onMouseEnter={() => setOpenMenu(group.id)}
                  onMouseLeave={() => setOpenMenu(null)}
                >
                  <button
                    type="button"
                    onClick={() => setOpenMenu(isOpen ? null : group.id)}
                    className={`flex items-center gap-1 rounded-full px-3.5 py-2 text-[14px] font-medium transition-colors ${
                      isOpen || hasActiveChild
                        ? 'bg-[#0d0f0d] text-[#CCFF00] dark:bg-[#1a1e1a] dark:text-[#CCFF00] dark:ring-1 dark:ring-[#CCFF00]/30'
                        : 'text-[#464c44] hover:bg-[#f4f6f1] hover:text-[#0d0f0d] dark:text-[#d4d9d2] dark:hover:bg-white/10 dark:hover:text-white'
                    }`}
                  >
                    {group.label}
                    <ChevronDown
                      className={`h-3.5 w-3.5 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#CCFF00]' : ''
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="absolute left-0 top-full pt-2">
                      <div className="w-[340px] rounded-2xl border border-[#dde1d7] bg-white p-2 text-[#0d0f0d] shadow-[0_28px_70px_-16px_rgba(0,0,0,0.16)] dark:border-[#262b25] dark:bg-[#0e110e] dark:text-[#f7f8f5] dark:shadow-[0_28px_70px_-16px_rgba(0,0,0,0.85)]">
                        <div className="grid gap-1">
                          {group.items.map((item) => {
                            const Icon = item.icon;
                            const active = path === item.href;
                            return (
                              <Link
                                key={item.href}
                                href={item.href}
                                onClick={() => setOpenMenu(null)}
                                className={`group flex items-start gap-3 rounded-xl px-3 py-2.5 transition-colors ${
                                  active
                                    ? 'bg-[#f4f6f1] text-[#0d0f0d] dark:bg-[#1a1e1a] dark:text-white'
                                    : 'text-[#464c44] hover:bg-[#f4f6f1] hover:text-[#0d0f0d] dark:text-[#b5bbb3] dark:hover:bg-white/[0.06] dark:hover:text-white'
                                }`}
                              >
                                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#f4f6f1] text-[#0d0f0d] transition-colors group-hover:bg-[#0d0f0d] group-hover:text-[#CCFF00] dark:bg-[#1a1e1a] dark:text-[#CCFF00] dark:group-hover:bg-[#CCFF00] dark:group-hover:text-black">
                                  <Icon className="h-4 w-4" />
                                </span>
                                <span className="min-w-0 flex-1">
                                  <span className="flex items-center gap-2 text-sm font-semibold text-[#0d0f0d] dark:text-white">
                                    {item.label}
                                    {item.badge && (
                                      <span className="rounded-full bg-[#00C805]/15 px-1.5 py-0.5 text-[10px] font-semibold tracking-wider text-[#008f04] dark:bg-[#CCFF00]/15 dark:text-[#CCFF00]">
                                        {item.badge}
                                      </span>
                                    )}
                                  </span>
                                  <span className="mt-0.5 block text-xs text-[#464c44] dark:text-[#b5bbb3]">
                                    {item.desc}
                                  </span>
                                </span>
                              </Link>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            <Link
              href="/learn"
              className={`rounded-full px-3.5 py-2 text-[14px] font-medium transition-colors ${
                path.startsWith('/learn') || path.startsWith('/blog')
                  ? 'bg-[#0d0f0d] text-[#CCFF00] dark:bg-[#1a1e1a] dark:text-[#CCFF00] dark:ring-1 dark:ring-[#CCFF00]/30'
                  : 'text-[#464c44] hover:bg-[#f4f6f1] hover:text-[#0d0f0d] dark:text-[#d4d9d2] dark:hover:bg-white/10 dark:hover:text-white'
              }`}
            >
              Learn
            </Link>
            <Link
              href="/indicators"
              className={`rounded-full px-3.5 py-2 text-[14px] font-medium transition-colors ${
                path.startsWith('/indicators')
                  ? 'bg-[#0d0f0d] text-[#CCFF00] dark:bg-[#1a1e1a] dark:text-[#CCFF00] dark:ring-1 dark:ring-[#CCFF00]/30'
                  : 'text-[#464c44] hover:bg-[#f4f6f1] hover:text-[#0d0f0d] dark:text-[#d4d9d2] dark:hover:bg-white/10 dark:hover:text-white'
              }`}
            >
              Indicators
            </Link>
          </nav>
        </div>

        {/* Right Actions + Theme Toggle */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={theme === 'dark' ? 'Switch to Light mode' : 'Switch to Dark mode'}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#dde1d7] bg-[#f4f6f1] px-3 text-xs font-semibold text-[#0d0f0d] transition-colors hover:border-[#0d0f0d] dark:border-[#262b25] dark:bg-[#141714] dark:text-[#f7f8f5] dark:hover:border-[#CCFF00]"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="h-3.5 w-3.5 text-[#CCFF00]" />
                <span className="hidden sm:inline">Light</span>
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5 text-[#0d0f0d]" />
                <span className="hidden sm:inline">Dark</span>
              </>
            )}
          </button>

          {authUser ? (
            <div className="hidden items-center gap-2 sm:flex">
              {isAdminUser && (
                <Link
                  href="/admin"
                  className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#0d0f0d] px-3.5 text-xs font-semibold text-[#CCFF00] transition-colors hover:opacity-90 dark:bg-[#CCFF00] dark:text-black"
                >
                  <Shield className="h-3.5 w-3.5" />
                  <span>Admin</span>
                </Link>
              )}
              <Link
                href="/dashboard"
                title={authUser.email || displayName}
                className="inline-flex items-center gap-2 rounded-full border border-[#dde1d7] bg-[#f4f6f1] py-1.5 pl-1.5 pr-3.5 text-sm font-semibold text-[#0d0f0d] transition-all hover:border-[#0d0f0d] dark:border-[#262b25] dark:bg-[#141714] dark:text-white dark:hover:border-[#CCFF00]"
              >
                {authUser.photoURL ? (
                  <img
                    src={authUser.photoURL}
                    alt={displayName}
                    className="h-6 w-6 rounded-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0d0f0d] text-[11px] font-bold text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black">
                    {initials}
                  </span>
                )}
                <span className="max-w-[140px] truncate">{displayName}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                title="Log out"
                aria-label="Log out"
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#dde1d7] bg-white px-3 text-xs font-semibold text-[#464c44] transition-colors hover:border-[#FF5000]/50 hover:text-[#FF5000] dark:border-[#262b25] dark:bg-transparent dark:text-[#b5bbb3] dark:hover:border-[#FF5000]/60 dark:hover:text-[#FF5000]"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden md:inline">Log out</span>
              </button>
            </div>
          ) : authReady ? (
            <>
              <Link
                href="/login"
                className="hidden rounded-full border border-[#dde1d7] bg-white px-4 py-2 text-sm font-medium text-[#0d0f0d] transition-all hover:border-[#0d0f0d] hover:bg-[#f4f6f1] dark:border-[#262b25] dark:bg-transparent dark:text-white dark:hover:border-white/50 dark:hover:bg-white/10 sm:inline-flex"
              >
                Log in
              </Link>
              <Link
                href="/signup"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#0d0f0d] px-4 py-2.5 text-sm font-semibold tracking-tight text-[#CCFF00] transition-all duration-200 hover:-translate-y-px hover:bg-neutral-800 dark:bg-[#CCFF00] dark:text-black dark:hover:bg-[#d9ff33]"
              >
                Sign up
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </>
          ) : (
            <div className="hidden h-9 w-[168px] sm:block" aria-hidden="true" />
          )}
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#dde1d7] text-[#0d0f0d] transition-colors hover:bg-[#f4f6f1] dark:border-[#262b25] dark:text-white dark:hover:bg-white/10 lg:hidden"
            aria-label="Toggle menu"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((v) => !v)}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="max-h-[calc(100vh-4.5rem)] overflow-y-auto border-t border-[#dde1d7] bg-white px-6 py-6 text-[#0d0f0d] dark:border-[#262b25] dark:bg-[#080a08] dark:text-[#f7f8f5] lg:hidden">
          <div className="space-y-6">
            {NAV_GROUPS.map((group) => (
              <div key={group.id}>
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#008f04] dark:text-[#CCFF00]">
                  {group.label}
                </p>
                <div className="grid gap-1 sm:grid-cols-2">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-[#0d0f0d] hover:bg-[#f4f6f1] dark:text-[#d4d9d2] dark:hover:bg-[#141714]"
                      >
                        <Icon className="h-4 w-4 text-[#008f04] dark:text-[#CCFF00]" />
                        <span>{item.label}</span>
                        {item.badge && (
                          <span className="ml-auto rounded-full bg-[#00C805]/15 px-1.5 py-0.5 text-[10px] font-semibold text-[#008f04] dark:bg-[#CCFF00]/15 dark:text-[#CCFF00]">
                            {item.badge}
                          </span>
                        )}
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}

            <div className="flex flex-wrap gap-3 border-t border-[#dde1d7] pt-5 dark:border-[#262b25]">
              <Link
                href="/learn"
                onClick={() => setMobileOpen(false)}
                className="rounded-full border border-[#dde1d7] bg-[#f4f6f1] px-4 py-2 text-sm text-[#0d0f0d] dark:border-[#262b25] dark:bg-[#141714] dark:text-[#f7f8f5]"
              >
                Courses
              </Link>
              <Link
                href="/blog"
                onClick={() => setMobileOpen(false)}
                className="rounded-full border border-[#dde1d7] bg-[#f4f6f1] px-4 py-2 text-sm text-[#0d0f0d] dark:border-[#262b25] dark:bg-[#141714] dark:text-[#f7f8f5]"
              >
                Blog
              </Link>
              {authUser ? (
                <>
                  {isAdminUser && (
                    <Link
                      href="/admin"
                      onClick={() => setMobileOpen(false)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#0d0f0d] px-4 py-2 text-sm font-semibold text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black"
                    >
                      <Shield className="h-4 w-4" /> Admin
                    </Link>
                  )}
                  <Link
                    href="/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex items-center gap-2 rounded-full border border-[#dde1d7] bg-[#f4f6f1] py-1.5 pl-2 pr-4 text-sm font-semibold text-[#0d0f0d] dark:border-[#262b25] dark:bg-[#141714] dark:text-[#f7f8f5]"
                  >
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0d0f0d] text-[11px] font-bold text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black">
                      {initials}
                    </span>
                    <span className="max-w-[180px] truncate">{displayName}</span>
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#FF5000]/40 px-4 py-2 text-sm font-semibold text-[#FF5000]"
                  >
                    <LogOut className="h-4 w-4" /> Log out
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-full border border-[#dde1d7] bg-[#f4f6f1] px-4 py-2 text-sm text-[#0d0f0d] dark:border-[#262b25] dark:bg-[#141714] dark:text-[#f7f8f5]"
                  >
                    Log in
                  </Link>
                  <Link
                    href="/signup"
                    onClick={() => setMobileOpen(false)}
                    className="rh-pill-dark px-5 py-2 text-sm"
                  >
                    Get started free
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
