'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Clock, ChevronRight, BookOpen } from 'lucide-react';
import JsonLd from '@/components/JsonLd';
import { buildBreadcrumbSchema } from '@/lib/seo/schemas';

const posts = [
  { slug: 'why-95-percent-traders-lose-money', title: 'Why 95% of F&O Traders Lose Money — And It Is Not About Intelligence', excerpt: 'We have tracked thousands of paper trades on PaperPe. The thing that strikes us most is not how often traders get direction wrong — it is how often they get it RIGHT and still lose.', category: 'Trading Psychology', readTime: '11 min', date: 'Mar 15, 2026' },
  { slug: 'how-to-read-option-chain', title: 'How to Actually Read an Option Chain (Most Traders Miss 80% of the Data)', excerpt: 'Most traders use the option chain like a price list — scan for something cheap, buy it. That is not reading the option chain. Here is what the data actually tells you.', category: 'Options', readTime: '10 min', date: 'Mar 15, 2026' },
  { slug: 'options-buying-vs-selling', title: 'Options Buying vs Selling: We Have Watched Both Fail. Here Is the Honest Answer.', excerpt: 'Every week on PaperPe we see both approaches work and both approaches blow up. After thousands of trades observed, here is the comparison nobody gives you.', category: 'Options', readTime: '12 min', date: 'Mar 15, 2026' },
  { slug: 'zerodha-vs-upstox-vs-dhan', title: 'Zerodha vs Upstox vs Dhan vs Angel One: What Actually Differentiates Them', excerpt: 'We have watched traders on PaperPe use all four major brokers. Brokerage is the same. What is not the same: which platform goes down on Budget day, which has the best options tools.', category: 'Brokers', readTime: '9 min', date: 'Mar 15, 2026' },
  { slug: 'open-interest-analysis', title: 'Open Interest: The Data Column Most Traders Scroll Past (Do Not)', excerpt: 'The option chain shows you where large traders are positioned in real time. Most people ignore this data and buy based on price alone. Here is how to use OI before price reaches a level.', category: 'Options', readTime: '9 min', date: 'Mar 15, 2026' },
  { slug: 'nifty-options-lot-size-margin', title: 'NIFTY Options Lot Size, Margin & Capital Required in 2026', excerpt: 'Exact lot sizes, margin requirements, and minimum capital needed to trade NIFTY, BANKNIFTY, FINNIFTY, and MCX options in 2026. Updated with current SEBI regulations.', category: 'Options', readTime: '7 min', date: 'Mar 15, 2026' },
  { slug: 'iron-condor-strategy-india', title: 'Iron Condor Strategy: How to Profit in Sideways NIFTY Markets', excerpt: 'When NIFTY is rangebound, Iron Condor lets you profit from time decay. Learn how to set up, manage, and exit this popular options selling strategy with Indian market examples.', category: 'Strategies', readTime: '10 min', date: 'Mar 15, 2026' },
  { slug: 'mcx-gold-trading-guide', title: 'MCX Gold Trading Guide: GOLDM vs GOLD, Timings, and Strategies', excerpt: 'Everything you need to trade gold on MCX India. GOLD vs GOLDM contracts, trading hours, margin requirements, what moves gold prices, and practical trading strategies.', category: 'Commodities', readTime: '9 min', date: 'Mar 14, 2026' },
  { slug: 'theta-decay-options', title: 'Theta Decay: We Watched ₹130 Vanish in 3 Days Without NIFTY Moving', excerpt: 'A PaperPe user was furious. He bought a NIFTY call. NIFTY went up. His option was down 60%. This is theta — the silent tax on every option buyer.', category: 'Options', readTime: '9 min', date: 'Mar 15, 2026' },
  { slug: 'iv-crush-explained', title: 'IV Crush: Budget Day 2024, NIFTY Moved 800 Points — Half Our Users Still Lost Money', excerpt: 'Every year around Budget, we watch the same painful thing happen on PaperPe. Traders are right about direction. The market moves. They still lose money. This is IV crush.', category: 'Options', readTime: '8 min', date: 'Mar 15, 2026' },
  { slug: 'top-fo-trading-mistakes', title: 'The 10 F&O Mistakes We See Traders Repeat — Even Smart Ones', excerpt: 'After watching thousands of paper trades on PaperPe, the same 10 mistakes show up constantly. What is painful is that most of them are not beginner mistakes.', category: 'Trading Psychology', readTime: '10 min', date: 'Mar 15, 2026' },
  { slug: 'how-to-trade-budget-day', title: 'How to Trade Budget Day, RBI Policy & US Fed Meetings (Without Getting Crushed)', excerpt: 'We have simulated every major economic event of the last two years on PaperPe. The strategies that work 90% of normal days fail systematically on event days. Here is the playbook.', category: 'Strategies', readTime: '9 min', date: 'Mar 15, 2026' },
  { slug: 'bull-put-spread-bear-call-spread', title: 'Bull Put Spread & Bear Call Spread: Selling Options Without Unlimited Loss', excerpt: 'Naked options selling blows up small accounts. Credit spreads give you the seller\'s edge with a defined maximum loss. Here is how we teach them on PaperPe.', category: 'Strategies', readTime: '10 min', date: 'Mar 15, 2026' },
  { slug: 'intraday-vs-options-trading', title: 'Intraday vs Options Trading: We Have Watched Both Fail. Here Is the Honest Answer.', excerpt: 'Every week on PaperPe we see both approaches work and blow up. After thousands of trades observed, here is the comparison nobody gives you — with actual numbers.', category: 'Trading Psychology', readTime: '8 min', date: 'Mar 15, 2026' },
  { slug: 'nifty-banknifty-trading-psychology', title: 'Your Brain Is Working Against You: Trading Psychology Explained', excerpt: 'On PaperPe we have seen engineers, doctors, and MBAs make the same irrational decisions as everyone else. The biases that destroy traders are not stupidity — they are universal human wiring.', category: 'Trading Psychology', readTime: '10 min', date: 'Mar 15, 2026' },
  { slug: 'nifty-options-trading', title: 'NIFTY Options Trading: Complete Beginner Guide', excerpt: 'Learn how to trade NIFTY options from scratch. Understand calls, puts, strikes, expiry, and strategies that actually work in Indian markets.', category: 'Options', readTime: '12 min', date: 'Mar 1, 2026' },
  { slug: 'mcx-trading-beginners', title: 'MCX Trading for Beginners: Gold, Crude & Silver', excerpt: 'Complete guide to commodity trading on MCX. Learn market timings, lot sizes, margin requirements, and winning strategies.', category: 'Commodities', readTime: '10 min', date: 'Mar 1, 2026' },
  { slug: 'options-greeks', title: 'Options Greeks Explained: Delta, Theta, Gamma, Vega', excerpt: 'Understand the Greeks without complex math. Learn how Delta, Theta, Gamma, and Vega affect your option positions.', category: 'Options', readTime: '15 min', date: 'Feb 28, 2026' },
  { slug: 'paper-trading-benefits', title: 'Why Paper Trading is Essential Before Going Live', excerpt: 'Most traders lose money in their first year. Learn why paper trading can save you lakhs and build real confidence.', category: 'Trading Psychology', readTime: '8 min', date: 'Feb 28, 2026' },
  { slug: 'banknifty-vs-nifty', title: 'BANKNIFTY vs NIFTY: Which Should You Trade?', excerpt: 'Compare BANKNIFTY and NIFTY options. Understand the differences in volatility, premiums, and which suits your trading style.', category: 'Options', readTime: '10 min', date: 'Feb 27, 2026' },
  { slug: 'position-sizing-guide', title: 'Position Sizing: The Key to Surviving as a Trader', excerpt: 'Learn the 2% rule and other position sizing techniques. Never blow up your account with proper risk management.', category: 'Risk Management', readTime: '9 min', date: 'Feb 27, 2026' },
  { slug: 'india-vix-explained', title: 'India VIX Explained: How to Use the Fear Index', excerpt: 'What is India VIX and why does it matter? Learn to use the volatility index to time your trades better.', category: 'Market Analysis', readTime: '7 min', date: 'Feb 26, 2026' },
  { slug: 'best-time-to-trade', title: 'Best Time to Trade NIFTY Options: Hour by Hour', excerpt: 'Not all market hours are equal. Discover the best and worst times to trade NIFTY options for maximum profits.', category: 'Strategies', readTime: '8 min', date: 'Feb 26, 2026' },
  { slug: 'nifty-options-trading-hindi', title: 'NIFTY Options Trading कैसे करें: Beginners के लिए Complete Guide', excerpt: 'NIFTY options क्या होता है, Call और Put कैसे काम करते हैं, Strike Price कैसे चुनें — सब कुछ हिंदी में, बिना confusion के।', category: 'Hindi', readTime: '12 min', date: 'Mar 15, 2026' },
  { slug: 'fo-mein-loss-kyun-hota-hai', title: 'F&O में Loss क्यों होता है? 95% Traders की 7 सबसे बड़ी गलतियाँ', excerpt: 'SEBI का data कहता है 95% F&O traders lose money। PaperPe पर हजारों trades analyze करने के बाद हमने जाना — loss का pattern हर बार same होता है।', category: 'Hindi', readTime: '10 min', date: 'Mar 15, 2026' },
  { slug: 'option-chain-kaise-padhein', title: 'Option Chain कैसे पढ़ें: Support, Resistance और Market Direction का Secret', excerpt: 'Option Chain वो X-Ray है जो market की असली हालत दिखाती है। Open Interest, PCR, Max Pain — सब हिंदी में step-by-step समझो।', category: 'Hindi', readTime: '11 min', date: 'Mar 15, 2026' },
  { slug: 'paper-trading-kya-hai', title: 'Paper Trading क्या है? Real Money लगाने से पहले यह जरूर पढ़ो', excerpt: 'Paper trading सिर्फ practice नहीं है — यह वो laboratory है जहाँ आप अपनी mistakes का सबसे सस्ता tuition fee देते हो। सब कुछ हिंदी में।', category: 'Hindi', readTime: '8 min', date: 'Mar 15, 2026' },
];

const categories = ['All', 'Options', 'Commodities', 'Strategies', 'Trading Psychology', 'Risk Management', 'Market Analysis', 'Brokers', 'Hindi'];

export default function BlogPage() {
  const [selectedCategory, setSelectedCategory] = useState('All');

  const visiblePosts =
    selectedCategory === 'All' ? posts : posts.filter((p) => p.category === selectedCategory);

  return (
    <div className="min-h-screen bg-theme-soft text-theme-ink transition-colors">
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: 'Home', url: 'https://paperpe.in' },
          { name: 'Blog', url: 'https://paperpe.in/blog' },
        ])}
      />
      <section className="border-b border-theme-border bg-theme-bg px-6 py-16 text-theme-ink">
        <div className="mx-auto max-w-4xl text-center">
          <div className="rh-kicker inline-flex items-center gap-2 rounded-full bg-[#00C805]/10 px-4 py-1.5 dark:bg-[#CCFF00]/15">
            <BookOpen className="h-3.5 w-3.5" /> Editorial Guides
          </div>
          <h1 className="rh-serif mt-5 text-4xl font-normal text-theme-ink md:text-6xl">
            Trading Guides &amp; Playbooks
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-[17px] leading-7 text-theme-muted">
            Free guides on NSE options, MCX commodities, risk sizing, and trader psychology — written for Indian markets.
          </p>
        </div>
      </section>

      <section className="border-b border-theme-border bg-theme-bg px-6 py-5">
        <div className="mx-auto flex max-w-6xl gap-2 overflow-x-auto pb-1">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition-all ${
                selectedCategory === cat
                  ? 'bg-[#0d0f0d] text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black'
                  : 'bg-theme-soft text-theme-muted hover:text-theme-ink'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      <section className="px-6 py-12">
        <div className="mx-auto max-w-6xl">
          <div className="grid gap-6 md:grid-cols-2">
            {visiblePosts.map((post) => (
              <Link key={post.slug} href={`/blog/${post.slug}`} className="group block">
                <article className="rh-card-light flex h-full flex-col justify-between p-7">
                  <div>
                    <div className="mb-3 flex items-center gap-3">
                      <span className="rounded-full bg-[#0d0f0d] px-3 py-0.5 text-[11px] font-semibold text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black">
                        {post.category}
                      </span>
                      <span className="flex items-center gap-1 text-xs text-theme-muted">
                        <Clock className="h-3 w-3" /> {post.readTime}
                      </span>
                    </div>
                    <h2 className="rh-serif text-2xl font-normal text-theme-ink transition-colors group-hover:text-[#009E04] dark:group-hover:text-[#CCFF00]">
                      {post.title}
                    </h2>
                    <p className="mt-3 text-sm leading-6 text-theme-muted">{post.excerpt}</p>
                  </div>
                  <div className="mt-6 flex items-center justify-between border-t border-theme-border pt-4 text-xs">
                    <span className="text-theme-muted">{post.date}</span>
                    <span className="inline-flex items-center gap-1 font-semibold text-theme-ink group-hover:text-[#009E04] dark:group-hover:text-[#CCFF00]">
                      Read article <ChevronRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </article>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
