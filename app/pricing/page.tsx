'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Check } from 'lucide-react';
import DeskUpgradeModal from '@/components/commerce/DeskUpgradeModal';
import { subscribeAuthState } from '@/lib/firebase/client';
import type { User as FirebaseUser } from 'firebase/auth';

const FREE_POINTS = [
  'Full Groww/Dhan-style paper terminal',
  'One ₹10,00,000 virtual book',
  'Index, stock F&O, cash, and MCX practice',
  'MARKET, LIMIT, SL, SL-M, MIS/NRML/CNC',
  'Option chain, Replay, Rule Lockout, Mistake Detector warnings',
  'No AI Coach diagnosis',
  'No reset after a wipeout',
];

const PREMIUM_POINTS = [
  'Everything in Free',
  'AI Coach diagnosis after closed trades',
  'Post-trade debrief and journal pattern review',
  'Weekly coach digest email',
  'Scorecard diagnosis and go-live readiness',
  'Refill the ₹10L book after losses',
];

const NOT_SOLD = [
  'Lifetime desk plans',
  'Real-money brokerage or KYC',
  'Pine Scripts bundled into Premium',
  'Indicator purchases unlocking Coach',
];

export default function PricingPage() {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [upgradeOpen, setUpgradeOpen] = useState(false);

  useEffect(() => subscribeAuthState(setUser), []);

  return (
    <main className="min-h-screen bg-theme-bg text-theme-ink">
      <section className="border-b border-theme-border bg-theme-soft px-6 py-16 md:py-20">
        <div className="mx-auto max-w-5xl">
          <p className="rh-kicker">What we sell</p>
          <h1 className="rh-serif mt-3 text-4xl font-normal md:text-6xl">Free terminal. Premium Coach.</h1>
          <p className="mt-4 max-w-2xl text-[17px] leading-7 text-theme-muted">
            PaperPe sells two products. Free is the full paper terminal with one ₹10L book. Premium is ₹399/month for AI Coach diagnosis and capital refill. Pine Scripts stay a separate one-time catalog.
          </p>
        </div>
      </section>

      <section className="mx-auto grid max-w-5xl gap-6 px-6 py-12 md:grid-cols-2">
        <div className="rounded-[2rem] border border-theme-border bg-theme-card p-8">
          <p className="rh-kicker">Free</p>
          <p className="rh-mono mt-3 text-4xl font-semibold">₹0</p>
          <ul className="mt-6 space-y-3 text-sm text-theme-muted">
            {FREE_POINTS.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#009E04] dark:text-[#CCFF00]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <Link href="/trade" className="rh-pill-dark mt-8 inline-flex">
            Start free paper trading <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="rounded-[2rem] border border-[#0d0f0d] bg-[#0d0f0d] p-8 text-white dark:border-[#CCFF00]/40 dark:bg-[#141714]">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#CCFF00]">Premium</p>
          <p className="rh-mono mt-3 text-4xl font-semibold">₹399/month</p>
          <ul className="mt-6 space-y-3 text-sm text-neutral-300">
            {PREMIUM_POINTS.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#CCFF00]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <button type="button" onClick={() => setUpgradeOpen(true)} className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#CCFF00] px-5 py-2.5 text-sm font-semibold text-black">
            Buy Premium ₹399/month <ArrowUpRight className="h-4 w-4" />
          </button>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 pb-16">
        <div className="rounded-[2rem] border border-theme-border bg-theme-card p-8">
          <p className="rh-kicker">Pine Scripts</p>
          <h2 className="rh-serif mt-2 text-3xl font-normal">Separate one-time catalog</h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-theme-muted">
            ARIA SUPREME, OI Pulse, Fear &amp; Greed, Smart S/R, and the bundle are TradingView scripts. Buying them does not unlock Premium, Coach, or refill.
          </p>
          <Link href="/indicators" className="rh-pill-outline-light mt-6 inline-flex">
            Browse Pine Scripts <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 rounded-[2rem] border border-theme-border bg-theme-soft p-8">
          <p className="rh-kicker">Not sold</p>
          <ul className="mt-4 grid gap-2 text-sm text-theme-muted md:grid-cols-2">
            {NOT_SOLD.map((item) => (
              <li key={item}>· {item}</li>
            ))}
          </ul>
        </div>
      </section>

      <DeskUpgradeModal
        open={upgradeOpen}
        reason="Premium ₹399/month unlocks AI Coach diagnosis, weekly digest, and ₹10L refill after a wipeout."
        userName={user?.displayName}
        userEmail={user?.email}
        onClose={() => setUpgradeOpen(false)}
      />
    </main>
  );
}
