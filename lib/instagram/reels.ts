export interface ScheduledReel {
  day: number;
  slug: string;
  scheduleDate: string; // YYYY-MM-DD (IST)
  storageKey: string;
  title: string;
  youtubeTitle?: string;
  tags?: string[];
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
    youtubeTitle: 'India VIX Option Buying Rule | Expected NIFTY Daily Move Formula #Shorts',
    tags: ['IndiaVIX', 'NiftyOptions', 'OptionBuyingIndia', 'VixCalculator', 'ThetaDecay', 'PaperPe'],
    headline: 'Stop buying weekly options before checking this one number.',
    caption: `With India VIX near 14.44 and NIFTY around 25,758, the market's 1-SD expected daily move is roughly ±234 points.

If Arjun buys a 600-point far OTM option hoping for a miracle, odds are stacked against him from minute one.

Run this 10-second check before every CE/PE entry:
1. Open https://vix.paperpe.in (free, instant)
2. See today's 1-SD expected upper & lower NIFTY range
3. Only pick strikes realistic within the band — and test on https://paperpe.in first

Save this 10-second check & send to a friend who buys deep OTM calls!

—
#IndiaVIX #NiftyOptions #OptionsBuying #ThetaDecay #PaperPe`,
  },
  {
    day: 9,
    slug: 'day-9-expiry-max-pain',
    scheduleDate: '2026-12-19',
    storageKey: 'day-9.mp4',
    title: 'Why NIFTY Reverses Right Before Your Expiry Strike (Max Pain)',
    youtubeTitle: 'Max Pain Option Trading Explained | Why NIFTY Reverses Near Expiry #Shorts',
    tags: ['MaxPain', 'ExpiryDay', 'NiftyOptions', 'OpenInterest', 'OptionChainIndia', 'PaperPe'],
    headline: 'Why does NIFTY reverse right before your expiry strike?',
    caption: `Every Thursday, retail option buyers ask: "Why did NIFTY stall 30 points below my strike?"

Priya bought 26,000 CE at 2:15 PM expecting a breakout — only to watch NIFTY get pulled straight back toward the 25,850 Max Pain zone, burning -₹6,500 by close.

Check where option sellers inflict maximum buyer decay BEFORE clicking buy:
1. Open https://maxpain.paperpe.in (free, live NSE Open Interest wall)
2. Spot the Max Pain magnet & Call/Put OI resistance zones
3. Practice expiry pinning risk-free with ₹10L virtual capital at https://paperpe.in

💬 Comment "EXPIRED" if Thursday pinning ever trapped your strike!

—
#MaxPain #ExpiryDay #NiftyOptions #OptionChain #PaperPe`,
  },
  {
    day: 10,
    slug: 'day-10-pcr-bull-trap',
    scheduleDate: '2026-12-20',
    storageKey: 'day-10.mp4',
    title: 'How 1.55 PCR Traps Breakout Buyers at the Top',
    youtubeTitle: 'Put Call Ratio (PCR) Fake Breakout Trap | NIFTY Intraday Strategy #Shorts',
    tags: ['PCRRatio', 'PutCallRatio', 'BreakoutTrap', 'Nifty50', 'IntradayTradingIndia', 'PaperPe'],
    headline: 'Big green breakout candle… why did it crash right after you bought?',
    caption: `Rohit saw a huge 15-minute green candle and went all-in Calls — right before NIFTY dumped -140 points and wiped -₹5,800.

Why? Because when NIFTY Put-Call Ratio hits 1.55+, optimism is dangerously stretched and profit-booking triggers fast traps.

Check market positioning in 5 seconds before chasing green candles:
1. Open https://pcr.paperpe.in (live intraday NIFTY & BankNifty PCR gauge)
2. Avoid blind breakout buys when PCR flashes extreme overbought
3. Rehearse reversal entries safely with ₹10L virtual capital at https://paperpe.in

💬 Comment "PCR" if a fake green breakout ever trapped you!

—
#PCRRatio #BreakoutTrap #Nifty50 #OptionsTradingIndia #PaperPe`,
  },
  {
    day: 11,
    slug: 'day-11-averaging-loser',
    scheduleDate: '2026-12-21',
    storageKey: 'day-11.mp4',
    title: 'The "Average Down" Trap That Triples Your Option Loss',
    youtubeTitle: 'Never Average Down Losing Options | Stock Average & Loss Math #Shorts',
    tags: ['AveragingDown', 'StockAverageCalculator', 'StopLoss', 'RiskManagement', 'NiftyOptions', 'PaperPe'],
    headline: 'Adding more lots to a losing option trade? Watch what happens next.',
    caption: `Vikram bought 2 NIFTY lots at ₹120. When it dropped 50% to ₹60, he bought 4 MORE lots so his average cost looked "cheaper" at ₹80.

When the contract fell to ₹20, instead of a -₹6,000 controlled stop-loss, his oversized position bled -₹23,400 — nearly 4X the planned loss.

Never average losers blindly without checking recovery math:
1. Test exact breakeven cost before adding lots at https://averaging.paperpe.in
2. Respect hard stop-losses inside https://paperpe.in/trade with ₹10L virtual capital

💬 Comment "SL" if you ever turned a small stop-loss into a monster loss by averaging down!

—
#AveragingDown #RiskManagement #NiftyOptions #StopLoss #PaperPe`,
  },
  {
    day: 12,
    slug: 'day-12-options-greeks-iv-crush',
    scheduleDate: '2026-12-22',
    storageKey: 'day-12.mp4',
    title: 'Stock Up +2% After Results, Option Down -45% (IV Crush)',
    youtubeTitle: 'Why Option Premium Drops Even When Stock Goes Up | IV Crush Explained #Shorts',
    tags: ['IVCrush', 'OptionGreeks', 'ImpliedVolatility', 'Vega', 'EarningsTradingIndia', 'PaperPe'],
    headline: 'Stock gapped UP +2% after earnings… so why did your Call CRASH -45%?',
    caption: `Meera predicted Infosys Q3 results accurately and bought an OTM Call before close. Next morning the stock opened +2% green — yet her option lost -45% (-₹9,000)!

That's Vega / IV Crush: before results, Implied Volatility inflates to 38%, making options expensive. Once results drop, IV collapses back to 18% overnight, erasing your premium even on a right call.

Check exact Delta & Vega IV sensitivity before any earnings trade:
1. Open https://greeks.paperpe.in (live Black-Scholes Greeks calculator)
2. Test what a 15-point IV drop does to your strike BEFORE risking cash
3. Practice result-day spreads safely at https://paperpe.in

💬 Comment "IV" if earnings-day IV crush ever shocked you!

—
#IVCrush #OptionGreeks #Vega #EarningsTrade #PaperPe`,
  },
  {
    day: 13,
    slug: 'day-13-mcx-goldm-crude',
    scheduleDate: '2026-12-23',
    storageKey: 'day-13.mp4',
    title: 'Working 9-to-5? Practice MCX GoldM & CrudeOilM After Work Free',
    youtubeTitle: 'MCX Commodity Trading After 5 PM | GoldM & CrudeOilM Tick Size India #Shorts',
    tags: ['MCXTrading', 'GoldM', 'CrudeOilM', 'PartTimeTradingIndia', 'CommodityTrading', 'PaperPe'],
    headline: 'Busy with office work 9 to 3:30 PM? Do not trade MCX blind at night.',
    caption: `Kabir works a full-time 9-to-5 job and always misses NSE market hours. When he tried trading MCX GoldM & CrudeOilM at 7:30 PM using real money, one sudden US news candle whipped his account -₹8,000.

Now he checks every commodity tick value and builds skill after work without risking a single rupee:
1. Check exact GoldM, SilverM & CrudeOilM tick value free at https://mcx.paperpe.in
2. Practice evening MCX sessions up to 11:30 PM with ₹10,00,000 virtual capital at https://paperpe.in/trade

💬 Comment "MCX" if you prefer evening Gold or Crude Oil trading!

—
#MCXIndia #GoldM #CrudeOilM #PartTimeTrading #PaperPe`,
  },
  {
    day: 14,
    slug: 'day-14-payoff-iron-condor',
    scheduleDate: '2026-12-24',
    storageKey: 'day-14.mp4',
    title: 'Stop Buying Naked Calls: Cap Max Loss With Spreads First',
    youtubeTitle: 'Bull Call Spread vs Naked Call Buying | Option Payoff Calculator India #Shorts',
    tags: ['BullCallSpread', 'OptionPayoff', 'OptionsHedging', 'NiftyOptions', 'DefinedRisk', 'PaperPe'],
    headline: 'Why do pro traders cap max loss BEFORE clicking Buy?',
    caption: `Ananya kept buying naked weekly OTM Calls hoping for 3X jackpots — and took 4 straight theta losses totaling -₹14,000.

When she hedged with a simple Bull Call Spread (buying ATM CE + selling OTM CE), capital requirement dropped, theta decay slowed, and worst-case loss stayed capped at ₹2,800!

Always visualize Breakeven, Max Profit & Max Loss BEFORE entering any F&O leg:
1. Build multi-leg spreads free at https://payoff.paperpe.in
2. Practice hedged strategies with ₹10L virtual capital at https://paperpe.in

💬 Comment "SPREAD" if you switched from naked buying to hedged spreads!

—
#OptionsPayoff #BullCallSpread #NiftyOptions #DefinedRisk #PaperPe`,
  },
  {
    day: 15,
    slug: 'day-15-pivot-cpr-fakeout',
    scheduleDate: '2026-12-25',
    storageKey: 'day-15.mp4',
    title: 'Wide vs Narrow CPR: Stop Guessing Support & Resistance Lines',
    youtubeTitle: 'Narrow CPR vs Wide CPR Trading Strategy | Nifty Pivot Levels India #Shorts',
    tags: ['CPRTrading', 'CentralPivotRange', 'PivotPoints', 'IntradayTradingIndia', 'Nifty50', 'OptionsTradingIndia'],
    headline: 'Why do your support lines keep failing in morning chop?',
    caption: `Dev drew random support lines every morning and got stopped out 3 times before 11 AM.

Then he learned one institutional level check: Central Pivot Range (CPR).
• Wide CPR = High probability sideways chop (stay cautious!)
• Narrow CPR = Tight coiled spring (high trending move probability!)

Map exact CPR, R1/R2 & S1/S2 levels in 5 seconds before 9:15 AM:
1. Open https://pivots.paperpe.in (Classic, Fibonacci & Camarilla Pivots)
2. Spot Narrow vs Wide CPR days before placing order #1
3. Practice intraday level entries free at https://paperpe.in

💬 Comment "CPR" if you mark Pivots every morning before market open!

—
#CPR #PivotPoints #IntradayTradingIndia #Nifty50 #OptionsTradingIndia #ShareMarketIndia`,
  },
  {
    day: 16,
    slug: 'day-16-winrate-expectancy',
    scheduleDate: '2026-12-26',
    storageKey: 'day-16.mp4',
    title: '70% Win-Rate Traders STILL Lose Money (Expectancy Math)',
    youtubeTitle: 'Why 70% Win Rate Still Loses Money | Trading Expectancy Formula #Shorts',
    tags: ['TradingExpectancy', 'RiskRewardRatio', 'WinRate', 'TradingPsychology', 'StockMarketIndia', 'OptionsTradingIndia'],
    headline: '7 wins out of 10 trades… yet your ledger is STILL red?',
    caption: `Sneha won ₹1,000 seven times in a row (+₹7,000), feeling unstoppable. Then she held one stubborn loser hoping it would bounce — closing at -₹12,000.

70% accuracy, yet net ledger = -₹5,000 RED! Because win rate means nothing without positive Expectancy (Average Win vs Average Loss).

Audit your strategy's real mathematical edge in 10 seconds:
1. Open https://expectancy.paperpe.in (Expectancy & Kelly Criterion calculator)
2. Plug in average win, average loss & win rate before going live
3. Practice 1:2 Risk-Reward discipline free at https://paperpe.in

💬 Comment "RR" if one big loss ever erased an entire winning week!

—
#TradingExpectancy #RiskReward #TradingPsychology #OptionsTradingIndia #Nifty50 #StockMarketIndia`,
  },
  {
    day: 17,
    slug: 'day-17-mtf-margin-interest',
    scheduleDate: '2026-12-27',
    storageKey: 'day-17.mp4',
    title: 'Holding 4X MTF Swing Stocks 90 Days? Check Interest Drain',
    youtubeTitle: 'MTF Margin Trading Interest Trap India | Zerodha Groww Dhan Charges #Shorts',
    tags: ['MTFTrading', 'MarginTradingFacility', 'SwingTradingIndia', 'StockMarketIndia', 'ShareMarketIndia', 'Nifty50'],
    headline: 'Bought a swing stock on 4X MTF? Your broker charges daily!',
    caption: `Aarav put ₹1,00,000 of his own money into a ₹4,00,000 swing trade using 4X Margin Trading Facility (MTF), borrowing ₹3,00,000 at ~18% annual interest.

Waiting 90 days for a +5% stock move gave +₹20,000 gross — but MTF interest + pledge & brokerage fees drained ~₹14,200 straight out!

Check how many days you can afford MTF leverage BEFORE buying:
1. Open https://mtf.paperpe.in (free MTF interest & breakeven days calculator)
2. Compare broker rates & real net ROI before borrowing margin
3. Test swing entries risk-free at https://paperpe.in

💬 Comment "MTF" if margin interest ever surprised you at exit!

—
#MTFTrading #MarginTrading #SwingTradingIndia #StockMarketIndia #ShareMarketIndia #Nifty50`,
  },
  {
    day: 18,
    slug: 'day-18-journal-100-paper-trades',
    scheduleDate: '2026-12-28',
    storageKey: 'day-18.mp4',
    title: 'The 30-Trade Paper Challenge That Saves ₹1,00,000+ Tuition',
    youtubeTitle: 'How to Learn Options Trading Without Losing Money | 30-Trade Paper Rule #Shorts',
    tags: ['PaperTradingIndia', 'LearnTrading', 'TradingJournal', 'BeginnersStockMarket', 'Nifty50', 'OptionsTradingIndia'],
    headline: 'Why pay ₹1,00,000 in Month-1 losses just to learn execution?',
    caption: `Over 80% of beginners deposit real savings into F&O on Day 1 — and lose ₹50,000 to ₹1,00,000 in "tuition fees" from panic exits, wrong lot sizes, and unlogged mistakes.

Take the 30-Trade Paper Challenge instead:
1. Open your free ₹10,00,000 practice desk at https://paperpe.in/trade
2. Execute 30 disciplined trades with strict Stop-Loss & Target
3. Audit every setup inside https://paperpe.in/journal BEFORE risking real capital

💬 Comment "30" if you're starting the 30-Trade Paper Challenge this week!

—
#PaperTrading #LearnTrading #Nifty50 #OptionsTradingIndia #StockMarketIndia #ShareMarketIndia`,
  },
  {
    day: 19,
    slug: 'day-19-fno-tax-turnover',
    scheduleDate: '2026-12-29',
    storageKey: 'day-19.mp4',
    title: '₹12,000 Net Profit… How Did F&O Tax Turnover Hit ₹1.4 Crore?',
    youtubeTitle: 'F&O Trading Turnover Calculation Explained | How Tax Audit Works India #Shorts',
    tags: ['FnOTaxIndia', 'TradingTurnover', 'ITR3', 'OptionsTaxIndia', 'NiftyOptions', 'OptionsTradingIndia'],
    headline: '₹12,000 net profit… why did F&O tax turnover hit ₹1.4 Crore?',
    caption: `Rohan took 400 quick NIFTY & BankNifty scalps all year — finishing at just +₹12,000 net profit.

Come tax season, his CA dropped a surprise: in F&O, Tax Turnover = Sum of |Profit| + |Loss| on EVERY closed trade (not net profit)! Hundreds of +₹15,000 wins and -₹14,000 losses stacked over ₹1.4 Crore in turnover.

Always know your exact F&O Turnover & STT footprint BEFORE filing:
1. Check exact F&O Tax Turnover free at https://tax.paperpe.in
2. Track every simulated trade cleanly in https://paperpe.in/journal first

💬 Comment "TAX" if absolute turnover math surprised you!

—
#FnOTax #TradingTurnover #NiftyOptions #IndianStockMarket #OptionsTradingIndia #ShareMarketIndia`,
  },
  {
    day: 20,
    slug: 'day-20-margin-pledge-shortfall',
    scheduleDate: '2026-12-30',
    storageKey: 'day-20.mp4',
    title: 'Option Sell Auto-Squared Off Mid-Spike? (SPAN Margin Shortfall)',
    youtubeTitle: 'Peak Margin Shortfall Penalty & Auto Square-Off in Option Selling #Shorts',
    tags: ['OptionSellingIndia', 'SPANMargin', 'MarginCall', 'BankNiftyOptions', 'PeakMargin', 'OptionsTradingIndia'],
    headline: 'Using 100% margin selling options? One VIX spike locks you out.',
    caption: `Neha deployed ₹2,10,000 selling BankNifty Strangles with zero spare cash buffer. At 1:45 PM, India VIX spiked +12% — raising live SPAN + Exposure requirement by ₹42,000 instantly!

Her broker's RMS auto-squared off her short legs right at the spike peak PLUS charged peak margin shortfall penalty — locking in -₹16,500 loss before price reversed back into profit.

Always keep a 20%–30% volatility cash buffer and check SPAN + Exposure margin BEFORE selling:
1. Open https://margin.paperpe.in (free F&O SPAN + hedge margin benefit check)
2. Practice hedged Iron Condors safely at https://paperpe.in

💬 Comment "BUFFER" if RMS ever squared off your trade mid-spike!

—
#OptionSelling #MarginCall #SPANMargin #BankNifty #OptionsTradingIndia #StockMarketIndia`,
  },
  {
    day: 21,
    slug: 'day-21-delta-otm-trap',
    scheduleDate: '2026-12-31',
    storageKey: 'day-21.mp4',
    title: 'Why ₹15 "Cheap" OTM Calls Barely Move on a +100 Pt NIFTY Rally',
    youtubeTitle: 'Why Cheap Far OTM Options Never Give Profit | Option Delta Explained #Shorts',
    tags: ['OptionDelta', 'OTMOptions', 'OptionGreeks', 'NiftyOptions', 'OptionBuying', 'OptionsTradingIndia'],
    headline: 'NIFTY jumped +100 points… so why did your ₹15 Call only gain ₹3?',
    caption: `Karan bought a 500-point far-OTM NIFTY Call at ₹15 because it looked cheap and "low risk".

NIFTY rallied +100 points in his direction! While ATM Calls jumped +₹52, Karan's 0.08 Delta lottery strike crawled from ₹15 to ₹18 — and died completely to Theta decay within 2 hours.

Cheap premium ≠ good risk-reward. Check strike Delta & Probability ITM BEFORE choosing cheap strikes:
1. Check real strike Delta free at https://greeks.paperpe.in
2. Practice realistic ATM / slightly ITM entries at https://paperpe.in/trade

💬 Comment "DELTA" if you used to pick options by cheapest price first!

—
#OptionDelta #OTMOptions #Nifty50 #OptionsTradingIndia #BankNifty #ShareMarketIndia`,
  },
  {
    day: 22,
    slug: 'day-22-kelly-ruin-risk',
    scheduleDate: '2027-01-01',
    storageKey: 'day-22.mp4',
    title: 'Why 2% Risk Per Trade Beats Half-Account Bets Every Time',
    youtubeTitle: '2% Risk Management Rule | Why 3 Losses Wipe Unsized Traders #Shorts',
    tags: ['PositionSizing', 'RiskManagement', 'CapitalProtection', 'NiftyOptions', 'StockMarketIndia', 'OptionsTradingIndia'],
    headline: 'Even top strategies take 3 losses in a row — will your account survive?',
    caption: `Tanvi took ₹1,00,000 capital and risked 35% per trade after two wins. A totally normal 3-loss streak crushed her capital down to ₹27,462 (-72.5% gone)!

With the same 3 losses using a 2% risk cap, ₹94,119 stays intact — plenty to catch the next winning trend cleanly.

Lock exact quantity and rupee stop-loss BEFORE pressing Buy:
1. Open https://position-size.paperpe.in (free capital & stop-loss sizing tool)
2. Practice 2% risk discipline across 30 trades on https://paperpe.in

💬 Comment "2%" if capital survival is your #1 rule!

—
#RiskManagement #PositionSizing #CapitalProtection #StockMarketIndia #OptionsTradingIndia #Nifty50`,
  },
  {
    day: 23,
    slug: 'day-23-sip-vs-options-blowup',
    scheduleDate: '2027-01-02',
    storageKey: 'day-23.mp4',
    title: 'Burning ₹5K/Mo on Live Expiry vs 14% SIP + Free Practice',
    youtubeTitle: '₹5000 Monthly SIP Return in 10 Years vs Unpracticed F&O Losses #Shorts',
    tags: ['SIPCompounding', 'MutualFundsIndia', 'WealthBuildingIndia', 'PaperTradingIndia', 'Nifty50', 'ShareMarketIndia'],
    headline: 'Burning ₹5,000/month "testing" live expiry trades? See the 10-yr cost!',
    caption: `Two friends start with ₹5,000/month spare cash:
• Friend A keeps "testing" live options without practice — burning -₹6,00,000 in 10 years.
• Friend B puts ₹5,000/month into a 14% SIP (= ₹13.10 Lakhs in 10 yrs!) while learning F&O execution FREE on PaperPe!

Keep real money compounding while sharpening trading skill with ₹0 real loss:
1. Model SIP compounding free at https://sip.paperpe.in
2. Practice F&O & MCX free with ₹10,00,000 virtual cash at https://paperpe.in

💬 Comment "WEALTH" if you pair long-term SIPs with risk-free F&O practice!

—
#SIPCompounding #WealthBuildingIndia #PaperTrading #Nifty50 #MutualFundsIndia #ShareMarketIndia`,
  },
  {
    day: 24,
    slug: 'day-24-cagr-vs-xirr',
    scheduleDate: '2027-01-03',
    storageKey: 'day-24.mp4',
    title: 'Why +24% Total Return Might Be Only 7.4% True CAGR',
    youtubeTitle: 'CAGR vs Absolute Return vs XIRR Explained | Mutual Fund Math #Shorts',
    tags: ['CAGR', 'XIRR', 'MutualFundsIndia', 'InvestingIndia', 'PersonalFinanceIndia', 'ShareMarketIndia'],
    headline: 'Broker app showing +24% green? Check the hidden time trap!',
    caption: `Siddharth celebrated "+24% total return" inside his demat holdings — until he realized he had held that capital locked for 3 full years!

Spread over 36 months, +24% absolute gain equals just 7.43% annual CAGR — barely beating a standard Bank FD while Nifty delivered double!

Always judge returns by annualized CAGR or XIRR, never raw absolute percentage:
1. Check true CAGR & XIRR in 3 seconds at https://cagr.paperpe.in
2. Test active portfolio setups at https://paperpe.in

💬 Comment "CAGR" if you always check annualized returns instead of absolute %!

—
#CAGR #XIRR #InvestingIndia #MutualFundsIndia #ShareMarketIndia #PersonalFinanceIndia`,
  },
  {
    day: 25,
    slug: 'day-25-revenge-trading-tilt',
    scheduleDate: '2027-01-04',
    storageKey: 'day-25.mp4',
    title: 'Lost ₹2K at 9:45 AM → -₹19K by Close (Revenge Tilt Rule)',
    youtubeTitle: 'How to Stop Revenge Trading | The 2-Loss Daily Kill Switch Rule #Shorts',
    tags: ['RevengeTrading', 'TradingPsychology', 'TradingJournal', 'StopOvertrading', 'Nifty50', 'OptionsTradingIndia'],
    headline: 'Small -₹2,000 morning loss turning into -₹19,000 by 3:15 PM?',
    caption: `Manav took a completely normal -₹2,000 stop-loss at 9:45 AM. Instead of pausing, ego took over: he doubled lots 4 times chasing "recovery before lunch" — burning -₹19,000 by close.

Rule used by top funded desks: The 2-Loss Kill Switch. Two consecutive losing trades = close terminal and log the session inside your journal.

Build emotional control BEFORE trading real money:
1. Log every trade & mood inside https://paperpe.in/journal
2. Practice 2-SL daily discipline on https://paperpe.in/trade

💬 Comment "PAUSE" if revenge trading ever wiped out a good week!

—
#RevengeTrading #TradingPsychology #TradingJournal #Nifty50 #OptionsTradingIndia #StockMarketIndia`,
  },
  {
    day: 26,
    slug: 'day-26-expiry-gamma-blast',
    scheduleDate: '2027-01-05',
    storageKey: 'day-26.mp4',
    title: 'Why 2:30 PM Expiry Moves 5X Faster Than Morning (Gamma Blast)',
    youtubeTitle: 'Expiry Day Gamma Blast Explained | Why Option Selling Spikes After 2 PM #Shorts',
    tags: ['GammaBlast', 'ExpiryDay', 'OptionSellingIndia', 'NiftyOptions', 'OptionGreeks', 'OptionsTradingIndia'],
    headline: 'Selling options after 2 PM on Thursday expiry? Beware Gamma!',
    caption: `Isha sold an unhedged ATM straddle at 2:15 PM expiry thinking the market had stalled for the day. One sudden 80-point NIFTY spike exploded her option loss -₹15,400 in just 6 minutes!

Why? Because in the final hour before expiry, Gamma spikes 4X–5X, turning tiny spot moves into violent Delta accelerations on near-zero options.

Check live Gamma acceleration BEFORE expiry selling & always cap tails:
1. Inspect live Option Gamma & Delta shifts free at https://greeks.paperpe.in
2. Practice hedged expiry afternoons safely at https://paperpe.in/trade

💬 Comment "GAMMA" if a 2:30 PM expiry candle ever shocked your MTM!

—
#GammaBlast #ExpiryDay #OptionSelling #NiftyOptions #OptionsTradingIndia #BankNifty`,
  },
  {
    day: 27,
    slug: 'day-27-swp-monthly-income',
    scheduleDate: '2027-01-06',
    storageKey: 'day-27.mp4',
    title: 'Stop Forcing Monthly Salary Out of Weekly Options (SWP + Skill)',
    youtubeTitle: 'Monthly Income from Trading vs SWP Mutual Fund Strategy India #Shorts',
    tags: ['SWP', 'MonthlyIncomeIndia', 'TradingPsychology', 'OptionsTradingIndia', 'PersonalFinanceIndia', 'ShareMarketIndia'],
    headline: 'Trying to force ₹35K/month salary out of weekly options?',
    caption: `Rakesh quit his safety cushion trying to extract fixed ₹35,000 monthly bills from weekly options. Whenever the week started choppy, rent pressure forced bad overtraded entries — turning target-chasing into losses.

Markets pay in uneven clusters, never on monthly payroll dates. Build predictable cashflow via SWP (Systematic Withdrawal Planning) on your core corpus while trading F&O ONLY when A+ setups appear:
1. Plan sustainable monthly income free at https://swp.paperpe.in
2. Practice A+ selective trading stress-free at https://paperpe.in

💬 Comment "CALM" if removing bill pressure improved your trading!

—
#SWP #FinancialFreedomIndia #TradingPsychology #OptionsTradingIndia #ShareMarketIndia #Nifty50`,
  },
  {
    day: 28,
    slug: 'day-28-fd-inflation-reality',
    scheduleDate: '2027-01-07',
    storageKey: 'day-28.mp4',
    title: 'Why 7% Bank FD Barely Beats Inflation After Tax',
    youtubeTitle: '7% FD Real Return After 30% Tax & Inflation India | FD Calculator #Shorts',
    tags: ['FixedDeposit', 'InflationIndia', 'PersonalFinanceIndia', 'FDCalculator', 'LearnTrading', 'ShareMarketIndia'],
    headline: 'Think a 7% Bank FD grows your money? Check post-tax reality!',
    caption: `Vivek parked ₹5,00,000 in a 7% Fixed Deposit feeling safe. After 30% income tax slab, his real return fell to just 4.9% — while 5.5% inflation quietly eroded purchasing power every year!

Don't stay trapped in negative real growth, AND don't blindly gamble savings in F&O either:
1. Check real post-tax FD, RD & PPF growth free at https://fd.paperpe.in
2. Learn market execution safely with ₹10,00,000 virtual capital at https://paperpe.in

💬 Comment "LEARN" if you're upgrading financial skills this year!

—
#FixedDeposit #InflationIndia #PersonalFinanceIndia #LearnTrading #ShareMarketIndia #Nifty50`,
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
      reason: `Scheduled to start ${REEL_SCHEDULE_START_DATE} at 1:00 PM IST (today IST is ${istDate})`,
    };
  }

  const postedSet = new Set(postedSlugs);
  const nextUnposted = SCHEDULED_REELS.find((r) => !postedSet.has(r.slug));
  if (nextUnposted) return { reel: nextUnposted };

  return {
    reel: null,
    reason: `All ${SCHEDULED_REELS.length} scheduled reels (Days 1–${SCHEDULED_REELS.length}) have already been posted.`,
  };
}
