export type IgCardTheme = 'dark-brief' | 'stone-rule' | 'chart-stat' | 'tool-spotlight';
export type IgPostSlot = 'morning' | 'evening';

export interface IgSlide {
  kicker: string;
  headline: string;
  body: string;
  statLabel?: string;
  statValue?: string;
  statSub?: string;
  bars?: { label: string; value: string; pct: number; tone?: 'green' | 'red' | 'neutral' }[];
  footerNote?: string;
}

export interface IgPostTemplate {
  slug: string;
  theme: IgCardTheme;
  slot: IgPostSlot;
  weekdayOnly?: boolean;
  tags: string[];
  slides: IgSlide[];
  caption: string;
}

export const IG_POST_TEMPLATES: IgPostTemplate[] = [
  {
    slug: 'direction-right-still-lost',
    theme: 'stone-rule',
    slot: 'morning',
    tags: ['#OptionsTradingIndia', '#Nifty50', '#TradingPsychology', '#PaperPe'],
    slides: [
      {
        kicker: 'DESK NOTE · OPTIONS REALITY',
        headline: 'You can predict the market direction and still lose money.',
        body: 'In weekly index options, being right about direction is only half the trade. Theta decay and post-event IV crush quietly erase premiums when price moves too slowly.',
        statLabel: 'SILENT BUYER DRAG',
        statValue: '-35% to -60%',
        statSub: 'Typical OTM premium drop during 2 sideways sessions',
        footerNote: 'Practice position timing first on paperpe.in',
      },
      {
        kicker: 'WHAT TO CHECK BEFORE ENTRY',
        headline: 'Three numbers before clicking Buy CE or PE.',
        body: '1. Check expected 1-SD move from India VIX. 2. Confirm breakeven distance at expiry. 3. Cap single-trade risk at 1–2% of total capital.',
        statLabel: 'FREE TOOL',
        statValue: 'vix.paperpe.in',
        statSub: 'Expected NIFTY & BANKNIFTY range before expiry',
        footerNote: 'Save this before the next expiry session',
      },
    ],
    caption: `Ever bought a NIFTY call, watched the index move up 60 points, and STILL saw red in your MTM?\n\nYou didn't read the trend wrong — you paid too much time value for a move that came too slow.\n\nBefore taking your next weekly option trade, run the expected range on vix.paperpe.in so you know what move is already priced in.\n\nHas theta caught you off guard this month? Drop a comment below.\n\n—\n#OptionsTradingIndia #Nifty50 #TradingPsychology`,
  },
  {
    slug: 'drawdown-asymmetry',
    theme: 'chart-stat',
    slot: 'morning',
    tags: ['#RiskManagement', '#StockMarketIndia', '#FnOTrading'],
    slides: [
      {
        kicker: 'CAPITAL MATH · THE RECOVERY TRAP',
        headline: 'A 50% loss does not need a 50% gain to recover.',
        body: 'Losses compound against your shrinking base. Protecting downside early is the only edge that survives bad weeks.',
        bars: [
          { label: '-10% loss needs', value: '+11.1%', pct: 18, tone: 'green' },
          { label: '-25% loss needs', value: '+33.3%', pct: 38, tone: 'neutral' },
          { label: '-50% loss needs', value: '+100%', pct: 72, tone: 'red' },
          { label: '-75% loss needs', value: '+300%', pct: 100, tone: 'red' },
        ],
        footerNote: 'Test your recovery math · drawdown.paperpe.in',
      },
      {
        kicker: 'RULE OF THUMB',
        headline: 'Keep single-trade risk boring.',
        body: 'Risking 1% to 2% per setup means even 6 wrong trades in a row leave 88%+ of your account intact to catch the next trend.',
        statLabel: 'POSITION SIZING',
        statValue: 'fo-sizing.paperpe.in',
        statSub: 'Calculate exact lots before order entry',
        footerNote: 'Bookmark for morning market prep',
      },
    ],
    caption: `Most traders focus on how much they want to make on a winning trade.\n\nProfessionals obsess over how deep a drawdown they allow on a bad week — because recovering from -50% takes a +100% run just to get back to zero.\n\nWhat is your strict daily max-loss limit?\n\n—\n#RiskManagement #StockMarketIndia #FnOTrading`,
  },
  {
    slug: 'hidden-brokerage-drag',
    theme: 'dark-brief',
    slot: 'evening',
    tags: ['#IntradayIndia', '#NiftyOptions', '#TraderHabits'],
    slides: [
      {
        kicker: 'COSTS CHECK · NET VS GROSS P&L',
        headline: 'Your gross P&L is not what hits your ledger.',
        body: 'Across 15–20 scalps a week, STT, exchange transaction fees, GST, SEBI charges, and stamp duty quietly compound into lakhs a year.',
        statLabel: 'CHECK YOUR REAL NET',
        statValue: 'brokerage.paperpe.in',
        statSub: 'Compare Zerodha, Dhan, Groww, Angel One & Upstox',
        footerNote: 'Zero login · Built for Indian F&O & Equity',
      },
    ],
    caption: `Small scalp profits feel great at 3:30 PM — until the contract note lands at night.\n\nIf you take 10+ trades a day, compare what brokerage + STT + exchange charges take out of your edge at brokerage.paperpe.in.\n\nFewer, cleaner A+ setups almost always beat overtrading.\n\n—\n#IntradayIndia #NiftyOptions #TraderHabits`,
  },
  {
    slug: 'step-up-sip-effect',
    theme: 'stone-rule',
    slot: 'evening',
    tags: ['#PersonalFinanceIndia', '#MutualFundsIndia', '#WealthBuilding'],
    slides: [
      {
        kicker: 'LONG-TERM WEALTH · THE 10% STEP-UP',
        headline: 'Increasing your SIP by 10% a year can nearly double your corpus.',
        body: 'A flat ₹15,000/month SIP for 15 years at 12% builds ~₹75.7L. Stepping it up 10% annually as income grows pushes it past ₹1.30 Cr.',
        statLabel: 'FLAT VS 10% STEP-UP',
        statValue: '+₹54L Extra',
        statSub: 'Over 15 years at 12% annualized return',
        footerNote: 'Run your own numbers · sip.paperpe.in',
      },
    ],
    caption: `Active trading pays for discipline; long-term compounding builds freedom.\n\nYou don't need to start huge — even a 10% annual SIP step-up as your income grows dramatically changes year-15 outcomes.\n\nTry your own salary growth curve free on sip.paperpe.in.\n\n—\n#PersonalFinanceIndia #MutualFundsIndia #WealthBuilding`,
  },
  {
    slug: 'pre-expiry-checklist',
    theme: 'dark-brief',
    slot: 'morning',
    weekdayOnly: true,
    tags: ['#NiftyExpiry', '#OptionChain', '#IndianStockMarket'],
    slides: [
      {
        kicker: 'PRE-MARKET DESK · EXPIRY PREP',
        headline: 'Where are option writers defending today?',
        body: 'Before jumping into expiry strikes, map Call vs Put Open Interest concentration, Max Pain equilibrium, and intraday PCR shifts.',
        statLabel: 'LIVE NSE SNAPSHOT',
        statValue: 'maxpain.paperpe.in',
        statSub: 'Track Max Pain & Put-Call Ratio in real time',
        footerNote: 'Practice setups risk-free on paperpe.in',
      },
    ],
    caption: `Expiry mornings move fast, and FOMO entries at 9:20 AM are where most weekly losses happen.\n\nTake 60 seconds to check Max Pain and PCR shifts on maxpain.paperpe.in and pcr.paperpe.in before deploying capital.\n\nWait for structure, not noise.\n\n—\n#NiftyExpiry #OptionChain #IndianStockMarket`,
  },
  {
    slug: 'mcx-evening-discipline',
    theme: 'tool-spotlight',
    slot: 'evening',
    tags: ['#MCXTrading', '#GoldMini', '#CrudeOilIndia'],
    slides: [
      {
        kicker: 'EVENING DESK · MCX COMMODITIES',
        headline: 'Trading Gold or Crude after office hours? Know rupee per point.',
        body: 'A 100-point swing in GOLDM (₹10/pt) is ₹1,000 — in standard GOLD (₹100/pt) it is ₹10,000. Size the contract to your sleep, not your ego.',
        statLabel: 'MCX TICK CALCULATOR',
        statValue: 'mcx.paperpe.in',
        statSub: 'GOLDM, SILVERM, CRUDEOILM & NATGASMINI P&L',
        footerNote: '5:00 PM – 11:30 PM IST MCX desk toolkit',
      },
    ],
    caption: `Working 9–5 and practicing commodities in the evening session?\n\nAlways verify tick value and rupee-per-point risk before entering Gold Mini or Crude Oil Mini around US data releases.\n\nCheck exact lot values on mcx.paperpe.in.\n\n—\n#MCXTrading #GoldMini #CrudeOilIndia`,
  },
  {
    slug: 'paper-trade-before-real',
    theme: 'stone-rule',
    slot: 'evening',
    tags: ['#PaperTradingIndia', '#TradingDiscipline', '#BeginnerTradersIndia'],
    slides: [
      {
        kicker: 'EVENING REFLECTION · PROCESS FIRST',
        headline: 'Your first 30 trades on any new setup should cost ₹0.',
        body: 'Every mistake — late stop-losses, oversizing, revenge entries — teaches the exact same lesson on virtual capital without wiping out savings.',
        statLabel: 'FREE PRACTICE DESK',
        statValue: '₹10,00,000',
        statSub: 'Simulated capital on paperpe.in · Zero KYC',
        footerNote: 'Build muscle memory before risking real rupees',
      },
    ],
    caption: `Markets don't charge extra for practicing first.\n\nIf you're testing a new breakout rule, option spread, or MCX setup this week, log 20–30 simulated reps before putting real money behind it.\n\nWhat's one rule you broke this week that cost you?\n\n—\n#PaperTradingIndia #TradingDiscipline #BeginnerTradersIndia`,
  },
  {
    slug: 'averaging-down-trap',
    theme: 'chart-stat',
    slot: 'morning',
    tags: ['#OptionsBuying', '#TradingMistakes', '#CapitalProtection'],
    slides: [
      {
        kicker: 'POSITION SIZING · NO MARTINGALE',
        headline: 'Averaging a losing option turns a small mistake into ruin.',
        body: 'Adding lots as a premium halves looks cheap on paper, yet doubles exposure on an expiring contract while time works against you.',
        bars: [
          { label: 'Lot 1 at ₹100 (₹7,500)', value: 'Break-even ₹100', pct: 25, tone: 'green' },
          { label: '+1 Lot at ₹60 (₹12,000)', value: 'Avg ₹80', pct: 50, tone: 'neutral' },
          { label: '+2 Lots at ₹30 (₹16,500)', value: 'Avg ₹55', pct: 78, tone: 'red' },
          { label: 'Expiry Drop to ₹10', value: '-82% Capital', pct: 100, tone: 'red' },
        ],
        footerNote: 'Check true average price · averaging.paperpe.in',
      },
      {
        kicker: 'CLEANER ALTERNATIVE',
        headline: 'Scale winners, never dying expiries.',
        body: 'If your invalidation level breaks, take the fixed small stop. Re-enter only when fresh price structure confirms.',
        statLabel: 'AVERAGE CALCULATOR',
        statValue: 'averaging.paperpe.in',
        statSub: 'See exact blended entry & recovery % before adding',
        footerNote: 'Save this rule for volatile opens',
      },
    ],
    caption: `"Let me add one more lot to bring my average down" has wiped out more retail F&O accounts than wrong market views.\n\nCheck exact blended cost before adding a single extra share or lot at averaging.paperpe.in.\n\nRespect your initial stop-loss.\n\n—\n#OptionsBuying #TradingMistakes #CapitalProtection`,
  },
  {
    slug: 'expectancy-beats-winrate',
    theme: 'dark-brief',
    slot: 'evening',
    tags: ['#TradingEdge', '#RiskReward', '#PriceActionIndia'],
    slides: [
      {
        kicker: 'STATISTICAL EDGE · EXPECTANCY',
        headline: 'A 40% win rate beats a 75% win rate when losers are small.',
        body: 'Being right often feels soothing, until one oversized loss erases two weeks of scalp gains. Expectancy decides who stays solvent.',
        bars: [
          { label: '75% Win · 1:0.25 R:R', value: '-₹6.2k / 100 trades', pct: 32, tone: 'red' },
          { label: '50% Win · 1:1.5 R:R', value: '+₹25k / 100 trades', pct: 64, tone: 'neutral' },
          { label: '40% Win · 1:2.5 R:R', value: '+₹40k / 100 trades', pct: 95, tone: 'green' },
        ],
        footerNote: 'Run your 100-trade math · expectancy.paperpe.in',
      },
    ],
    caption: `Chasing a 90% win-rate indicator traps traders into taking ₹500 profits and holding ₹4,000 losses.\n\nPlug your actual win rate and average winner/loser size into expectancy.paperpe.in tonight — the math doesn't lie.\n\n—\n#TradingEdge #RiskReward #PriceActionIndia`,
  },
  {
    slug: 'vix-daily-range-math',
    theme: 'tool-spotlight',
    slot: 'morning',
    tags: ['#IndiaVIX', '#Nifty50', '#OptionsGreeks'],
    slides: [
      {
        kicker: 'VOLATILITY MATH · DAILY EXPECTED MOVE',
        headline: 'What is India VIX actually telling you at 9:15 AM?',
        body: 'Divide India VIX by √252 (≈ 15.87) to estimate today’s 1-SD percentage range. At VIX 14 and NIFTY 24,000, the market implies roughly ±212 points.',
        statLabel: 'VIX RANGE DESK',
        statValue: 'vix.paperpe.in',
        statSub: 'Instant Daily, Weekly & Monthly 1-SD NIFTY bands',
        footerNote: 'Stop picking random strike distances',
      },
    ],
    caption: `Before buying far-OTM weekly strikes hoping for a 400-point rally, check what volatility actually prices in for the session.\n\nIndia VIX ÷ 15.87 gives the daily 1-standard-deviation expected move.\n\nRun today's NIFTY & BANKNIFTY levels in 2 seconds on vix.paperpe.in.\n\n—\n#IndiaVIX #Nifty50 #OptionsGreeks`,
  },
  {
    slug: 'stt-and-turnover-tax',
    theme: 'stone-rule',
    slot: 'evening',
    tags: ['#TaxPlanningIndia', '#FnOIndia', '#StockMarketTaxes'],
    slides: [
      {
        kicker: 'COMPLIANCE CHECK · F&O TAX TURNOVER',
        headline: 'F&O turnover is NOT your total buy + sell value.',
        body: 'For Income Tax audit purposes, F&O turnover sums the absolute values of positive AND negative trade differences — not contract notional crores.',
        statLabel: 'AUDIT & TAX DESK',
        statValue: 'tax.paperpe.in',
        statSub: 'Compute F&O turnover, STT impact & audit threshold',
        footerNote: 'Review your fiscal ledger before March closes',
      },
    ],
    caption: `Many active traders panic seeing ₹10 Cr+ contract notional in their broker statement and assume mandatory tax audit applies automatically.\n\nFor Income Tax, F&O turnover is calculated from net profit/loss sums + option sale premiums — verify yours free on tax.paperpe.in.\n\n—\n#TaxPlanningIndia #FnOIndia #StockMarketTaxes`,
  },
  {
    slug: 'mtf-interest-cost',
    theme: 'chart-stat',
    slot: 'evening',
    tags: ['#SwingTradingIndia', '#MTF', '#DeliveryTrading'],
    slides: [
      {
        kicker: 'LEVERAGE REALITY · MTF CARRY COST',
        headline: 'Holding an MTF swing for 60 days? Know your interest hurdle.',
        body: 'At ~15%–18% p.a. MTF funding on 4x leverage, your stock must beat carrying interest + brokerage + DP charges before generating a single rupee of net alpha.',
        bars: [
          { label: '15 Days Hold (~16% p.a.)', value: '0.66% carry hurdle', pct: 24, tone: 'green' },
          { label: '30 Days Hold (~16% p.a.)', value: '1.32% carry hurdle', pct: 48, tone: 'neutral' },
          { label: '60 Days Hold (~16% p.a.)', value: '2.63% carry hurdle', pct: 76, tone: 'red' },
          { label: '90 Days Hold (~16% p.a.)', value: '3.95% carry hurdle', pct: 100, tone: 'red' },
        ],
        footerNote: 'Simulate true MTF net profit · mtf.paperpe.in',
      },
    ],
    caption: `Margin Trading Facility (MTF) boosts upside during fast momentum swings — and quietly drains returns when a stock consolidates for 2 months.\n\nAlways calculate daily interest + pledge fees first at mtf.paperpe.in.\n\n—\n#SwingTradingIndia #MTF #DeliveryTrading`,
  },
  {
    slug: 'greeks-theta-accelerate',
    theme: 'dark-brief',
    slot: 'morning',
    tags: ['#OptionGreeks', '#ThetaDecay', '#NiftyWeekly'],
    slides: [
      {
        kicker: 'OPTIONS GREEKS · THE DECAY CURVE',
        headline: 'Time decay is not linear across the expiry week.',
        body: 'An ATM option sheds value slowly 10 days out, then collapses steeply across the last 72 hours into expiry afternoon.',
        bars: [
          { label: '7 Days to Expiry', value: 'Slow daily bleed', pct: 22, tone: 'green' },
          { label: '3 Days to Expiry', value: 'Slope steepens', pct: 52, tone: 'neutral' },
          { label: 'Final 24 Hours', value: 'Gamma & Theta spike', pct: 95, tone: 'red' },
        ],
        footerNote: 'Inspect Delta, Theta, Gamma & Vega · greeks.paperpe.in',
      },
      {
        kicker: 'TEST BEFORE ENTRY',
        headline: 'Simulate IV + time shock before buying.',
        body: 'Check exactly how much premium vanishes if NIFTY stays flat until 2:00 PM or India VIX drops 1 point after an event.',
        statLabel: 'BLACK-SCHOLES DESK',
        statValue: 'greeks.paperpe.in',
        statSub: 'Live Option Greeks & fair-value sensitivity',
        footerNote: 'Built for Indian index & stock options',
      },
    ],
    caption: `Holding naked OTM options overnight hoping for a gap-up works rarely and bleeds steadily.\n\nCheck exact Theta per day and IV sensitivity on greeks.paperpe.in before taking overnight directional risk.\n\n—\n#OptionGreeks #ThetaDecay #NiftyWeekly`,
  },
  {
    slug: 'pivot-levels-before-open',
    theme: 'tool-spotlight',
    slot: 'morning',
    weekdayOnly: true,
    tags: ['#PriceAction', '#CPRTrading', '#IntradayLevels'],
    slides: [
      {
        kicker: '9:00 AM CHECKLIST · KEY LEVELS',
        headline: 'Mark your support & resistance before the 9:15 bell.',
        body: 'Narrow CPR signals a potential trending session; wide CPR warns of range-bound chop where option buyers get chopped up.',
        statLabel: 'INTRADAY LEVELS TOOL',
        statValue: 'pivots.paperpe.in',
        statSub: 'Classic, Camarilla, Woodie, CPR & Fib zones',
        footerNote: 'Enter yesterday’s H/L/C in 5 seconds',
      },
    ],
    caption: `Decision fatigue happens when you try to draw levels AFTER the 9:15 AM candle starts whipping around.\n\nMap Standard Pivots, CPR width, and Fibonacci levels before open at pivots.paperpe.in.\n\n—\n#PriceAction #CPRTrading #IntradayLevels`,
  },
  {
    slug: 'option-payoff-before-order',
    theme: 'stone-rule',
    slot: 'morning',
    tags: ['#OptionStrategies', '#BullCallSpread', '#IronCondor'],
    slides: [
      {
        kicker: 'DEFINED RISK · MULTI-LEG PAYOFF',
        headline: 'Never enter a spread without seeing the expiry payoff curve.',
        body: 'Knowing your max profit, capped max loss, and exact upper/lower breakeven points removes emotional panic during midday swings.',
        statLabel: 'PAYOFF BUILDER',
        statValue: 'payoff.paperpe.in',
        statSub: 'Visual P&L across Straddles, Spreads & Iron Condors',
        footerNote: 'Defined risk beats blind naked bets',
      },
    ],
    caption: `A spread looks obvious in your head until NIFTY sits 80 points inside your short strike on expiry afternoon.\n\nPlot breakevens and max loss curves first on payoff.paperpe.in.\n\n—\n#OptionStrategies #BullCallSpread #IronCondor`,
  },
  {
    slug: 'swp-retirement-runway',
    theme: 'tool-spotlight',
    slot: 'evening',
    tags: ['#SWPIndia', '#FinancialFreedom', '#RetirementPlanning'],
    slides: [
      {
        kicker: 'WEALTH SERIES · SYSTEMATIC WITHDRAWALS',
        headline: 'How long will ₹1 Crore last with monthly withdrawals?',
        body: 'Withdrawing ₹50,000/month (6% p.a.) from a portfolio earning 10% grows slowly despite payouts — whereas pulling 12% drains principal fast.',
        statLabel: 'SWP RUNWAY CALCULATOR',
        statValue: 'swp.paperpe.in',
        statSub: 'Model safe monthly cashflow vs inflation drag',
        footerNote: 'Plan income sustainability cleanly',
      },
    ],
    caption: `Building a trading corpus or mutual fund portfolio is stage one — structuring sustainable monthly cashflow is stage two.\n\nTest different monthly withdrawal rates and return assumptions on swp.paperpe.in.\n\n—\n#SWPIndia #FinancialFreedom #RetirementPlanning`,
  },
];

export function selectTemplateForDate(
  date = new Date(),
  preferredSlug?: string,
  slot?: IgPostSlot,
  excludeSlugs: string[] = []
): IgPostTemplate {
  if (preferredSlug) {
    const found = IG_POST_TEMPLATES.find((t) => t.slug === preferredSlug);
    if (found) return found;
  }

  // Day-of-year deterministic rotation respecting weekdayOnly, slot, and recent post exclusions
  const istString = date.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
  const istDate = new Date(`${istString}T12:00:00Z`);
  const dayOfWeek = istDate.getUTCDay(); // 0=Sun, 6=Sat
  const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

  let pool = isWeekend
    ? IG_POST_TEMPLATES.filter((t) => !t.weekdayOnly)
    : IG_POST_TEMPLATES;

  if (slot) {
    const slotPool = pool.filter((t) => t.slot === slot);
    if (slotPool.length > 0) pool = slotPool;
  }

  const excluded = new Set(excludeSlugs);
  const freshPool = pool.filter((t) => !excluded.has(t.slug));
  if (freshPool.length > 0) {
    pool = freshPool;
  }

  const startOfYear = new Date(Date.UTC(istDate.getUTCFullYear(), 0, 1));
  const dayOfYear = Math.floor((istDate.getTime() - startOfYear.getTime()) / (1000 * 60 * 60 * 24));
  const slotOffset = slot === 'evening' ? 1 : 0;

  return pool[(dayOfYear + slotOffset) % pool.length];
}
