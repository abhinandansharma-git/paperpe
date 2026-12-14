export type IgCardTheme =
  | 'dark-brief'
  | 'stone-rule'
  | 'chart-stat'
  | 'tool-spotlight'
  | 'sky-bull-grid'
  | 'bear-table-alert'
  | 'emerald-watchlist'
  | 'chalk-slate-cards'
  | 'vibrant-color-tiles'
  | 'neon-growth-coin';
export type IgPostSlot = 'morning' | 'evening';
export type IgChartKind =
  | 'theta-decay'
  | 'sip-growth'
  | 'payoff-spread'
  | 'vix-bell'
  | 'cagr-curve'
  | 'equity-curve';

export interface IgSlide {
  kicker: string;
  headline: string;
  headlineSymbol?: string;
  headlineIconDataUri?: string;
  body: string;
  kpis?: {
    label: string;
    value: string;
    tone?: 'green' | 'red' | 'accent';
    symbol?: string;
    iconDataUri?: string;
  }[];
  comparison?: {
    leftTitle: string;
    leftItems: string[];
    rightTitle: string;
    rightItems: string[];
  };
  steps?: { num: string; title: string; detail: string }[];
  chartSvg?: {
    kind: IgChartKind;
    title: string;
    badge: string;
    xStart: string;
    xMid: string;
    xEnd: string;
    customSeries?: number[];
  };
  statLabel?: string;
  statValue?: string;
  statSub?: string;
  bars?: {
    label: string;
    value: string;
    pct: number;
    tone?: 'green' | 'red' | 'neutral';
    symbol?: string;
    iconDataUri?: string;
  }[];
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
    theme: 'sky-bull-grid',
    slot: 'morning',
    tags: ['#OptionsTradingIndia', '#Nifty50', '#TradingPsychology', '#PaperPe'],
    slides: [
      {
        kicker: 'OPTIONS REALITY · WHY BUYERS LOSE',
        headline: 'Right on market direction, still red in MTM?',
        body: 'Weekly OTM premiums lose value exponentially as expiry nears. Unless price beats both Theta bleed and IV crush, buyers lose even on mild green days.',
        kpis: [
          { label: 'THETA DECAY', value: '-35% to -60%', tone: 'red' },
          { label: 'BEST DEFENSE', value: 'VIX Band Check', tone: 'green' },
          { label: 'FREE TOOL', value: 'vix.paperpe.in', tone: 'accent' },
        ],
        chartSvg: {
          kind: 'theta-decay',
          title: 'WEEKLY OPTION TIME VALUE CURVE',
          badge: 'Last 48h Collapse',
          xStart: '7 DTE',
          xMid: '3 DTE',
          xEnd: 'Expiry 3:30 PM',
        },
        footerNote: 'Swipe → 3-step pre-trade filter',
      },
      {
        kicker: 'PRE-TRADE CHECKLIST · 3 STEPS',
        headline: 'Check these 3 numbers before Buy CE or PE.',
        body: 'Filter low-edge entries in 20 seconds using PaperPe’s free options toolkit.',
        steps: [
          { num: '01', title: '1-SD Expected Move', detail: 'Check today’s NIFTY point band at vix.paperpe.in' },
          { num: '02', title: 'Expiry Payoff Curve', detail: 'Verify exact breakeven & max loss at payoff.paperpe.in' },
          { num: '03', title: '1–2% Capital Risk Cap', detail: 'Size exact lots before clicking order at fo-sizing.paperpe.in' },
        ],
        footerNote: 'Swipe → Free PaperPe simulator',
      },
      {
        kicker: 'FREE OPTIONS TOOLKIT · PAPERPE',
        headline: 'Practice NIFTY & Bank Nifty options with ₹10L virtual capital.',
        body: 'Test theta impact, defined-risk spreads, and trailing stops before risking live capital.',
        statLabel: 'START FREE AT',
        statValue: 'vix.paperpe.in',
        statSub: 'Live VIX range · Greeks · Payoff & Strategy Builder',
        footerNote: 'Save this workflow before expiry open · @paperpe.in',
      },
    ],
    caption: `Ever bought a NIFTY call, watched the index move up 60 points, and STILL saw red in your MTM?\n\nYou didn't read the trend wrong — you paid too much time value for a move that came too slow.\n\nBefore taking your next weekly option trade, run the expected range on vix.paperpe.in so you know what move is already priced in.\n\nHas theta caught you off guard this month? Drop a comment below.\n\n—\n#OptionsTradingIndia #Nifty50 #TradingPsychology`,
  },
  {
    slug: 'drawdown-asymmetry',
    theme: 'vibrant-color-tiles',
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
    theme: 'neon-growth-coin',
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
    theme: 'emerald-watchlist',
    slot: 'evening',
    tags: ['#PersonalFinanceIndia', '#MutualFundsIndia', '#WealthBuilding'],
    slides: [
      {
        kicker: 'WEALTH INFOGRAPHIC · STEP-UP COMPOUNDING',
        headline: 'A 10% annual SIP step-up adds ₹54L+ extra.',
        body: 'Starting at ₹15,000/month for 15 years (12% p.a.): increasing SIP by just 10% each year nearly doubles your final corpus.',
        kpis: [
          { label: 'FLAT ₹15K SIP', value: '₹75.7 Lakhs', tone: 'red' },
          { label: '10% STEP-UP SIP', value: '₹1.30 Cr', tone: 'green' },
          { label: 'EXTRA WEALTH', value: '+₹54.3 Lakhs', tone: 'accent' },
        ],
        chartSvg: {
          kind: 'sip-growth',
          title: '15-YEAR CORPUS TRAJECTORY (12% P.A.)',
          badge: '+72% Larger Corpus',
          xStart: 'Year 1',
          xMid: 'Year 8',
          xEnd: 'Year 15',
        },
        footerNote: 'Swipe → Step-up wealth rules',
      },
      {
        kicker: 'COMPOUNDING PLAYBOOK · 3 RULES',
        headline: 'Turn annual raises into ₹54L+ extra retirement wealth.',
        body: 'You do not need oversized risky trades when yearly SIP increments automate exponential growth.',
        steps: [
          { num: '01', title: 'Sync 10% Step-Up With Bonus Month', detail: 'Raise SIP once a year after your annual appraisal' },
          { num: '02', title: 'Compare Flat vs Step-Up', detail: 'Plot your 15-year wealth gap live at sip.paperpe.in' },
          { num: '03', title: 'Track True XIRR Return', detail: 'Audit mutual fund & equity returns at cagr.paperpe.in' },
        ],
        footerNote: 'Swipe → Free SIP Step-Up modeler',
      },
      {
        kicker: 'FREE WEALTH TOOLKIT · ZERO LOGIN',
        headline: 'Simulate your 15-year SIP & SWP runway in 5 seconds.',
        body: 'Pair patient index compounding with disciplined active trading capital.',
        statLabel: 'MODEL YOUR CURVE',
        statValue: 'sip.paperpe.in',
        statSub: 'Instant Step-Up SIP · XIRR · SWP Calculator',
        footerNote: 'Save & share with a long-term investor · @paperpe.in',
      },
    ],
    caption: `Active trading pays for discipline; long-term compounding builds freedom.\n\nYou don't need to start huge — even a 10% annual SIP step-up as your income grows dramatically changes year-15 outcomes.\n\nTry your own salary growth curve free on sip.paperpe.in.\n\n—\n#PersonalFinanceIndia #MutualFundsIndia #WealthBuilding`,
  },
  {
    slug: 'pre-expiry-checklist',
    theme: 'bear-table-alert',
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
    theme: 'chalk-slate-cards',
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
    theme: 'sky-bull-grid',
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
    theme: 'vibrant-color-tiles',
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
    theme: 'neon-growth-coin',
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
    theme: 'chalk-slate-cards',
    slot: 'morning',
    tags: ['#IndiaVIX', '#Nifty50', '#OptionsGreeks'],
    slides: [
      {
        kicker: 'VOLATILITY MATH · DAILY EXPECTED MOVE',
        headline: 'What is India VIX actually telling you at 9:15 AM?',
        body: 'Divide India VIX by √252 (≈ 15.87) to estimate today’s 1-SD range before picking intraday weekly strikes.',
        kpis: [
          { label: 'DAILY DIVISOR', value: 'VIX ÷ 15.87', tone: 'accent' },
          { label: 'AT VIX 14 · 24K', value: '±212 Pts', tone: 'green' },
          { label: 'FAR OTM ODDS', value: '< 16% Win', tone: 'red' },
        ],
        chartSvg: {
          kind: 'vix-bell',
          title: 'IMPLIED 1-SD EXPECTED MOVE VS FAR-OTM ZONE',
          badge: '68% Session Window',
          xStart: '-2 SD',
          xMid: 'Spot ATM',
          xEnd: '+2 SD',
        },
        footerNote: 'Swipe → Morning VIX strike selection rule',
      },
      {
        kicker: 'STRIKE FILTER · AVOID FAR-OTM TRAPS',
        headline: 'Match your strike distance to actual VIX probability.',
        body: 'Buying 400-point OTM calls on a calm VIX 12 day requires a 2-SD breakout just to beat decay.',
        steps: [
          { num: '01', title: 'Compute Daily 1-SD Points', detail: 'Check live NIFTY & Bank Nifty bands at vix.paperpe.in' },
          { num: '02', title: 'Pick Near-ATM or Debit Spreads', detail: 'Stay inside realistic intraday targets during low VIX' },
          { num: '03', title: 'Size Risk by Lot Band', detail: 'Verify exact stop-loss rupees at fo-sizing.paperpe.in' },
        ],
        footerNote: 'Swipe → Open live VIX Range Desk',
      },
      {
        kicker: 'FREE VIX BAND CALCULATOR',
        headline: 'Check daily & weekly NIFTY ranges in 2 seconds.',
        body: 'Stop guessing random strike distances before 9:15 AM open.',
        statLabel: 'VIX RANGE DESK',
        statValue: 'vix.paperpe.in',
        statSub: 'Instant Daily, Weekly & Monthly 1-SD NIFTY bands',
        footerNote: 'Save this pre-market · @paperpe.in',
      },
    ],
    caption: `Before buying far-OTM weekly strikes hoping for a 400-point rally, check what volatility actually prices in for the session.\n\nIndia VIX ÷ 15.87 gives the daily 1-standard-deviation expected move.\n\nRun today's NIFTY & BANKNIFTY levels in 2 seconds on vix.paperpe.in.\n\n—\n#IndiaVIX #Nifty50 #OptionsGreeks`,
  },
  {
    slug: 'stt-and-turnover-tax',
    theme: 'bear-table-alert',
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
    theme: 'chalk-slate-cards',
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
    theme: 'sky-bull-grid',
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
    theme: 'vibrant-color-tiles',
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
    theme: 'vibrant-color-tiles',
    slot: 'morning',
    tags: ['#OptionStrategies', '#BullCallSpread', '#IronCondor'],
    slides: [
      {
        kicker: 'DEFINED RISK · MULTI-LEG PAYOFF',
        headline: 'Never enter a spread without seeing the expiry payoff curve.',
        body: 'Compare defined-risk spreads against unhedged naked exposure before deploying capital on weekly expiries.',
        kpis: [
          { label: 'MAX RISK', value: 'Fixed & Capped', tone: 'green' },
          { label: 'THETA IMPACT', value: 'Partially Offset', tone: 'accent' },
          { label: 'NAKED BUY RISK', value: '-100% Premium', tone: 'red' },
        ],
        chartSvg: {
          kind: 'payoff-spread',
          title: 'BULL CALL SPREAD VS UNHEDGED EXPOSURE',
          badge: 'Defined Risk Edge',
          xStart: 'Below K1',
          xMid: 'Breakeven',
          xEnd: 'Above K2',
        },
        footerNote: 'Swipe → 3 checks before multi-leg entry',
      },
      {
        kicker: 'SPREAD PLAYBOOK · NO SURPRISE LOSSES',
        headline: 'Know your exact upper & lower breakeven first.',
        body: 'A structured spread cuts Theta bleed and stabilizes MTM swings during choppy sessions.',
        steps: [
          { num: '01', title: 'Map Breakeven Before Order', detail: 'Visualize exact expiry P&L at payoff.paperpe.in' },
          { num: '02', title: 'Check Span + Exposure Margin', detail: 'Calculate spread margin benefit at margin.paperpe.in' },
          { num: '03', title: 'Verify Greeks & IV Sensitivity', detail: 'Check Net Delta & Theta per day at greeks.paperpe.in' },
        ],
        footerNote: 'Swipe → Free Option Payoff Builder',
      },
      {
        kicker: 'FREE OPTION PAYOFF BUILDER',
        headline: 'Plot Bull Call Spreads, Straddles & Iron Condors live.',
        body: 'Test multi-leg option payoffs risk-free before placing a single order with real money.',
        statLabel: 'PAYOFF BUILDER',
        statValue: 'payoff.paperpe.in',
        statSub: 'Visual P&L curves · Margin & Breakeven Checks',
        footerNote: 'Defined risk beats blind naked bets · @paperpe.in',
      },
    ],
    caption: `A spread looks obvious in your head until NIFTY sits 80 points inside your short strike on expiry afternoon.\n\nPlot breakevens and max loss curves first on payoff.paperpe.in.\n\n—\n#OptionStrategies #BullCallSpread #IronCondor`,
  },
  {
    slug: 'swp-retirement-runway',
    theme: 'emerald-watchlist',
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
    caption: `Building a trading corpus or mutual fund portfolio is stage one — structuring sustainable monthly cashflow is stage two.\n\nTest different monthly withdrawal rates and return assumptions on swp.paperpe.in.\n\nSave this & follow @paperpe.in for daily trading tools.\n\n—\n#SWPIndia #FinancialFreedom #RetirementPlanning #PaperPe`,
  },
  {
    slug: 'virtual-terminal-10-lakhs',
    theme: 'bear-table-alert',
    slot: 'morning',
    tags: ['#PaperTradingIndia', '#Nifty50', '#OptionsTradingIndia', '#PaperPe', '#StockMarketIndia'],
    slides: [
      {
        kicker: 'FEATURE SPOTLIGHT · PAPER TRADING DESK',
        headline: 'Trade NIFTY, BankNifty & Stocks with ₹10,00,000 Virtual Capital.',
        body: 'Test new strategies on live NSE prices without losing real capital. Track real-time MTM, margin, and execution discipline with zero risk.',
        statLabel: 'INSTANT VIRTUAL TERMINAL',
        statValue: 'paperpe.in/trade',
        statSub: 'Live prices · Instant F&O & Equity practice desk',
        footerNote: 'Practice free · paperpe.in/trade',
      },
      {
        kicker: 'WHY TOP TRADERS PRACTICE FIRST',
        headline: 'Mistakes on virtual money teach real skill.',
        body: 'Refine entry timing, stop-loss placement, and lot sizing over 30 simulated trades before sizing up real capital.',
        statLabel: 'START IN 10 SECONDS',
        statValue: '₹0 Real Risk',
        statSub: 'Free paper trading desk on paperpe.in',
        footerNote: 'Share with a beginner trader',
      },
    ],
    caption: `Stop paying "market tuition" with real savings while testing brand-new setups.\n\nPaperPe gives you ₹10,00,000 in virtual capital on live Indian market quotes so you can practice NIFTY, BankNifty & stocks risk-free.\n\nBookmark paperpe.in/trade (link in bio) & follow @paperpe.in for daily 9 AM & 6 PM market tools.\n\n—\n#PaperTradingIndia #Nifty50 #OptionsTradingIndia #PaperPe #StockMarketIndia`,
  },
  {
    slug: 'pcr-sentiment-reader',
    theme: 'chalk-slate-cards',
    slot: 'morning',
    tags: ['#PutCallRatio', '#OptionChain', '#NiftyOptions', '#IndianStockMarket', '#PaperPe'],
    slides: [
      {
        kicker: 'FEATURE SPOTLIGHT · PUT-CALL RATIO',
        headline: 'Read institutional option writer positioning in 5 seconds.',
        body: 'When Put writers aggressively defend lower strikes and PCR climbs cleanly above 1.15, dips often attract support faster than breakouts fail.',
        bars: [
          { label: 'PCR < 0.70 (Overbought / Caution)', value: 'Heavy Call Writing', pct: 30, tone: 'red' },
          { label: 'PCR 0.85 – 1.10 (Balanced)', value: 'Range-Bound', pct: 60, tone: 'neutral' },
          { label: 'PCR > 1.20 (Bullish Support)', value: 'Strong Put Base', pct: 90, tone: 'green' },
        ],
        footerNote: 'Track live intraday PCR · pcr.paperpe.in',
      },
    ],
    caption: `Before buying calls or puts blindly on breakout candles, check whether Put or Call writers actually hold conviction at that strike.\n\nTrack live NIFTY & BANKNIFTY Put-Call Ratio free at pcr.paperpe.in.\n\nSave this cheat sheet & follow @paperpe.in.\n\n—\n#PutCallRatio #OptionChain #NiftyOptions #IndianStockMarket #PaperPe`,
  },
  {
    slug: 'live-stock-screener',
    theme: 'sky-bull-grid',
    slot: 'morning',
    tags: ['#StockScreener', '#BreakoutStocks', '#SwingTradingIndia', '#NSEIndia', '#PaperPe'],
    slides: [
      {
        kicker: 'FEATURE SPOTLIGHT · MARKET SCREENER',
        headline: 'Stop scanning 500 charts manually every morning.',
        body: 'Filter high-momentum NSE stocks, volume surges, and trend setups cleanly in one fast view built for intraday and swing traders.',
        statLabel: 'CLEAN SETUP FINDER',
        statValue: 'paperpe.in/screener',
        statSub: 'Live Momentum, Volume & Breakout scans free',
        footerNote: 'Find A+ watchlists before 9:15 AM',
      },
    ],
    caption: `Good trades start with the right watchlist — not chasing random stocks spiking at 10:30 AM.\n\nScan clean momentum and breakout candidates in seconds at paperpe.in/screener.\n\nFollow @paperpe.in for daily pre-market & post-market tools.\n\n—\n#StockScreener #BreakoutStocks #SwingTradingIndia #NSEIndia #PaperPe`,
  },
  {
    slug: 'market-mood-meter',
    theme: 'vibrant-color-tiles',
    slot: 'morning',
    tags: ['#MarketSentiment', '#NiftyBankNifty', '#FearAndGreed', '#TradingPsychology', '#PaperPe'],
    slides: [
      {
        kicker: 'FEATURE SPOTLIGHT · MARKET MOOD INDEX',
        headline: 'Check whether Dalal Street is in Extreme Fear or Greed.',
        body: 'Buying aggressively at Extreme Greed or shorting deep into Extreme Fear traps retail traders. Pair sentiment extremes with price structure.',
        statLabel: 'DAILY SENTIMENT PULSE',
        statValue: 'paperpe.in/mood',
        statSub: 'Live Fear vs Greed gauge before sizing positions',
        footerNote: 'Check mood before increasing leverage',
      },
    ],
    caption: `Are traders overly euphoric or panicking right now?\n\nExtreme sentiment tells you when NOT to chase late breakouts or oversized leverage.\n\nCheck today's live Market Mood gauge at paperpe.in/mood & follow @paperpe.in.\n\n—\n#MarketSentiment #NiftyBankNifty #FearAndGreed #TradingPsychology #PaperPe`,
  },
  {
    slug: 'smart-price-alerts',
    theme: 'neon-growth-coin',
    slot: 'morning',
    tags: ['#PriceAlerts', '#IntradayTradingIndia', '#Discipline', '#TradingSetup', '#PaperPe'],
    slides: [
      {
        kicker: 'FEATURE SPOTLIGHT · PRICE ALERTS',
        headline: 'Stop staring at 1-minute candles waiting for a level.',
        body: 'Screen-staring triggers boredom trades. Mark key NIFTY or stock zones in PaperPe Alerts and act only when price reaches your plan.',
        statLabel: 'ZERO BOREDOM TRADES',
        statValue: 'paperpe.in/alerts',
        statSub: 'Set crisp breakout & support watchlists',
        footerNote: 'Wait for your level · Trade the plan',
      },
    ],
    caption: `Most bad intraday losses don't come from bad analysis — they come from boredom clicks while waiting for price to reach your zone.\n\nMark your levels in paperpe.in/alerts and protect your focus.\n\nSave this & follow @paperpe.in.\n\n—\n#PriceAlerts #IntradayTradingIndia #Discipline #TradingSetup #PaperPe`,
  },
  {
    slug: 'events-calendar-check',
    theme: 'emerald-watchlist',
    slot: 'morning',
    tags: ['#RBIPolicy', '#StockMarketNewsIndia', '#EarningsSeason', '#FnOTrading', '#PaperPe'],
    slides: [
      {
        kicker: 'FEATURE SPOTLIGHT · EVENTS CALENDAR',
        headline: 'Never hold overnight options into a surprise macro event.',
        body: 'RBI MPC, CPI prints, US Fed nights, and index constituent earnings move India VIX violently. Check the calendar before holding overnight risk.',
        statLabel: 'MARKET CALENDAR',
        statValue: 'paperpe.in/events',
        statSub: 'RBI, Macro, Earnings & Expiry dates in one place',
        footerNote: 'Plan around volatility events',
      },
    ],
    caption: `Nothing ruins a clean iron condor or overnight swing faster than forgetting an RBI policy announcement or major bank earnings.\n\nCheck upcoming macro & market catalysts on paperpe.in/events.\n\nFollow @paperpe.in for daily 9 AM prep.\n\n—\n#RBIPolicy #StockMarketNewsIndia #EarningsSeason #FnOTrading #PaperPe`,
  },
  {
    slug: 'margin-leverage-check',
    theme: 'bear-table-alert',
    slot: 'morning',
    tags: ['#MarginTrading', '#PositionSizing', '#FuturesTrading', '#RiskControl', '#PaperPe'],
    slides: [
      {
        kicker: 'FEATURE SPOTLIGHT · MARGIN & LEVERAGE',
        headline: 'Full margin utilisation means zero room for normal volatility.',
        body: 'Using 95% of your account margin turns a tiny 0.8% intraday wiggle into forced square-offs and slippage.',
        bars: [
          { label: '30%–50% Margin Used', value: 'Calm buffer for swings', pct: 45, tone: 'green' },
          { label: '75% Margin Used', value: 'Tight drawdown room', pct: 75, tone: 'neutral' },
          { label: '95%+ Margin Used', value: 'Slippage & wipeout risk', pct: 98, tone: 'red' },
        ],
        footerNote: 'Size safely · margin.paperpe.in',
      },
    ],
    caption: `Just because your broker allows 5x intraday margin or maximum option-selling exposure doesn't mean deploying 100% of it is smart.\n\nAlways keep a cash buffer — calculate required margins first at margin.paperpe.in.\n\nSave this & follow @paperpe.in.\n\n—\n#MarginTrading #PositionSizing #FuturesTrading #RiskControl #PaperPe`,
  },
  {
    slug: 'trade-journal-habit',
    theme: 'chalk-slate-cards',
    slot: 'evening',
    tags: ['#TradingJournal', '#TraderDiscipline', '#SelfImprovement', '#StockMarketIndia', '#PaperPe'],
    slides: [
      {
        kicker: 'TRADING HABIT · AMATEUR VS PRO DESK',
        headline: 'What gets logged improves. What gets ignored repeats.',
        body: 'A 5-minute 6 PM journal habit exposes the 2 mistakes draining 80% of monthly P&L.',
        comparison: {
          leftTitle: 'UNTRACKED TRADER',
          leftItems: [
            'Enters on FOMO & Telegram noise',
            'Forgets why a loser got held late',
            'Repeats revenge trades weekly',
            'Only checks final ledger P&L',
          ],
          rightTitle: 'PAPERPE JOURNAL DESK',
          rightItems: [
            'Logs setup, reason & emotion tag',
            'Spots best 9:30–11:30 AM setups',
            'Cuts recurring overtrading hours',
            'Tracks disciplined R:R free',
          ],
        },
        footerNote: 'Log every setup cleanly · paperpe.in/journal',
      },
      {
        kicker: '5-MINUTE EVENING REVIEW',
        headline: 'Ask these 3 questions after every close.',
        body: 'Turn raw market sessions into measurable skill compounding.',
        steps: [
          { num: '01', title: 'Rule Adherence', detail: 'Did every entry wait for my pre-market zone?' },
          { num: '02', title: 'Stop-Loss Speed', detail: 'Was risk cut at invalidation without hoping?' },
          { num: '03', title: 'Best A+ Setup', detail: 'Which clean trade deserves more size next week?' },
        ],
        footerNote: 'Free trader diary · paperpe.in/journal',
      },
    ],
    caption: `Traders who don't journal keep paying for the exact same mistake every single month.\n\nSpend 5 minutes tonight logging your best setup and worst mistake inside paperpe.in/journal.\n\nSave this post & follow @paperpe.in for daily 6 PM desk tools.\n\n—\n#TradingJournal #TraderDiscipline #SelfImprovement #StockMarketIndia #PaperPe`,
  },
  {
    slug: 'analytics-equity-curve',
    theme: 'neon-growth-coin',
    slot: 'evening',
    tags: ['#TradingAnalytics', '#ProfitableTrader', '#PnLReview', '#FnOIndia', '#PaperPe'],
    slides: [
      {
        kicker: 'FEATURE SPOTLIGHT · PERFORMANCE ANALYTICS',
        headline: 'Track equity curves & cut your worst trading hour.',
        body: 'Most traders profit during morning momentum and give it back in midday chop. Inspect real metrics before scaling up.',
        kpis: [
          { label: 'METRICS TRACKED', value: 'Win % · R:R', tone: 'accent' },
          { label: 'BEST WINDOW', value: '9:30–11:30 AM', tone: 'green' },
          { label: 'CHOP LEAK', value: '1:00–2:15 PM', tone: 'red' },
        ],
        chartSvg: {
          kind: 'equity-curve',
          title: 'DISCIPLINED EQUITY CURVE VS OVERTRADING',
          badge: 'Sharpe + Expectancy',
          xStart: 'Week 1',
          xMid: 'Week 4',
          xEnd: 'Week 8',
        },
        footerNote: 'Swipe → 3-step weekly audit ritual',
      },
      {
        kicker: 'WEEKLY REVIEW · FIND YOUR PROFIT LEAK',
        headline: 'Cut the 1 losing habit costing 60% of monthly gains.',
        body: 'Reviewing your equity curve reveals whether overtrading, midday chop, or oversized losses drive drawdowns.',
        steps: [
          { num: '01', title: 'Audit Time-of-Day P&L', detail: 'Spot which market hours lose money at paperpe.in/analytics' },
          { num: '02', title: 'Measure Setup Expectancy', detail: 'Calculate ₹ expected per trade at expectancy.paperpe.in' },
          { num: '03', title: 'Log Emotions in Journal', detail: 'Track FOMO & revenge trades free at paperpe.in/journal' },
        ],
        footerNote: 'Swipe → Free PaperPe Performance Desk',
      },
      {
        kicker: 'FREE ANALYTICS & JOURNAL DESK',
        headline: 'Inspect your equity curve before scaling lot size.',
        body: 'Prove consistency across 50 virtual trades first — zero real money risked.',
        statLabel: 'OPEN FREE ANALYTICS',
        statValue: 'paperpe.in/analytics',
        statSub: 'Equity Curve · Expectancy · Win Rate & Drawdown Audit',
        footerNote: 'Follow @paperpe.in · Bookmark your weekend review',
      },
    ],
    caption: `Sometimes improving your P&L isn't about learning a new indicator — it's cutting the single worst setup or hour from your day.\n\nInspect your performance breakdown on paperpe.in/analytics.\n\nFollow @paperpe.in.\n\n—\n#TradingAnalytics #ProfitableTrader #PnLReview #FnOIndia #PaperPe`,
  },
  {
    slug: 'insider-bulk-deals',
    theme: 'vibrant-color-tiles',
    slot: 'evening',
    tags: ['#InsiderTradingData', '#BulkDeals', '#SmartMoney', '#IndianStocks', '#PaperPe'],
    slides: [
      {
        kicker: 'FEATURE SPOTLIGHT · SMART MONEY FLOWS',
        headline: 'Track where promoters & big funds are putting real money.',
        body: 'Monitor daily NSE bulk deals, block trades, and promoter buying activity after market hours before next-day gaps happen.',
        statLabel: 'INSTITUTIONAL DEAL TRACKER',
        statValue: 'paperpe.in/insider',
        statSub: 'Promoter buys, bulk & block deals in one clean feed',
        footerNote: 'Spot accumulation · paperpe.in/insider',
      },
    ],
    caption: `Want to know which midcaps and smallcaps saw institutional block deals or promoter buying after today's close?\n\nCheck the latest activity cleanly at paperpe.in/insider.\n\nSave this & follow @paperpe.in.\n\n—\n#InsiderTradingData #BulkDeals #SmartMoney #IndianStocks #PaperPe`,
  },
  {
    slug: 'weekly-contests-leaderboard',
    theme: 'neon-growth-coin',
    slot: 'evening',
    tags: ['#TradingContest', '#PaperTrading', '#Leaderboard', '#NiftyTraders', '#PaperPe'],
    slides: [
      {
        kicker: 'FEATURE SPOTLIGHT · PAPER TRADING CONTESTS',
        headline: 'Compete on skill & risk discipline — climb the PaperPe Leaderboard.',
        body: 'Test your strategy against fellow Indian traders in risk-free virtual contests where consistency matters as much as raw return.',
        statLabel: 'PROVE YOUR EDGE',
        statValue: 'paperpe.in/contests',
        statSub: 'Join free weekly practice challenges & rankings',
        footerNote: 'Compete risk-free · paperpe.in/contests',
      },
    ],
    caption: `Think your NIFTY or swing strategy has a real edge?\n\nPut it to the test against other Indian traders on zero real-money risk inside paperpe.in/contests & paperpe.in/leaderboard.\n\nFollow @paperpe.in to stay updated!\n\n—\n#TradingContest #PaperTrading #Leaderboard #NiftyTraders #PaperPe`,
  },
  {
    slug: 'tradingview-indicators-hub',
    theme: 'emerald-watchlist',
    slot: 'evening',
    tags: ['#TradingView', '#PineScript', '#TechnicalAnalysisIndia', '#Charts', '#PaperPe'],
    slides: [
      {
        kicker: 'FEATURE SPOTLIGHT · CUSTOM INDICATORS',
        headline: 'Clean, clutter-free TradingView scripts built for Indian indices.',
        body: 'Skip messy 12-indicator charts. Explore focused VWAP, SuperTrend, and structure scripts designed specifically for NSE price action.',
        statLabel: 'INDICATOR TOOLKIT',
        statValue: 'paperpe.in/indicators',
        statSub: 'Battle-tested chart overlays & setups',
        footerNote: 'Upgrade your chart clarity · paperpe.in',
      },
    ],
    caption: `Messy charts with 8 overlapping oscillators create analysis paralysis at live market speed.\n\nExplore clean, practical TradingView setups built for NSE charts at paperpe.in/indicators.\n\nSave this & follow @paperpe.in.\n\n—\n#TradingView #PineScript #TechnicalAnalysisIndia #Charts #PaperPe`,
  },
  {
    slug: 'free-trading-academy',
    theme: 'bear-table-alert',
    slot: 'evening',
    tags: ['#LearnTrading', '#StockMarketBasics', '#OptionsEducation', '#FinancialLiteracy', '#PaperPe'],
    slides: [
      {
        kicker: 'PAPERPE ECOSYSTEM · COMPLETE TOOLKIT',
        headline: 'Practice, Analyze & Master Indian F&O — ₹0 Cost.',
        body: 'Skip ₹49,999 "guru" courses. PaperPe bundles a ₹10L virtual trading desk, live NSE tools, and structured lessons into one free platform.',
        kpis: [
          { label: 'VIRTUAL DESK', value: '₹10,00,000', tone: 'accent' },
          { label: 'FREE TOOLS', value: '22 Calculators', tone: 'green' },
          { label: 'REAL RISK', value: '₹0 · No KYC', tone: 'green' },
        ],
        steps: [
          { num: '01', title: 'Learn Concepts (paperpe.in/learn)', detail: 'Greeks, Max Pain, PCR, VIX & position sizing guides' },
          { num: '02', title: 'Run Exact Math (tools)', detail: 'Check brokerage, drawdown recovery & spread payoffs' },
          { num: '03', title: 'Simulate Live (paperpe.in/trade)', detail: 'Take 30 practice trades before risking real money' },
        ],
        footerNote: 'Start free in 10 seconds · paperpe.in',
      },
      {
        kicker: 'EXPENSIVE COURSES VS PAPERPE',
        headline: 'Why pay to learn basic risk & option math?',
        body: 'Everything needed to build real execution discipline is built cleanly into one free workspace.',
        comparison: {
          leftTitle: 'PAID "GURU" GROUPS',
          leftItems: [
            '₹25,000+ upfront fees & upsells',
            'Cherry-picked P&L screenshots',
            'Blind tips with zero risk sizing',
            'No live practice desk or tools',
          ],
          rightTitle: 'PAPERPE PLATFORM',
          rightItems: [
            '100% Free calculators & guides',
            '₹10L simulated NSE & MCX desk',
            'Live Max Pain, PCR & VIX bands',
            'Trade journal & P&L analytics',
          ],
        },
        footerNote: 'Bookmark paperpe.in · Link in bio',
      },
    ],
    caption: `You don't need an expensive Telegram course to understand Option Greeks, Max Pain, and strict position sizing.\n\nExplore structured, practical Indian trading guides free at paperpe.in/learn.\n\nShare with someone starting out & follow @paperpe.in.\n\n—\n#LearnTrading #StockMarketBasics #OptionsEducation #FinancialLiteracy #PaperPe`,
  },
  {
    slug: 'cagr-vs-absolute-return',
    theme: 'bear-table-alert',
    slot: 'evening',
    tags: ['#CAGR', '#InvestingIndia', '#WealthCreation', '#MutualFunds', '#PaperPe'],
    slides: [
      {
        kicker: 'FEATURE SPOTLIGHT · CAGR & XIRR CHECK',
        headline: 'A "100% return" over 8 years is only 9.05% CAGR.',
        body: 'Doubling money sounds exciting until you annualise the timeline. Compare compounding speed vs fixed deposits.',
        kpis: [
          { label: '2X IN 3 YEARS', value: '26.0% CAGR', tone: 'green' },
          { label: '2X IN 5 YEARS', value: '14.9% CAGR', tone: 'green' },
          { label: '2X IN 8 YEARS', value: '9.05% CAGR', tone: 'red' },
        ],
        chartSvg: {
          kind: 'cagr-curve',
          title: 'EQUITY COMPOUNDING VS 6.5% BANK FD BENCHMARK',
          badge: 'True CAGR Lens',
          xStart: 'Year 1',
          xMid: 'Year 4',
          xEnd: 'Year 8',
        },
        footerNote: 'Swipe → Check your portfolio CAGR & XIRR',
      },
      {
        kicker: 'INVESTOR REALITY · TIME VALUE CHECK',
        headline: 'Never compare 1-year and 8-year total % gains.',
        body: 'Annualising returns exposes slow laggards hidden behind big cumulative return screenshots.',
        steps: [
          { num: '01', title: 'Compute True Annual CAGR', detail: 'Measure lumpsum growth pace cleanly at cagr.paperpe.in' },
          { num: '02', title: 'Check Irregular Cash-Flow XIRR', detail: 'Include staggered buys & partial exits for accuracy' },
          { num: '03', title: 'Benchmark vs NIFTY & FD', detail: 'Beat inflation + taxes decisively over multi-year holds' },
        ],
        footerNote: 'Swipe → Open Free CAGR Calculator',
      },
      {
        kicker: 'FREE CAGR & XIRR CALCULATOR',
        headline: 'Verify any stock or mutual fund return in 3 seconds.',
        body: 'Stop getting fooled by misleading total-percentage headlines.',
        statLabel: 'CHECK REAL RETURN AT',
        statValue: 'cagr.paperpe.in',
        statSub: 'Instant CAGR · Irregular XIRR & SIP Benchmark Desk',
        footerNote: 'Save this & follow @paperpe.in',
      },
    ],
    caption: `Don't fall for total-percentage screenshots without checking how many years it actually took.\n\nCheck true CAGR & irregular SIP/lumpsum XIRR in seconds at cagr.paperpe.in.\n\nSave this & follow @paperpe.in.\n\n—\n#CAGR #InvestingIndia #WealthCreation #MutualFunds #PaperPe`,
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
