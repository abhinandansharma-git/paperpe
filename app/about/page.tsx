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
                { title: 'Real Indian market contracts', desc: 'NIFTY, BANKNIFTY, GOLDM, SILVERM, and CRUDEOILM mechanics.' },
                { title: 'Honest math before entry', desc: 'Brokerage, STT, SPAN margin, Greeks, Max Pain, and PCR built in.' },
                { title: 'Built for India', desc: 'Aligned to NSE 9:15 AM – 3:30 PM and MCX evening trading hours.' },
                { title: 'Free practice & free calculators', desc: 'Zero hidden charges or KYC hurdles to begin learning.' },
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

          <div className="flex flex-wrap items-center gap-4 border-t border-theme-border pt-8">
            <Link href="/signup" className="rh-pill-dark">
              Create free account <ArrowUpRight className="h-4 w-4 text-[#CCFF00] dark:text-black" />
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
