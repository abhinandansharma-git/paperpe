export interface ScheduledReel {
  day: number;
  slug: string;
  scheduleDate: string; // YYYY-MM-DD (IST)
  storageKey: string;
  title: string;
  headline: string;
  caption: string;
}

export const REEL_SCHEDULE_START_DATE = '2026-12-11';

export const SCHEDULED_REELS: ScheduledReel[] = [
  {
    day: 1,
    slug: 'day-1-nifty-theta',
    scheduleDate: '2026-12-11',
    storageKey: 'day-1.mp4',
    title: 'You Got NIFTY Right... and Still Lost Money (Theta Decay)',
    headline: 'You got NIFTY RIGHT... and STILL lost money.',
    caption: `Right on NIFTY direction, still red in MTM?

Arjun spotted the breakout, bought a weekly NIFTY call, watched NIFTY climb +50 points — and still dropped -₹3,200.

Every option bleeds time value every single hour, and in the final 48 hours before expiry, Theta decay goes vertical. Unless NIFTY beats the priced-in India VIX range fast enough, option buyers lose even on green candles.

10-second fix before your next CE/PE entry:
1. Check today's 1-SD expected NIFTY band free at https://vix.paperpe.in
2. Never buy far-OTM strikes outside realistic expiry reach
3. Practice your timing risk-free with ₹10L virtual capital at https://paperpe.in/trade

Save this before your next expiry session & follow @paperpe.in!

—
#Nifty50 #OptionsTradingIndia #ThetaDecay #IndiaVIX #PaperPe`,
  },
  {
    day: 2,
    slug: 'day-2-fii-dii',
    scheduleDate: '2026-12-12',
    storageKey: 'day-2.mp4',
    title: '5-Day FII Selling vs DII Buying Breakdown',
    headline: "FIIs dumped ₹10,230 Cr in one day — why didn't NIFTY crash?",
    caption: `Retail traders panicked watching FII outflow headlines… while domestic institutions quietly absorbed everything.

5-Session Institutional Cash Flow (02 Dec – 09 Dec):
• FII 5-Day Net: -₹5,302 Cr
• DII 5-Day Net: +₹20,581 Cr
• Net Institutional Cushion: +₹15,279 Cr
• Biggest Clash (08 Dec): FII -₹10,230 Cr vs DII +₹14,879 Cr (NIFTY closed 25,935)

Track real institutional & bulk-deal flows free at https://paperpe.in/insider before following panic headlines.

Comment "DII" or "FII" — who wins next week?

—
#FIIDII #Nifty50 #IndianStockMarket #SmartMoneyIndia #PaperPe`,
  },
  {
    day: 3,
    slug: 'day-3-brokerage-scalp',
    scheduleDate: '2026-12-13',
    storageKey: 'day-3.mp4',
    title: 'Brokerage Just Ate Your Entire ₹500 Scalp Profit',
    headline: 'Brokerage just ate your entire ₹500 scalp profit.',
    caption: `Screen showed +₹500 green… contract note at night showed -₹40 RED.

Arjun took 4 quick NIFTY scalps chasing tiny targets — and paid ₹540 in combined Brokerage, STT, Exchange transaction charges, 18% GST, Stamp duty & SEBI fees.

High turnover + tiny points = paying your broker every click, even when you end red.

Check your exact breakeven in 1 second before pressing buy:
1. Open https://brokerage.paperpe.in (100% free, zero login)
2. Compare Zerodha, Dhan, Groww, Angel One & Upstox side-by-side
3. Practice your strategy risk-free with ₹10L virtual capital at https://paperpe.in

Comment "FEES" if contract note deductions ever caught you off guard — and vote in our Story poll!

—
#ScalpingIndia #BrokerageCalculator #Nifty50 #OptionsTradingIndia #PaperPe`,
  },
  {
    day: 4,
    slug: 'day-4-top-gainers',
    scheduleDate: '2026-12-14',
    storageKey: 'day-4.mp4',
    title: 'These 4 NIFTY 50 Stocks Led This Week',
    headline: 'These 4 NIFTY 50 stocks quietly crushed the index this week.',
    caption: `While retail traders argued over NIFTY direction, institutional momentum flowed into these 4 large-cap leaders:

1. HCLTECH: +8.94% (₹1,567.5)
2. INDUSINDBK: +5.63% (₹971.1)
3. TITAN: +5.17% (₹4,811.7)
4. TCS: +5.06% (₹2,674.9)

Never FOMO-buy after a big green week. Map fresh Pivot & CPR levels before market open free at https://pivots.paperpe.in — and test entries with ₹10L virtual capital at https://paperpe.in.

Comment which stock you caught this week!

—
#Nifty50 #TopGainers #StockMarketIndia #LearnTrading #PaperPe`,
  },
  {
    day: 5,
    slug: 'day-5-position-sizing',
    scheduleDate: '2026-12-15',
    storageKey: 'day-5.mp4',
    title: 'One Unhedged Expiry Wipes Three Weeks of Wins',
    headline: 'One unhedged expiry trade wipes out three weeks of wins.',
    caption: `Arjun traded 2 NIFTY lots cleanly for 15 straight sessions and grew +₹18,000.

Then on Thursday expiry, overconfidence hit: he jumped to 10 lots with zero stop-loss. One 90-point spike wiped ₹21,000 in 12 minutes — erasing 3 weeks of work in a single afternoon.

Professional traders never guess lot quantity:
1. Cap max loss per trade at 1%–2% of capital
2. Calculate exact safe lots in 5 seconds at https://fo-sizing.paperpe.in
3. Rehearse expiry volatility risk-free at https://paperpe.in

Save this rule before your next expiry!

—
#PositionSizing #RiskManagement #NiftyOptions #ExpiryDay #PaperPe`,
  },
  {
    day: 6,
    slug: 'day-6-drawdown-math',
    scheduleDate: '2026-12-16',
    storageKey: 'day-6.mp4',
    title: 'Down 50% Needs +100% Just to Break Even',
    headline: 'Down 50% needs +100% just to break even.',
    caption: `Most beginners assume losses and gains are symmetric — they aren't:

• -10% loss → needs +11.1% to recover
• -25% loss → needs +33.3% to recover
• -50% loss → needs +100% (DOUBLE!) just to hit ₹0
• -75% loss → needs +300% just to break even

Arjun dropped ₹1,00,000 down to ₹50,000, hit a +50% win, and ended at ₹75,000 — still -25% underwater.

Check exact recovery math free at https://drawdown.paperpe.in and share this with a friend who skips stop-losses!

—
#DrawdownMath #RiskManagement #TradingPsychology #StockMarketIndia #PaperPe`,
  },
  {
    day: 7,
    slug: 'day-7-trader-mistakes',
    scheduleDate: '2026-12-17',
    storageKey: 'day-7.mp4',
    title: 'What Single Mistake Is Holding Your Trading Back Right Now?',
    headline: 'What is the one mistake quietly draining your trading capital?',
    caption: `90% of beginners don't fail because markets are rigged — they repeat 3 avoidable mistakes with real money first:

1. Moving or deleting Stop-Loss ("it'll bounce back")
2. Oversizing lots on Thursday expiry
3. Testing unproven strategies live instead of practicing 30+ paper trades

Build discipline before risking rupees:
Practice NSE F&O & MCX free with ₹10,00,000 virtual capital at https://paperpe.in/trade

Drop 1, 2, or 3 in the comments — which one are you fixing this week?

—
#TradingMistakes #TradingPsychology #LearnTrading #Nifty50 #PaperPe`,
  },
  {
    day: 8,
    slug: 'day-8-vix-before-buy',
    scheduleDate: '2026-12-18',
    storageKey: 'day-8.mp4',
    title: 'Stop Buying Options Before Checking This One Number',
    headline: 'Stop buying weekly options before checking this one number.',
    caption: `With India VIX near 14.44 and NIFTY around 25,758, the market's 1-SD expected daily move is roughly ±234 points.

If Arjun buys a 600-point far OTM option hoping for a miracle, odds are stacked against him from minute one.

Run this 10-second check before every CE/PE entry:
1. Open https://vix.paperpe.in (free, instant)
2. See today's 1-SD expected upper & lower NIFTY range
3. Only pick strikes realistic within the band — and test on https://paperpe.in first

Save this 10-second check & follow @paperpe.in!

—
#IndiaVIX #NiftyOptions #OptionsBuying #ThetaDecay #PaperPe`,
  },
];

export function getReelPublicUrl(storageKey: string): string {
  const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://zsxubslaqamfsovkbxhi.supabase.co')
    .replace(/[\uFEFF\r\n]/g, '')
    .replace(/\/$/, '')
    .trim();
  return `${supabaseUrl}/storage/v1/object/public/reels/${encodeURIComponent(storageKey)}`;
}

export function resolveReelForDate(
  now: Date,
  explicitDay?: string | null,
  postedSlugs: string[] = []
): { reel: ScheduledReel | null; reason?: string } {
  if (explicitDay) {
    const cleaned = explicitDay.trim().toLowerCase();
    const num = Number(cleaned.replace(/^day-/, ''));
    const match =
      SCHEDULED_REELS.find((r) => r.slug === cleaned || (!Number.isNaN(num) && r.day === num)) || null;
    return match ? { reel: match } : { reel: null, reason: `Unknown reel "${explicitDay}"` };
  }

  const istDate = now.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
  if (istDate < REEL_SCHEDULE_START_DATE) {
    return {
      reel: null,
      reason: `Scheduled to start ${REEL_SCHEDULE_START_DATE} at 12:00 PM IST (today IST is ${istDate})`,
    };
  }

  const postedSet = new Set(postedSlugs);
  const dated = SCHEDULED_REELS.find((r) => r.scheduleDate === istDate && !postedSet.has(r.slug));
  if (dated) return { reel: dated };

  const nextUnposted = SCHEDULED_REELS.find((r) => !postedSet.has(r.slug));
  if (nextUnposted) return { reel: nextUnposted };

  return {
    reel: null,
    reason: 'All 8 scheduled reels (Days 1–8) have already been posted.',
  };
}
