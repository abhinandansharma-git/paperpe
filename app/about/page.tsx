import Link from 'next/link';
import { ArrowUpRight, Check } from 'lucide-react';

export default function About() {
  return (
    <main className="min-h-screen bg-theme-bg text-theme-ink transition-colors">
      <section className="border-b border-theme-border bg-theme-soft px-6 py-20 text-theme-ink">
        <div className="mx-auto max-w-4xl">
          <p className="rh-kicker">Our Mission</p>
          <h1 className="rh-serif mt-4 text-4xl font-normal leading-[1.03] text-theme-ink md:text-6xl">
            Everyone deserves a safe place to learn the markets before risking savings.
          </h1>
          <p className="mt-6 max-w-2xl text-[17px] leading-7 text-theme-muted">
            PaperPe is built in India for Indian retail traders — combining NSE index F&amp;O and MCX commodity simulation with transparent risk tools.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-6 py-16">
        <div className="space-y-12">
          <div>
            <h2 className="rh-serif text-3xl font-normal text-theme-ink">Why we built PaperPe</h2>
            <p className="mt-4 text-[17px] leading-7 text-theme-muted">
              Too many first-time traders lose capital in their very first month — not because they lack intelligence, but because they never practiced contract sizing, expiry decay, and risk limits in realistic conditions first.
            </p>
          </div>

          <div className="rh-surface-panel bg-theme-soft p-8">
            <h2 className="rh-serif text-3xl font-normal text-theme-ink">What makes us different</h2>
            <ul className="mt-6 space-y-4 text-[15px] text-theme-muted">
              {[
                { title: 'Real Indian market contracts', desc: 'NSE index F&O, all 218 NSE stock futures and options, and MCX GOLD, SILVER, CRUDEOIL, NATURALGAS plus minis.' },
                { title: 'Honest math before entry', desc: 'Brokerage, STT, SPAN margin, Greeks, Max Pain, and PCR built in.' },
                { title: 'Built for India', desc: 'Aligned to NSE 9:15 AM – 3:30 PM and MCX evening trading hours.' },
                { title: 'Free terminal, Premium Coach', desc: 'Free gets the full paper terminal and one ₹10L book. Premium ₹399/month adds AI Coach diagnosis and refill. Pine Scripts stay separate.' },
              ].map((item) => (
                <li key={item.title} className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#0d0f0d] text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black">
                    <Check className="h-3 w-3" />
                  </span>
                  <span>
                    <strong className="text-theme-ink">{item.title}</strong> — {item.desc}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-3xl border border-theme-border bg-theme-soft p-8">
            <p className="rh-kicker">Data Sources &amp; Compliance</p>
            <h2 className="rh-serif mt-2 text-2xl font-normal text-theme-ink md:text-3xl">
              Delayed market data for educational simulation &amp; zero cash prizes.
            </h2>
            <div className="mt-4 space-y-3 text-sm leading-6 text-theme-muted">
              <p>
                <strong className="text-theme-ink">Market Data Provenance:</strong> PaperPe does not claim real-time NSE/MCX exchange vendor feeds. Index and equity reference prices (<code className="rh-mono text-xs">^NSEI</code>, <code className="rh-mono text-xs">^NSEBANK</code>, <code className="rh-mono text-xs">NIFTY_FIN_SERVICE.NS</code>, and NSE large-cap tickers) along with COMEX Gold &amp; WTI Crude INR parity (<code className="rh-mono text-xs">GC=F</code>, <code className="rh-mono text-xs">CL=F</code>, <code className="rh-mono text-xs">USDINR=X</code>) pull from public delayed Yahoo Finance endpoints (20s cache) with deterministic session replay and Black-Scholes-Merton spot-anchored option chain modeling.
              </p>
              <p>
                <strong className="text-theme-ink">Execution Realism Engine:</strong> Every simulated order on <code className="rh-mono text-xs">/trade</code> factors in Indian discount-broker brokerage (₹20/order), STT/CTT, SEBI &amp; exchange charges, 18% GST, stamp duty, bid-ask slippage modeling, 3:15 PM MIS square-off simulation, expiry settlement, and SPAN/exposure margin checks.
              </p>
              <p>
                <strong className="text-theme-ink">Strictly Educational Simulator:</strong> All ₹10,00,000 virtual balances, leaderboard ranks, and Weekly Battles carry zero entry fees, zero cash payouts, and virtual badges only. PaperPe is not a SEBI-registered investment adviser or stockbroker.
              </p>
            </div>
          </div>

          <div className="rounded-3xl border border-theme-border bg-theme-card p-8">
            <p className="rh-kicker">Team &amp; Ownership</p>
            <h2 className="rh-serif mt-2 text-2xl font-normal text-theme-ink md:text-3xl">
              Independent &amp; bootstrapped in India.
            </h2>
            <p className="mt-3 text-sm leading-6 text-theme-muted">
              PaperPe is built and maintained by <strong className="text-theme-ink">Abhinandan Sharma</strong> and the PaperPe engineering team — created after seeing first-time retail F&amp;O and MCX traders lose savings to position-sizing mistakes, zero stop-losses, and unpriced brokerage drag. The paper terminal and 22+ Indian calculators stay free; Premium ₹399/month funds AI Coach, and Pine Scripts remain a separate one-time catalog.
            </p>
            <p className="mt-3 text-sm text-theme-muted">
              Questions, audits, or feedback:{' '}
              <a href="mailto:hello@paperpe.in" className="font-semibold text-[#009E04] hover:underline dark:text-[#CCFF00]">
                hello@paperpe.in
              </a>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 border-t border-theme-border pt-8">
            <Link href="/signup" className="rh-pill-dark">
              Create free account <ArrowUpRight className="h-4 w-4 text-[#CCFF00] dark:text-black" />
            </Link>
            <Link href="/trade" className="rh-pill-outline-light">
              Open Practice Desk
            </Link>
            <Link href="/tools" className="rh-pill-outline-light">
              Explore free tools
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
