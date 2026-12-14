export type TrackLevel = 'Beginner' | 'Intermediate' | 'Advanced' | 'All Levels';

export interface LessonQuiz {
  question: string;
  options: string[];
  correctIdx: number;
  explanation: string;
}

export interface AcademyLesson {
  id: string;
  title: string;
  duration: string;
  keyRule: string;
  summary: string;
  indiaExample: string;
  steps: [string, string, string];
  toolHref: string;
  toolLabel: string;
  blogHref?: string;
  blogLabel?: string;
  quiz: LessonQuiz;
}

export interface AcademyTrack {
  id: string;
  order: string;
  title: string;
  subtitle: string;
  level: TrackLevel;
  badge: string;
  lessons: AcademyLesson[];
}

export interface GlossaryTerm {
  term: string;
  category: 'F&O' | 'Greeks' | 'Risk' | 'Orders' | 'MCX' | 'Tax';
  plainMeaning: string;
  indiaRule: string;
  toolHref: string;
  toolLabel: string;
}

export interface ReadinessItem {
  id: string;
  title: string;
  detail: string;
  href: string;
  ctaLabel: string;
}

export const ACADEMY_TRACKS: AcademyTrack[] = [
  {
    id: 'foundations',
    order: '01',
    title: 'Indian Market Foundations',
    subtitle: 'NSE/BSE structure, CNC vs MIS vs NRML orders, and building discipline with ₹10L virtual capital.',
    level: 'Beginner',
    badge: 'Start Here',
    lessons: [
      {
        id: 'spot-futures-options',
        title: 'Spot vs Futures vs Options Explained Simply',
        duration: '5 min',
        keyRule: 'Spot owns the business; Futures mirror price with margin; Options price time + volatility + direction.',
        summary:
          'Most new Indian traders jump straight into weekly options without knowing how delivery equities, futures contracts, and option premiums behave differently when NIFTY pauses.',
        indiaExample:
          'Buying 10 shares of HDFCBANK (CNC) has no expiry date. Buying NIFTY Futures carries ~1:1 index exposure with expiry, while buying a weekly ATM Call loses value every hour if NIFTY goes sideways.',
        steps: [
          'Start every new setup on equity spot charts before touching weekly derivatives.',
          'Check lot size & notional exposure before selecting Futures or Options.',
          'Test how spot, futures, and options react side-by-side inside the PaperPe simulator.',
        ],
        toolHref: '/trade',
        toolLabel: 'Practice on ₹10L Virtual Desk',
        blogHref: '/blog/nifty-options-trading',
        blogLabel: 'Read NIFTY Options Beginner Guide',
        quiz: {
          question: 'Which NSE product loses value purely from the passage of time even if the underlying stock stays flat?',
          options: ['Equity Delivery (CNC)', 'Out-of-the-money Option Buyers', 'Cash Dividend Shares'],
          correctIdx: 1,
          explanation: 'Options carry decaying time value (Theta). Holding long options in flat markets erodes premium every hour.',
        },
      },
      {
        id: 'order-types-india',
        title: 'CNC, MIS, NRML & Stop-Loss Limit Orders',
        duration: '6 min',
        keyRule: 'Never place naked Market orders in illiquid strikes; always pair SL-Limit with hard risk limits.',
        summary:
          'Using the wrong product code triggers surprise auto-square-off penalties at 3:15 PM (MIS) or overnight shortfall charges (NRML).',
        indiaExample:
          'If you buy NIFTY 25,800 CE in MIS at 1:30 PM expecting a swing hold, your broker auto-closes it around 3:15–3:20 PM plus auto-square-off fees—even if your thesis needs overnight follow-through.',
        steps: [
          'Use CNC strictly for cash equity delivery with 0 auto-square-off.',
          'Use MIS only for strict intraday exits before 3:15 PM IST.',
          'Use SL-Limit (trigger + limit buffer) rather than wide Market orders in volatile opens.',
        ],
        toolHref: '/margin',
        toolLabel: 'Check F&O Margin Calculator',
        blogHref: '/blog/nifty-options-lot-size-margin',
        blogLabel: 'Lot Size & SEBI Margin Rules',
        quiz: {
          question: 'What happens to an open MIS intraday position left unclosed past ~3:15–3:20 PM IST?',
          options: ['It automatically converts to CNC free', 'The broker auto-squares it off', 'Exchange extends session to 5:00 PM'],
          correctIdx: 1,
          explanation: 'MIS (Margin Intraday Square-off) positions are forcibly closed by brokers before NSE close, often with extra square-off charges.',
        },
      },
      {
        id: 'why-paper-trade-first',
        title: 'How to Use ₹10L Virtual Capital Like Real Money',
        duration: '5 min',
        keyRule: 'Paper trading only helps if you respect stop-losses, realistic lot sizes, and log every entry.',
        summary:
          'Treat virtual practice as a flight simulator: reckless 50-lot YOLO bets train bad habits, whereas 30+ rule-based paper trades expose your real edge before risking rupees.',
        indiaExample:
          'Practicing 40 trades at 1–2 NIFTY lots in PaperPe proves whether your morning breakout setup beats brokerage, STT, and slippage—costing ₹0 tuition.',
        steps: [
          'Set a realistic virtual size matching what you would deploy in live markets.',
          'Never delete or widen your stop-loss mid-trade during simulation.',
          'Review win rate, average winner, and worst hour inside Analytics before going live.',
        ],
        toolHref: '/journal',
        toolLabel: 'Open Trade Journal',
        blogHref: '/blog/paper-trading-benefits',
        blogLabel: 'Why Paper Trading Saves Lakhs',
        quiz: {
          question: 'What is the biggest mistake traders make while paper trading?',
          options: ['Risking tiny realistic lots', 'Taking reckless oversized bets with zero stop-loss', 'Reviewing trades weekly'],
          correctIdx: 1,
          explanation: 'Taking oversized no-SL bets on a simulator reinforces dangerous habits that blow up real capital later.',
        },
      },
    ],
  },
  {
    id: 'risk-sizing',
    order: '02',
    title: 'Risk Sizing, Drawdown & Costs',
    subtitle: 'Protect capital with the 1%–2% rule, survive drawdown asymmetry, and eliminate hidden fee leaks.',
    level: 'Beginner',
    badge: 'Most Essential',
    lessons: [
      {
        id: 'position-sizing-2pct',
        title: 'The 1%–2% Rule & Exact Lot Quantity Math',
        duration: '6 min',
        keyRule: 'Safe Lots = (Account × Risk%) ÷ (Stop-Loss Points × Lot Size). Never pick lots by gut feel.',
        summary:
          'Even a high-accuracy strategy experiences 5–6 losing setups in a row. Keeping single-trade risk capped at 1%–2% ensures streaks remain recoverable.',
        indiaExample:
          'On ₹1,00,000 capital with 1.5% risk (₹1,500 max loss) and a 20-point NIFTY option SL on a 65-qty lot (₹1,300 risk/lot), safe size is strictly 1 lot—not 5 lots.',
        steps: [
          'Decide your maximum ₹ loss BEFORE looking at option premiums.',
          'Compute exact allowable lots using your setup’s stop-loss distance.',
          'Never increase lot size solely to recover yesterday’s red MTM.',
        ],
        toolHref: '/tools/position-size',
        toolLabel: 'Calculate Exact Safe Lots',
        blogHref: '/blog/position-sizing-guide',
        blogLabel: 'Read Full Position Sizing Guide',
        quiz: {
          question: 'With ₹2,00,000 capital and a strict 1% risk cap (₹2,000), what should you do if a 1-lot option stop-loss risks ₹3,500?',
          options: ['Take 2 lots to average down', 'Skip the trade or switch to a defined-risk spread', 'Remove the stop-loss'],
          correctIdx: 1,
          explanation: 'If 1 minimum lot exceeds your max rupee risk budget, skip the setup or use a spread—never violate your risk ceiling.',
        },
      },
      {
        id: 'drawdown-recovery-math',
        title: 'Why a -50% Loss Needs +100% Just to Break Even',
        duration: '5 min',
        keyRule: 'Losses cut your remaining base faster than gains restore it—prevent deep drawdowns early.',
        summary:
          'Beginner traders assume +50% reverses -50%. In reality, ₹1,00,000 down 50% becomes ₹50,000—and +50% on ₹50,000 leaves you at ₹75,000 (-25% underwater).',
        indiaExample:
          'A -10% drawdown needs +11.1% recovery. A -25% drawdown needs +33.3%. Letting a bad expiry spiral to -75% demands an extraordinary +300% run just to get back to zero.',
        steps: [
          'Set both a per-trade stop-loss AND a daily max-loss cutoff (e.g., 3% day stop).',
          'Step down lot sizes automatically during any 10%+ drawdown.',
          'Audit exact recovery math inside the Drawdown Calculator before averaging losers.',
        ],
        toolHref: '/tools/drawdown-risk',
        toolLabel: 'Open Drawdown & Risk Calculator',
        blogHref: '/blog/why-95-percent-traders-lose-money',
        blogLabel: 'Why 95% of F&O Traders Lose',
        quiz: {
          question: 'If a ₹1,00,000 account suffers a 50% drawdown to ₹50,000, what return is needed just to break even?',
          options: ['+50%', '+75%', '+100%'],
          correctIdx: 2,
          explanation: 'You must double ₹50,000 (+100%) to return to ₹1,00,000.',
        },
      },
      {
        id: 'brokerage-stt-drag',
        title: 'Hidden Contract-Note Drag: Brokerage + STT + GST',
        duration: '5 min',
        keyRule: 'Tiny 2-point scalps with high turnover often end red in the contract note even on green MTM days.',
        summary:
          'Flat ₹20/order looks cheap, but combined with STT, NSE transaction fees, 18% GST, Stamp Duty, and SEBI turnover charges, 15 quick scalps quietly leak lakhs per year.',
        indiaExample:
          'Four rapid 1-lot option scalps earning +₹500 gross P&L can incur ~₹420–₹540 in statutory taxes + brokerage, leaving almost nothing net.',
        steps: [
          'Calculate your true breakeven points per lot across Zerodha, Dhan, Groww, and Upstox.',
          'Filter out sub-1:1.5 R:R micro-scalps where taxes exceed setup edge.',
          'Journal net P&L after charges—never gross terminal P&L alone.',
        ],
        toolHref: '/tools/brokerage',
        toolLabel: 'Compare Indian Broker Charges',
        blogHref: '/blog/zerodha-vs-upstox-vs-dhan',
        blogLabel: 'Zerodha vs Dhan vs Upstox Guide',
        quiz: {
          question: 'Which fee component applies even when brokers advertise ₹0 delivery or low-fee options trading?',
          options: ['STT, exchange charges, stamp duty & GST', 'Free software bonus', 'Zero tax rebate'],
          correctIdx: 0,
          explanation: 'Statutory levies (STT, NSE/BSE transaction charges, SEBI fee, Stamp Duty, and 18% GST) apply regardless of discount broker pricing.',
        },
      },
    ],
  },
  {
    id: 'price-action',
    order: '03',
    title: 'Price Action, CPR & Timing',
    subtitle: 'Mark Camarilla & CPR pivots pre-open, respect India market windows, and avoid liquidity traps.',
    level: 'Intermediate',
    badge: 'Intraday Edge',
    lessons: [
      {
        id: 'cpr-pivots-premarket',
        title: 'CPR Width & Camarilla Pivots Before 9:15 AM',
        duration: '6 min',
        keyRule: 'Narrow CPR warns of potential trend expansion; wide CPR warns of range-bound chop.',
        summary:
          'Professional Indian intraday traders mark Central Pivot Range (TC, Pivot, BC) and prior day high/low before market open so emotions never dictate levels.',
        indiaExample:
          'When NIFTY prints an unusually narrow CPR on Tuesday morning after 2 tight inside days, a clean break above R1/R2 often produces directional follow-through instead of mean reversion.',
        steps: [
          'Input yesterday’s H/L/C into the Pivot & CPR desk at 9:00 AM IST.',
          'Expect trend continuation on narrow CPR breaks; use mean-reversion spreads on wide CPR.',
          'Combine pivot levels with live NIFTY OI walls to confirm real resistance.',
        ],
        toolHref: '/tools/pivots',
        toolLabel: 'Plot Today’s CPR & Pivots',
        blogHref: '/blog/best-time-to-trade',
        blogLabel: 'Best Hours to Trade NIFTY',
        quiz: {
          question: 'What does a very narrow Central Pivot Range (CPR) typically hint ahead of the session?',
          options: ['Guaranteed flat chop all day', 'Higher probability of a trending breakout move', 'Market holiday'],
          correctIdx: 1,
          explanation: 'Price compression inside a narrow CPR often precedes volatility expansion and directional trending sessions.',
        },
      },
      {
        id: 'india-trading-clock',
        title: 'India Session Clock: 9:30–11:30 AM vs Midday Chop',
        duration: '5 min',
        keyRule: 'Best momentum concentrates in 9:30–11:30 AM and 2:00–3:15 PM; 12:00–1:45 PM bleeds buyers.',
        summary:
          'Analytics across thousands of paper trades show option buyers give back morning gains by overtrading flat midday European-open lull candles.',
        indiaExample:
          'Skipping the 12:15–1:45 PM sideways chop alone lifts average setup expectancy dramatically without changing indicators.',
        steps: [
          'Wait 15 minutes (9:15–9:30 AM) so overnight gaps & retail stops settle.',
          'Focus active directional setups between 9:30–11:30 AM and post-2:00 PM trend breaks.',
          'Audit your own hourly P&L distribution inside PaperPe Analytics.',
        ],
        toolHref: '/analytics',
        toolLabel: 'Audit Hourly Win Rate',
        blogHref: '/blog/best-time-to-trade',
        blogLabel: 'Hour-by-Hour NIFTY Session Breakdown',
        quiz: {
          question: 'Which intraday window historically destroys the most option-buying edge due to range-bound chop?',
          options: ['9:45 AM – 10:45 AM', '12:15 PM – 1:45 PM', '2:15 PM – 3:10 PM'],
          correctIdx: 1,
          explanation: 'Midday sessions often lack institutional volume, causing rapid Theta decay with tiny follow-through.',
        },
      },
      {
        id: 'averaging-loser-trap',
        title: 'Why Adding to Losing Trades Ruins Good Weeks',
        duration: '5 min',
        keyRule: 'Never lower option average cost blindly—an option losing 50% can still fall another 80%.',
        summary:
          'Averaging down works slowly in diversified index SIPs, but in weekly decaying options it turns a tiny controlled loss into catastrophic leverage.',
        indiaExample:
          'Vikram buys 2 lots at ₹120, adds 4 lots at ₹60 to see ₹80 average—then at ₹20 loses -₹23,400 instead of cutting at ₹90 (-₹3,900).',
        steps: [
          'Check exact blended average & recovery % before adding a single extra share.',
          'Scale into strength above VWAP/swing confirmation, never falling weekly contracts.',
          'Enforce a hard daily max-loss stop so tilt never compounds losses.',
        ],
        toolHref: '/tools/averaging',
        toolLabel: 'Test Averaging Down Calculator',
        blogHref: '/blog/top-fo-trading-mistakes',
        blogLabel: '10 F&O Mistakes Traders Repeat',
        quiz: {
          question: 'Why is averaging down weekly options fundamentally different from SIPs in NIFTY 50?',
          options: ['Options have infinite life', 'Weekly options expire to ₹0 and experience accelerating Theta decay', 'Brokers ban SIPs'],
          correctIdx: 1,
          explanation: 'Unlike index equity holdings, weekly options face an expiration deadline where OTM contracts decay completely to zero.',
        },
      },
    ],
  },
  {
    id: 'options-greeks',
    order: '04',
    title: 'Option Chain, Greeks & India VIX',
    subtitle: 'Read Open Interest walls, compute 1-SD VIX bands, and avoid paying peak pre-event IV.',
    level: 'Intermediate',
    badge: 'F&O Core',
    lessons: [
      {
        id: 'oi-pcr-maxpain',
        title: 'Decoding Open Interest, PCR & Max Pain Magnet',
        duration: '7 min',
        keyRule: 'Track CHANGE in Open Interest alongside price—option sellers’ heaviest walls define realistic floors & ceilings.',
        summary:
          'Instead of guessing cheap strikes, read where institutional writers defend Call resistance and Put support across NIFTY and BANKNIFTY expiries.',
        indiaExample:
          'When Call OI surges by +45L contracts at 26,000 CE while Put OI at 25,800 PE shifts higher and Max Pain sits at 25,900, buying 26,100 CE blindly fights heavy writer walls.',
        steps: [
          'Check live Call vs Put OI concentration and Change in OI first.',
          'Use Put-Call Ratio (PCR > 1.55 overbought / < 0.65 oversold) to avoid chasing extremes.',
          'Locate the Max Pain equilibrium strike before expiry afternoon.',
        ],
        toolHref: '/max-pain',
        toolLabel: 'Open Live Max Pain & PCR',
        blogHref: '/blog/how-to-read-option-chain',
        blogLabel: 'How to Read an Option Chain',
        quiz: {
          question: 'What does heavy Change in Call Open Interest building rapidly at 26,000 CE usually indicate?',
          options: ['Guaranteed breakout above 26,500 immediately', 'Strong overhead resistance where call sellers are active', 'Zero trading activity'],
          correctIdx: 1,
          explanation: 'Large Call OI additions typically represent institutional option writers defending that level as resistance.',
        },
      },
      {
        id: 'theta-decay-vix-band',
        title: 'Theta Burn & India VIX 1-SD Daily Expected Range',
        duration: '6 min',
        keyRule: 'Daily 1-SD move = Spot × (India VIX ÷ √252). Stop picking targets outside VIX probability.',
        summary:
          'At India VIX 14 and NIFTY 25,000, the options market implies roughly ±220 points (68% odds). Buying 500-point OTM calls fights both Theta decay and probability.',
        indiaExample:
          'Every weekly contract loses ~60% of its remaining extrinsic value in the final 48 hours before expiry close if spot stalls.',
        steps: [
          'Run Spot & today’s India VIX in the VIX Range Desk before picking strikes.',
          'Stay near ATM or switch to debit spreads in the final 2 days to expiry.',
          'Avoid overnight naked OTM buys when VIX is below 12.',
        ],
        toolHref: '/tools/vix-range',
        toolLabel: 'Run India VIX Band Tool',
        blogHref: '/blog/theta-decay-options',
        blogLabel: 'Theta Decay Explained',
        quiz: {
          question: 'Why divide India VIX by ≈15.87 (√252) before buying intraday NIFTY options?',
          options: ['To convert annualised volatility into today’s 1-SD expected point move', 'To compute income tax', 'To calculate SEBI stamp duty'],
          correctIdx: 0,
          explanation: 'India VIX is annualised volatility. Dividing by √252 trading days estimates today’s 1-standard-deviation expected move.',
        },
      },
      {
        id: 'iv-crush-events',
        title: 'Event-Day IV Crush: RBI Policy, Budget & Earnings',
        duration: '6 min',
        keyRule: 'Even if NIFTY moves in your direction after an announcement, collapsing Implied Volatility cuts option prices.',
        summary:
          'Ahead of RBI MPC or Union Budget, option premiums inflate with fear. Once uncertainty resolves, Vega dumps IV sharply—crushing naked buyers.',
        indiaExample:
          'A trader buys expensive 26,000 CE right before Budget speech; NIFTY moves +120 pts, yet IV drops from 24% to 14%, turning their call red.',
        steps: [
          'Check upcoming RBI, FOMC & Budget catalysts inside Events Calendar.',
          'Inspect Vega sensitivity on Black-Scholes Greeks before holding into events.',
          'Use Bull Call / Bear Put spreads so long & short legs cancel excess Vega risk.',
        ],
        toolHref: '/calculator',
        toolLabel: 'Test Greeks & IV Crush Tool',
        blogHref: '/blog/iv-crush-explained',
        blogLabel: 'Budget Day IV Crush Case Study',
        quiz: {
          question: 'Which option spread helps neutralize high pre-event Implied Volatility (Vega) risk?',
          options: ['Buying naked far-OTM weekly calls', 'Defined-risk debit or credit spreads (selling an offsetting strike)', 'Removing stop-losses'],
          correctIdx: 1,
          explanation: 'By simultaneously selling an OTM strike against your long option, a spread offsets much of the post-event IV crush.',
        },
      },
    ],
  },
  {
    id: 'spreads-hedging',
    order: '05',
    title: 'Defined-Risk Option Spreads',
    subtitle: 'Replace fragile naked buying with Bull Call Spreads, Credit Spreads, and Sideways Iron Condors.',
    level: 'Advanced',
    badge: 'Pro Edge',
    lessons: [
      {
        id: 'bull-call-debit-spread',
        title: 'Bull Call Spread: Cut Cost, Cut Theta & Define Risk',
        duration: '7 min',
        keyRule: 'Buy ATM Call + Sell OTM Call caps upside target in exchange for lower cost and slower Theta bleed.',
        summary:
          'Instead of risking 100% of an expensive naked call when expecting a +200-point swing, a Bull Call Spread reduces breakeven and boosts probability of profit.',
        indiaExample:
          'Buying 25,500 CE at ₹210 while selling 25,800 CE at ₹90 cuts net debit to ₹120—lowering max loss by 43% and halving net Theta bleed.',
        steps: [
          'Pick your realistic upside target strike from India VIX or resistance OI.',
          'Plot the exact expiry payoff curve and breakeven before placing legs.',
          'Execute both hedge legs cleanly (buy protection first for SEBI margin benefit).',
        ],
        toolHref: '/options-pl-calculator',
        toolLabel: 'Open Options Payoff Matrix',
        blogHref: '/blog/options-buying-vs-selling',
        blogLabel: 'Options Buying vs Selling Honestly',
        quiz: {
          question: 'In a Bull Call Spread (Buy lower CE + Sell higher CE), why should retail traders buy the hedge/long leg first under SEBI margin rules?',
          options: ['To immediately receive spread margin benefit and avoid peak margin penalties', 'Only to pay extra brokerage', 'It makes expiry happen faster'],
          correctIdx: 0,
          explanation: 'Executing the protective buy leg first keeps peak margin utilization low and prevents SEBI margin shortfall penalties.',
        },
      },
      {
        id: 'credit-spreads-defined-loss',
        title: 'Bull Put & Bear Call Credit Spreads (Safe Selling)',
        duration: '7 min',
        keyRule: 'Never sell naked unlimited-loss options; always cap tail risk with an OTM hedge leg.',
        summary:
          'Credit spreads collect net premium while locking in a strict known maximum loss even if a black-swan gap hits overnight.',
        indiaExample:
          'Selling 25,400 PE and buying 25,200 PE collects net credit while capping worst-case risk to (200 - net credit) × lot size—even if NIFTY gaps down 800 points.',
        steps: [
          'Place short strikes outside heavy Put/Call Open Interest support/resistance.',
          'Verify Margin Required and Return on Margin in the Margin Tool.',
          'Respect your exit rule when price breaches short strike instead of hoping.',
        ],
        toolHref: '/margin',
        toolLabel: 'Check Hedge Margin Savings',
        blogHref: '/blog/bull-put-spread-bear-call-spread',
        blogLabel: 'Credit Spreads Without Unlimited Loss',
        quiz: {
          question: 'What distinguishes a Bull Put Credit Spread from selling a naked Put?',
          options: ['Infinite risk', 'Strict capped max loss from the purchased lower-strike protective Put', 'No expiry date'],
          correctIdx: 1,
          explanation: 'Buying the further-OTM Put places a hard floor on max possible loss regardless of gap size.',
        },
      },
      {
        id: 'iron-condor-sideways',
        title: 'Iron Condor Mastery for Range-Bound NIFTY Weeks',
        duration: '8 min',
        keyRule: 'Earn time decay inside a wide range when Market Mood is neutral and VIX is elevated.',
        summary:
          'Indian indices spend nearly 65% of sessions consolidating between macro catalysts. An Iron Condor combines a Bull Put Spread + Bear Call Spread to monetize sideways action.',
        indiaExample:
          'With NIFTY at 25,600 and wide CPR/neutral PCR, shorting 25,200 PE & 26,000 CE hedged by 25,000 PE & 26,200 CE profits as long as NIFTY finishes inside 25,200–26,000.',
        steps: [
          'Confirm range-bound regime on Today’s Outlook & Market Mood Meter.',
          'Set short wings at 1-SD VIX distance or peak Call/Put OI walls.',
          'Test adjustments & breakeven shifts inside the ₹10L simulator first.',
        ],
        toolHref: '/today',
        toolLabel: 'Check Daily Market Regime',
        blogHref: '/blog/iron-condor-strategy-india',
        blogLabel: 'Read Iron Condor India Guide',
        quiz: {
          question: 'Under what market condition does an Iron Condor perform best?',
          options: ['Explosive trending breakout days', 'Range-bound sideways consolidation within expected OI walls', 'Circuit-breaker crashes'],
          correctIdx: 1,
          explanation: 'Iron Condors profit from Theta decay when price stays between both short option strikes until expiry.',
        },
      },
    ],
  },
  {
    id: 'mcx-tax-wealth',
    order: '06',
    title: 'MCX Evening, Taxes & Wealth',
    subtitle: 'Trade MCX Gold/Crude safely, master Indian F&O turnover audit rules, and automate Step-Up SIPs.',
    level: 'All Levels',
    badge: 'India Specific',
    lessons: [
      {
        id: 'mcx-evening-commodities',
        title: 'MCX GoldM, SilverMic & CrudeOilM Evening Playbook',
        duration: '6 min',
        keyRule: 'MCX liquidity peaks 5:00 PM–11:30 PM IST around US macro data & NYMEX/COMEX opens.',
        summary:
          'Working professionals trade MCX after 5 PM without staring at NSE all morning—but tick size, lot multipliers, and dollar/inventory spikes require strict sizing.',
        indiaExample:
          'A ₹10 move in MCX GOLDM (100g) moves P&L by ₹1,000, whereas CRUDEOILM (10 bbl) swings ₹100 per ₹10 point. Check tick value BEFORE US Inventory Wednesdays.',
        steps: [
          'Check exact lot multiplier & rupee-per-tick inside the MCX Tick Calculator.',
          'Watch US CPI, FOMC & EIA Crude inventory windows in Events Calendar.',
          'Rehearse evening setups with virtual capital before live commodity margin.',
        ],
        toolHref: '/tools/mcx-tick',
        toolLabel: 'Open MCX Tick & P&L Tool',
        blogHref: '/blog/mcx-gold-trading-guide',
        blogLabel: 'MCX Gold & Crude Guide',
        quiz: {
          question: 'When does MCX Gold and Crude Oil liquidity typically surge for Indian traders?',
          options: ['Early 6:00 AM IST', 'Evening 5:00 PM – 11:30 PM IST overlapping US sessions', 'Sunday afternoons'],
          correctIdx: 1,
          explanation: 'US COMEX/NYMEX market opens and US economic releases drive peak evening liquidity and volatility on MCX.',
        },
      },
      {
        id: 'fno-tax-turnover-india',
        title: 'F&O Turnover for Income Tax Audit (Notional Myth Busted)',
        duration: '6 min',
        keyRule: 'Tax F&O turnover sums absolute trade profit + absolute trade loss (|P| + |L|), NOT crore contract notional.',
        summary:
          'Every March, traders panic seeing ₹15 Cr+ contract turnover on broker reports. Indian Income Tax turnover follows ICAI guidance based on net settlement differences.',
        indiaExample:
          'Five trades ending +₹12,000, -₹8,000, +₹5,000, -₹4,000, +₹1,000 have ₹30,000 F&O tax turnover (12k+8k+5k+4k+1k)—even if notional value crossed crores.',
        steps: [
          'Compute exact F&O tax turnover & audit applicability via PaperPe Tax Desk.',
          'Distinguish non-speculative F&O business income from Intraday Equity speculative income.',
          'Remember STCG (20%) & LTCG (12.5% above ₹1.25L exemption) on delivery equity.',
        ],
        toolHref: '/tools/tax-turnover',
        toolLabel: 'Check F&O Turnover & Tax',
        blogHref: '/blog/nifty-options-lot-size-margin',
        blogLabel: 'Indian F&O Rules Breakdown',
        quiz: {
          question: 'How is Indian F&O turnover calculated for Income Tax audit threshold checks?',
          options: ['Total buy value + sell value in crores', 'Sum of absolute values of positive AND negative net trade differences', 'Only brokerage paid'],
          correctIdx: 1,
          explanation: 'Per ICAI tax guidelines, F&O turnover totals the absolute profits and absolute losses of settled trades (+ option sale premiums where applicable).',
        },
      },
      {
        id: 'step-up-sip-compounding',
        title: 'The Dual Engine: Active Trading + 10% Step-Up SIP Wealth',
        duration: '5 min',
        keyRule: 'Trading creates active cash flow; Step-Up SIP + SWP turns active savings into unstoppable compounding.',
        summary:
          'Never keep 100% of net worth inside F&O margin accounts. Automatically sweep winning months into equity SIPs stepping up 10% annually.',
        indiaExample:
          'Starting ₹15,000/month at 12% CAGR for 15 years yields ₹75.7L flat vs ₹1.30 Cr with just a 10% annual step-up (+₹54.3L extra wealth).',
        steps: [
          'Audit true annualized CAGR / XIRR instead of cherry-picked cumulative percentages.',
          'Sweep monthly trading surplus into core SIP compounding every quarter.',
          'Model long-term SWP withdrawal safety at retirement.',
        ],
        toolHref: '/tools/sip',
        toolLabel: 'Model Step-Up SIP Curve',
        blogHref: '/blog/paper-trading-kya-hai',
        blogLabel: 'Smart Capital Habits (Hindi Guide)',
        quiz: {
          question: 'Why does a 10% annual Step-Up SIP outperform a flat SIP so dramatically by Year 15?',
          options: ['It avoids inflation silently shrinking monthly contributions while compounding earlier boosts longer', 'Banks double FD rates automatically', 'Zero compounding effect'],
          correctIdx: 0,
          explanation: 'Increasing SIP annually matches rising income and injects larger capital into compounding before peak exponent years.',
        },
      },
    ],
  },
];

export const GLOSSARY_TERMS: GlossaryTerm[] = [
  {
    term: 'Theta Decay (Time Value)',
    category: 'Greeks',
    plainMeaning: 'The rupee value an option loses every single day solely from moving closer to expiry.',
    indiaRule: 'Accelerates sharply in the last 48 hours before weekly NIFTY/BANKNIFTY expiry.',
    toolHref: '/calculator',
    toolLabel: 'Option Greeks Calculator',
  },
  {
    term: 'India VIX (1-SD Move)',
    category: 'Greeks',
    plainMeaning: 'Market-implied 30-day annualized volatility expectation for NIFTY 50.',
    indiaRule: 'Divide India VIX by 15.87 (√252) × Spot to estimate today’s 1-SD expected range.',
    toolHref: '/tools/vix-range',
    toolLabel: 'VIX Range Desk',
  },
  {
    term: 'Max Pain',
    category: 'F&O',
    plainMeaning: 'The strike price where aggregate open Option buyers face max loss and writers pay least.',
    indiaRule: 'Acts like a magnet on calm expiry afternoons when no fresh catalyst breaks OI walls.',
    toolHref: '/max-pain',
    toolLabel: 'Live Max Pain & PCR',
  },
  {
    term: 'Put-Call Ratio (PCR)',
    category: 'F&O',
    plainMeaning: 'Total Put Open Interest divided by Total Call Open Interest across an expiry.',
    indiaRule: 'PCR > 1.55 flashes crowded bullish positioning (reversal trap risk); < 0.65 shows oversold fear.',
    toolHref: '/pcr',
    toolLabel: 'Open PCR Sentiment',
  },
  {
    term: 'IV Crush',
    category: 'Greeks',
    plainMeaning: 'Rapid collapse in Implied Volatility immediately after an anticipated news/event outcome.',
    indiaRule: 'Causes option premiums to drop post-RBI, Budget, or Q3 results even on mild favorable moves.',
    toolHref: '/calculator',
    toolLabel: 'Test Vega Sensitivity',
  },
  {
    term: 'Drawdown Asymmetry',
    category: 'Risk',
    plainMeaning: 'Why percentage gains needed to recover grow exponentially faster than losses.',
    indiaRule: '-25% needs +33.3%; -50% needs +100%; -75% demands +300% just to break even.',
    toolHref: '/tools/drawdown-risk',
    toolLabel: 'Drawdown Math Tool',
  },
  {
    term: 'Central Pivot Range (CPR)',
    category: 'F&O',
    plainMeaning: 'Three pre-market levels (TC, Pivot, BC) calculated from yesterday’s High, Low, Close.',
    indiaRule: 'Tight narrow CPR hints trend breakouts; wide CPR favors selling spreads or range plays.',
    toolHref: '/tools/pivots',
    toolLabel: 'CPR & Pivot Desk',
  },
  {
    term: 'MIS vs NRML vs CNC',
    category: 'Orders',
    plainMeaning: 'NSE product types controlling leverage and square-off behavior.',
    indiaRule: 'CNC = cash delivery; MIS = intraday auto-square-off ~3:15 PM; NRML = overnight F&O.',
    toolHref: '/trade',
    toolLabel: 'Try Virtual Terminal',
  },
  {
    term: 'SEBI Peak Margin Shortfall',
    category: 'Orders',
    plainMeaning: 'Penalty charged when intraday/overnight position margin exceeds upfront cash+collateral.',
    indiaRule: 'On multi-leg spreads, always execute the long BUY hedge leg BEFORE selling the short leg.',
    toolHref: '/margin',
    toolLabel: 'F&O Margin Check',
  },
  {
    term: 'Bull Call Spread',
    category: 'F&O',
    plainMeaning: 'Buying an ITM/ATM Call and selling an OTM Call on the same expiry to lower net cost.',
    indiaRule: 'Dramatically reduces Theta bleed and cuts breakeven points compared to naked calls.',
    toolHref: '/options-pl-calculator',
    toolLabel: 'Payoff Matrix Tool',
  },
  {
    term: 'Expectancy (₹ per Trade)',
    category: 'Risk',
    plainMeaning: '(Win% × Avg Win) − (Loss% × Avg Loss) after brokerage and statutory taxes.',
    indiaRule: '40% win rate with 1:2.5 R:R earns big; 80% win rate with tiny targets & giant losers loses.',
    toolHref: '/tools/expectancy',
    toolLabel: 'Expectancy Calculator',
  },
  {
    term: 'STT & Statutory Charges',
    category: 'Tax',
    plainMeaning: 'Securities Transaction Tax, Exchange Fees, Stamp Duty, SEBI charges & 18% GST.',
    indiaRule: 'High-turnover tiny scalps suffer heavy statutory drag regardless of zero-brokerage ads.',
    toolHref: '/tools/brokerage',
    toolLabel: 'Brokerage Calculator',
  },
  {
    term: 'F&O Tax Turnover',
    category: 'Tax',
    plainMeaning: 'Sum of absolute settled profits + absolute settled losses used for tax audit limits.',
    indiaRule: 'Never confuse ₹10 Cr notional contract value with actual Income Tax F&O turnover.',
    toolHref: '/tools/tax-turnover',
    toolLabel: 'Tax Turnover Tool',
  },
  {
    term: 'MCX GOLDM / CRUDEOILM Tick',
    category: 'MCX',
    plainMeaning: 'Minimum price increment and contract lot multiplier on India’s evening commodity exchange.',
    indiaRule: 'Check exact ₹ per point before trading evening US inventory / COMEX volatility spikes.',
    toolHref: '/tools/mcx-tick',
    toolLabel: 'MCX Tick Tool',
  },
  {
    term: 'MTF Carry Hurdle',
    category: 'Risk',
    plainMeaning: 'Daily ~15%–18% p.a. funding interest brokers charge on leveraged delivery swings.',
    indiaRule: 'Holding MTF for 60–90 days demands ~2.6%–4% stock rally just to pay carry + DP costs.',
    toolHref: '/tools/mtf',
    toolLabel: 'MTF Interest Tool',
  },
  {
    term: 'XIRR vs CAGR',
    category: 'Tax',
    plainMeaning: 'Annualized compound growth rate for single lumpsums (CAGR) vs staggered SIP cashflows (XIRR).',
    indiaRule: 'Always annualize returns so an 8-year +100% return (9.05% CAGR) isn’t misread as fast alpha.',
    toolHref: '/tools/cagr-xirr',
    toolLabel: 'CAGR & XIRR Tool',
  },
];

export const READINESS_CHECKS: ReadinessItem[] = [
  {
    id: 'sim-30',
    title: 'Complete 30+ disciplined virtual trades at realistic lot sizes',
    detail: 'Verify consistent execution without breaking stops or oversizing on expiry.',
    href: '/trade',
    ctaLabel: 'Open Simulator',
  },
  {
    id: 'risk-cap',
    title: 'Fix your strict 1%–2% max risk per trade + daily stop-loss',
    detail: 'Know exact safe NIFTY/BANKNIFTY lots before opening any broker terminal.',
    href: '/tools/position-size',
    ctaLabel: 'Size Lots Now',
  },
  {
    id: 'fees-verified',
    title: 'Verify true breakeven points after Brokerage + STT + GST',
    detail: 'Ensure your average profit target beats transaction costs by at least 2.5x.',
    href: '/tools/brokerage',
    ctaLabel: 'Audit Costs',
  },
  {
    id: 'vix-check',
    title: 'Run daily India VIX 1-SD range & Max Pain OI check pre-market',
    detail: 'Never buy strikes priced outside realistic session probability.',
    href: '/tools/vix-range',
    ctaLabel: 'Check VIX Range',
  },
  {
    id: 'journal-audit',
    title: 'Log entry rationale, emotions & hourly P&L across 3+ weeks',
    detail: 'Spot whether 9:30–11:30 AM momentum carries you while midday chop leaks gains.',
    href: '/analytics',
    ctaLabel: 'View Analytics',
  },
  {
    id: 'emergency-buffer',
    title: 'Separate emergency savings & Step-Up SIPs from trading capital',
    detail: 'Never trade rent, EMIs, or borrowed MTF margin you cannot afford to draw down.',
    href: '/tools/sip',
    ctaLabel: 'Plan Wealth Buffer',
  },
];

export const HINDI_GUIDES = [
  {
    slug: 'nifty-options-trading-hindi',
    title: 'NIFTY Options Trading कैसे करें: Complete Beginner Guide',
    readTime: '12 min',
    tag: 'Hindi · Options',
  },
  {
    slug: 'option-chain-kaise-padhein',
    title: 'Option Chain कैसे पढ़ें: OI, PCR और Max Pain का Secret',
    readTime: '11 min',
    tag: 'Hindi · Option Chain',
  },
  {
    slug: 'fo-mein-loss-kyun-hota-hai',
    title: 'F&O में Loss क्यों होता है? 95% Traders की 7 सबसे बड़ी गलतियाँ',
    readTime: '10 min',
    tag: 'Hindi · Psychology',
  },
  {
    slug: 'paper-trading-kya-hai',
    title: 'Paper Trading क्या है? Real Money लगाने से पहले यह जरूर पढ़ो',
    readTime: '8 min',
    tag: 'Hindi · Simulator',
  },
];
