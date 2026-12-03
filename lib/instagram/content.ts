export type IgCardTheme = 'dark-brief' | 'stone-rule' | 'chart-stat' | 'tool-spotlight';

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
  weekdayOnly?: boolean;
  tags: string[];
  slides: IgSlide[];
  caption: string;
}

export const IG_POST_TEMPLATES: IgPostTemplate[] = [
  {
    slug: 'direction-right-still-lost',
    theme: 'stone-rule',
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
        body: '1. Check expected 1-SD move from India VIX.\n2. Confirm your breakeven distance at expiry.\n3. Risk max 1–2% of total capital per trade.',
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
        footerNote: 'Bookmark for Monday morning prep',
      },
    ],
    caption: `Most traders focus on how much they want to make on a winning trade.\n\nProfessionals obsess over how deep a drawdown they allow on a bad week — because recovering from -50% takes a +100% run just to get back to zero.\n\nWhat is your strict daily max-loss limit?\n\n—\n#RiskManagement #StockMarketIndia #FnOTrading`,
  },
  {
    slug: 'hidden-brokerage-drag',
    theme: 'dark-brief',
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
    tags: ['#PersonalFinanceIndia', '#MutualFundsIndia', '#WealthBuilding'],
    slides: [
      {
        kicker: 'LONG-TERM WEALTH · THE 10% STEP-UP',
        headline: 'Increasing your SIP by 10% a year can nearly double your final corpus.',
        body: 'A flat ₹15,000/month SIP for 15 years at 12% builds ~₹75.7L. Stepping it up 10% annually as income grows pushes it past ₹1.30 Cr.',
        statLabel: 'FLAT VS 10% STEP-UP',
        statValue: '+₹54L Extra',
        statSub: 'Over 15 years at 12% annualized return',
        footerNote: 'Run your own numbers · sip.paperpe.in',
      },
    ],
    caption: `Active trading pays for discipline; long-term compounding builds freedom.\n\nYou don't need to start huge — even a 10% annual SIP step-up as your income grows dramatically changes year-15 outcomes.\n\nTry your own salary growth curve free on sip.paperpe.in (link in bio).\n\n—\n#PersonalFinanceIndia #MutualFundsIndia #WealthBuilding`,
  },
  {
    slug: 'pre-expiry-checklist',
    theme: 'dark-brief',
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
    tags: ['#MCXTrading', '#GoldMini', '#CrudeOilIndia'],
    slides: [
      {
        kicker: 'EVENING DESK · MCX COMMODITIES',
        headline: 'Trading Gold or Crude after office hours? Know your rupee per point first.',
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
    tags: ['#PaperTradingIndia', '#TradingDiscipline', '#BeginnerTradersIndia'],
    slides: [
      {
        kicker: 'SUNDAY REFLECTION · PROCESS FIRST',
        headline: 'Your first 30 trades on any new setup should cost ₹0.',
        body: 'Every mistake — late stop-losses, oversizing, revenge entries — teaches the exact same lesson on virtual capital without wiping out savings.',
        statLabel: 'FREE PRACTICE DESK',
        statValue: '₹10,00,000',
        statSub: 'Simulated capital on paperpe.in · Zero KYC',
        footerNote: 'Build muscle memory before risking real rupees',
      },
    ],
    caption: `Markets don't charge extra for practicing first.\n\nIf you're testing a new breakout rule, option spread, or MCX setup this week, log 20–30 simulated reps before putting real money behind it.\n\nWhat's one rule you broke last week that cost you?\n\n—\n#PaperTradingIndia #TradingDiscipline #BeginnerTradersIndia`,
  },
];

export function selectTemplateForDate(date = new Date(), preferredSlug?: string): IgPostTemplate {
  if (preferredSlug) {
    const found = IG_POST_TEMPLATES.find((t) => t.slug === preferredSlug);
    if (found) return found;
  }

  // Day-of-year deterministic rotation skipping weekdayOnly templates on weekends
  const istString = date.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
  const istDate = new Date(`${istString}T12:00:00Z`);
  const dayOfWeek = istDate.getUTCDay(); // 0=Sun, 6=Sat
  const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

  const pool = isWeekend
    ? IG_POST_TEMPLATES.filter((t) => !t.weekdayOnly)
    : IG_POST_TEMPLATES;

  const startOfYear = new Date(Date.UTC(istDate.getUTCFullYear(), 0, 1));
  const dayOfYear = Math.floor((istDate.getTime() - startOfYear.getTime()) / (1000 * 60 * 60 * 24));

  return pool[dayOfYear % pool.length];
}
