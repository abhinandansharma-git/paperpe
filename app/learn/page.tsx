import Link from 'next/link';
import {
  BookOpen,
  ArrowUpRight,
  Zap,
  Calculator,
  Clock,
  ChevronRight,
  Languages,
  Check,
  X as CloseIcon,
} from 'lucide-react';
import InteractiveLabs from '@/components/learn/InteractiveLabs';
import LessonWorkspace from '@/components/learn/LessonWorkspace';
import { ACADEMY_TRACKS, GLOSSARY_TERMS, HINDI_GUIDES } from '@/lib/learn/curriculum';

const FEATURED_ARTICLES = [
  {
    slug: 'why-95-percent-traders-lose-money',
    title: 'Why 95% of F&O Traders Lose Money — And It Is Not About Intelligence',
    category: 'Trading Psychology',
    readTime: '11 min',
  },
  {
    slug: 'how-to-read-option-chain',
    title: 'How to Actually Read an Option Chain (Most Traders Miss 80% of the Data)',
    category: 'Options',
    readTime: '10 min',
  },
  {
    slug: 'theta-decay-options',
    title: 'Theta Decay: Why ₹130 Vanishes in 3 Days Without NIFTY Moving',
    category: 'Options',
    readTime: '9 min',
  },
  {
    slug: 'iv-crush-explained',
    title: 'IV Crush: Why NIFTY Moves Your Way on Event Days and Calls Still Lose',
    category: 'Options',
    readTime: '8 min',
  },
];

const PLATFORM_COMPARISON = [
  {
    platform: 'PaperPe Academy',
    highlight: true,
    theory: '6 Tracks + Hindi & English Guides',
    sim: '₹10L Virtual NSE & MCX Desk',
    labs: '3 Interactive Sandboxes + 22 Calculators',
    indiaFit: '100% India (INR, VIX, STT, SEBI MTF, Tax)',
    cost: 'Free Forever',
  },
  {
    platform: 'Zerodha Varsity',
    highlight: false,
    theory: 'Strong static text modules',
    sim: 'No built-in paper trading simulator',
    labs: 'Static formulas only',
    indiaFit: '100% India',
    cost: 'Free',
  },
  {
    platform: 'Neostox / Paid Sims',
    highlight: false,
    theory: 'No structured beginner academy',
    sim: 'Live terminal sim (trial limits)',
    labs: 'Order book focus, no quizzes/lessons',
    indiaFit: 'India focused',
    cost: 'Subscription after trial',
  },
  {
    platform: 'StockGro',
    highlight: false,
    theory: 'Social feeds & leagues',
    sim: 'Equity contests focus',
    labs: 'Minimal Options Greeks / Tax / MCX depth',
    indiaFit: 'India equities',
    cost: 'Freemium / Paid clubs',
  },
  {
    platform: 'Investopedia / Thinkorswim',
    highlight: false,
    theory: 'Deep global dictionary & video',
    sim: 'US equities / US options only',
    labs: 'USD, 100-share lots, SEC PDT rules',
    indiaFit: 'No NSE lot size, STT, or India VIX',
    cost: 'US broker / Ad-supported',
  },
];

export default function LearnPage() {
  const totalLessons = ACADEMY_TRACKS.reduce((sum, t) => sum + t.lessons.length, 0);

  return (
    <div className="min-h-screen bg-theme-soft text-theme-ink transition-colors">
      {/* HERO */}
      <section className="border-b border-theme-border bg-theme-bg px-6 py-14 text-theme-ink md:py-16">
        <div className="mx-auto max-w-7xl">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <div className="rh-kicker inline-flex items-center gap-2 rounded-full bg-[#00C805]/10 px-3.5 py-1 dark:bg-[#CCFF00]/15">
                <BookOpen className="h-3.5 w-3.5" /> PaperPe Academy · Built for Indian Markets
              </div>
              <h1 className="rh-serif mt-5 text-4xl font-normal leading-[1.06] text-theme-ink md:text-6xl">
                Learn markets by doing,{' '}
                <span className="italic text-[#009E04] dark:text-[#CCFF00]">not just reading.</span>
              </h1>
              <p className="mt-4 max-w-2xl text-[17px] leading-7 text-theme-muted">
                Every other site splits Indian theory, options payoff curves, and paper trading across three apps. Here you study real NIFTY, BANKNIFTY &amp; MCX concepts, test math live in interactive labs, quiz yourself, and practice with{' '}
                <span className="rh-mono font-semibold text-theme-ink">₹10,00,000</span> virtual capital — 100% free.
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link href="/trade" className="rh-pill-neon">
                  <Zap className="h-4 w-4" />
                  <span>Open ₹10L Practice Desk</span>
                </Link>
                <a href="#interactive-labs" className="rh-pill-outline-light">
                  <span>Try Live Math Simulators</span>
                </a>
                <Link href="/tools" className="rh-pill-outline-light">
                  <Calculator className="h-4 w-4" />
                  <span>All 22 Indian Calculators</span>
                </Link>
              </div>

              <div className="mt-7 flex flex-wrap gap-2 text-xs">
                {[
                  { label: 'Curriculum (6 Tracks)', href: '#curriculum' },
                  { label: 'Theta / Risk / Payoff Labs', href: '#interactive-labs' },
                  { label: 'Go-Live Checklist', href: '#readiness' },
                  { label: 'Indian Jargon Buster', href: '#dictionary' },
                  { label: 'हिंदी गाइड (Hindi)', href: '#hindi-guides' },
                ].map((jump) => (
                  <a
                    key={jump.href}
                    href={jump.href}
                    className="rounded-full border border-theme-border bg-theme-card px-3.5 py-1.5 font-medium text-theme-muted transition-colors hover:border-theme-ink hover:text-theme-ink"
                  >
                    {jump.label}
                  </a>
                ))}
              </div>
            </div>

            {/* Real Metric Grid */}
            <div className="grid grid-cols-2 gap-3.5 lg:col-span-4">
              {[
                { label: 'Structured Tracks', value: `${ACADEMY_TRACKS.length}`, sub: 'Beginner → Pro Spreads' },
                { label: 'Interactive Lessons', value: `${totalLessons}`, sub: 'With quizzes & INR examples' },
                { label: 'Live Concept Labs', value: '3 + 22', sub: 'Sandboxes & Free Calculators' },
                { label: 'Glossary & Guides', value: `${GLOSSARY_TERMS.length} + 27`, sub: 'English + हिंदी Guides' },
              ].map((stat) => (
                <div key={stat.label} className="rh-surface-panel p-5">
                  <p className="rh-mono text-2xl font-bold text-[#009E04] dark:text-[#CCFF00]">{stat.value}</p>
                  <p className="mt-1 text-xs font-semibold text-theme-ink">{stat.label}</p>
                  <p className="mt-0.5 text-[11px] text-theme-muted">{stat.sub}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-7xl space-y-16 px-6 py-12">
        {/* INTERACTIVE SYLLABUS, LESSON READER, QUIZZES, CHECKLIST & DICTIONARY */}
        <LessonWorkspace />

        {/* INTERACTIVE THETA / SIZING / PAYOFF SANDBOXES */}
        <InteractiveLabs />

        {/* HINDI & ESSENTIAL ENGLISH GUIDES */}
        <section id="hindi-guides" className="scroll-mt-24 space-y-8">
          <div className="grid gap-8 lg:grid-cols-12">
            {/* Hindi Spotlight */}
            <div className="rh-surface-panel p-6 md:p-7 lg:col-span-6">
              <div className="mb-4 flex items-center justify-between gap-2">
                <span className="rh-kicker inline-flex items-center gap-1.5">
                  <Languages className="h-3.5 w-3.5" /> हिंदी ट्रेडिंग गाइड · Hindi Corner
                </span>
                <Link
                  href="/blog"
                  className="text-xs font-semibold text-[#009E04] hover:underline dark:text-[#CCFF00]"
                >
                  All guides →
                </Link>
              </div>
              <h2 className="rh-serif text-2xl font-normal text-theme-ink md:text-3xl">
                हिंदी में Options, OI और Paper Trading सीखें
              </h2>
              <p className="mt-2 text-xs leading-5 text-theme-muted">
                Practical zero-jargon Hindi guides written specifically for Indian traders starting NIFTY &amp; F&amp;O.
              </p>

              <div className="mt-5 space-y-3">
                {HINDI_GUIDES.map((guide) => (
                  <Link
                    key={guide.slug}
                    href={`/blog/${guide.slug}`}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-theme-border bg-theme-elevated p-4 transition-all hover:border-[#009E04] dark:hover:border-[#CCFF00]"
                  >
                    <div>
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[#009E04] dark:text-[#CCFF00]">
                        {guide.tag}
                      </span>
                      <h3 className="mt-0.5 text-sm font-semibold text-theme-ink">{guide.title}</h3>
                      <span className="mt-1 inline-flex items-center gap-1 text-[11px] text-theme-muted">
                        <Clock className="h-3 w-3" /> {guide.readTime} read
                      </span>
                    </div>
                    <ChevronRight className="h-4 w-4 shrink-0 text-theme-muted" />
                  </Link>
                ))}
              </div>
            </div>

            {/* Deep-Dive Case Studies */}
            <div className="rh-surface-panel p-6 md:p-7 lg:col-span-6">
              <div className="mb-4 flex items-center justify-between gap-2">
                <span className="rh-kicker">Deep-Dive Case Studies · Real Numbers</span>
                <Link
                  href="/blog"
                  className="text-xs font-semibold text-[#009E04] hover:underline dark:text-[#CCFF00]"
                >
                  Browse all 27 →
                </Link>
              </div>
              <h2 className="rh-serif text-2xl font-normal text-theme-ink md:text-3xl">
                Must-read essays before expiry week.
              </h2>
              <p className="mt-2 text-xs leading-5 text-theme-muted">
                Insights synthesized from thousands of simulated Indian trades—showing exact bugs in retail F&amp;O habits.
              </p>

              <div className="mt-5 space-y-3">
                {FEATURED_ARTICLES.map((article) => (
                  <Link
                    key={article.slug}
                    href={`/blog/${article.slug}`}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-theme-border bg-theme-elevated p-4 transition-all hover:border-[#009E04] dark:hover:border-[#CCFF00]"
                  >
                    <div>
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[#009E04] dark:text-[#CCFF00]">
                        {article.category}
                      </span>
                      <h3 className="mt-0.5 text-sm font-semibold text-theme-ink">{article.title}</h3>
                      <span className="mt-1 inline-flex items-center gap-1 text-[11px] text-theme-muted">
                        <Clock className="h-3 w-3" /> {article.readTime} read
                      </span>
                    </div>
                    <ChevronRight className="h-4 w-4 shrink-0 text-theme-muted" />
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* COMPETITOR COMPARISON */}
        <section>
          <div className="mb-6">
            <span className="rh-kicker">Why PaperPe Academy Stands Out</span>
            <h2 className="rh-serif mt-2 text-3xl font-normal text-theme-ink">
              Theory + live Indian calculators + ₹10L simulator under one roof.
            </h2>
          </div>

          <div className="rh-surface-panel overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-xs">
              <thead>
                <tr className="border-b border-theme-border bg-theme-elevated text-[11px] font-semibold uppercase tracking-wider text-theme-muted">
                  <th className="px-5 py-4">Platform</th>
                  <th className="px-5 py-4">Curriculum &amp; Language</th>
                  <th className="px-5 py-4">Practice Simulator</th>
                  <th className="px-5 py-4">Interactive Math Labs</th>
                  <th className="px-5 py-4">Cost</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-theme-border">
                {PLATFORM_COMPARISON.map((row) => (
                  <tr
                    key={row.platform}
                    className={
                      row.highlight
                        ? 'bg-[#00C805]/8 font-medium dark:bg-[#CCFF00]/10'
                        : 'hover:bg-theme-elevated/50'
                    }
                  >
                    <td className="px-5 py-4 font-semibold text-theme-ink">
                      <span className="inline-flex items-center gap-2">
                        {row.highlight ? (
                          <Check className="h-4 w-4 text-[#009E04] dark:text-[#CCFF00]" />
                        ) : (
                          <CloseIcon className="h-3.5 w-3.5 text-theme-muted opacity-60" />
                        )}
                        {row.platform}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-theme-ink">{row.theory}</td>
                    <td className="px-5 py-4 text-theme-ink">{row.sim}</td>
                    <td className="px-5 py-4 text-theme-muted">{row.labs}</td>
                    <td className="rh-mono px-5 py-4 font-semibold text-[#009E04] dark:text-[#CCFF00]">
                      {row.cost}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* FINAL CTA */}
        <section className="rh-card-dark flex flex-wrap items-center justify-between gap-6 p-8 md:p-10">
          <div>
            <span className="rh-kicker">Ready to Put Lessons Into Action?</span>
            <h2 className="rh-serif mt-2 text-3xl font-normal text-theme-ink md:text-4xl">
              Test your first rule on PaperPe — zero real rupee risk.
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-theme-muted">
              Start with ₹10,00,000 virtual capital across NSE F&amp;O and MCX, track win rates &amp; hourly leaks in Analytics, and build consistency before live markets.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/trade" className="rh-pill-neon">
              <span>Launch ₹10L Simulator</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link href="/max-pain" className="rh-pill-outline-light">
              <span>Check Live Max Pain &amp; OI</span>
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
