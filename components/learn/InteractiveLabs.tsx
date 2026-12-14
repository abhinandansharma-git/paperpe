'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Activity, ShieldAlert, TrendingUp, ArrowUpRight } from 'lucide-react';

type LabId = 'theta-vix' | 'sizing-drawdown' | 'payoff-curve';
type StrategyKind = 'long-call' | 'bull-spread' | 'iron-condor';

const DRAWDOWN_LEVELS = [
  { drop: 10, recovery: 11.1, barPct: 14, note: 'Routine week' },
  { drop: 25, recovery: 33.3, barPct: 30, note: 'Cut size by half' },
  { drop: 50, recovery: 100.0, barPct: 62, note: 'Must double account' },
  { drop: 75, recovery: 300.0, barPct: 100, note: 'Near account ruin' },
];

export default function InteractiveLabs() {
  const [activeLab, setActiveLab] = useState<LabId>('theta-vix');

  // Lab 1: Theta & India VIX
  const [spot, setSpot] = useState(25800);
  const [vix, setVix] = useState(14.5);
  const [dte, setDte] = useState(4);

  // Lab 2: Position Sizing & Drawdown
  const [capital, setCapital] = useState(100000);
  const [riskPct, setRiskPct] = useState(1.5);
  const [slPoints, setSlPoints] = useState(20);
  const [lotSize, setLotSize] = useState(65);

  // Lab 3: Payoff Curve Playground
  const [strategy, setStrategy] = useState<StrategyKind>('bull-spread');
  const [expirySpot, setExpirySpot] = useState(25650);

  const vixMetrics = useMemo(() => {
    const iv = Math.max(5, vix) / 100;
    const dailyPts = Math.round(spot * (iv / Math.sqrt(252)));
    const expiryPts = Math.round(spot * iv * Math.sqrt(Math.max(0.25, dte) / 365));
    // Square-root time value model: value decays faster as sqrt(dte/7) shrinks
    const timeValuePct = Math.round(Math.sqrt(Math.max(0, dte) / 7) * 100);
    const thetaBurnPct = 100 - timeValuePct;
    const spreadRetainedPct = Math.round(52 + (timeValuePct * 0.44));

    const days = [7, 5, 4, 2, 1, 0];
    const nakedSeries = days.map((d) => {
      const ratio = Math.sqrt(d / 7);
      return Number((176 - ratio * 136).toFixed(1));
    });
    const spreadSeries = days.map((d) => {
      const ratio = 0.42 + Math.sqrt(d / 7) * 0.52;
      return Number((176 - ratio * 124).toFixed(1));
    });

    const activeIdx = days.reduce(
      (best, cur, idx) => (Math.abs(cur - dte) < Math.abs(days[best] - dte) ? idx : best),
      0
    );

    return {
      dailyPts,
      expiryPts,
      timeValuePct,
      thetaBurnPct,
      spreadRetainedPct,
      nakedSeries,
      spreadSeries,
      activeIdx,
      days,
    };
  }, [spot, vix, dte]);

  const sizingMetrics = useMemo(() => {
    const maxRiskInr = Math.round((capital * riskPct) / 100);
    const riskPerLot = Math.max(1, slPoints * lotSize);
    const safeLots = Math.floor(maxRiskInr / riskPerLot);
    const safeQty = safeLots * lotSize;
    const actualRisk = safeLots * riskPerLot;
    return { maxRiskInr, riskPerLot, safeLots, safeQty, actualRisk };
  }, [capital, riskPct, slPoints, lotSize]);

  const payoffMetrics = useMemo(() => {
    const qty = 65; // NIFTY reference lot
    const spots = [24800, 25000, 25200, 25400, 25500, 25600, 25800, 26000, 26200];

    const calcPnl = (s: number): number => {
      if (strategy === 'long-call') {
        // Buy 25,500 CE @ ₹210
        return (Math.max(0, s - 25500) - 210) * qty;
      }
      if (strategy === 'bull-spread') {
        // Buy 25,500 CE @ ₹210, Sell 25,800 CE @ ₹90 -> net debit ₹120
        const longLeg = Math.max(0, s - 25500);
        const shortLeg = Math.max(0, s - 25800);
        return (longLeg - shortLeg - 120) * qty;
      }
      // Iron Condor: Sell 25,200 PE + Buy 25,000 PE + Sell 25,800 CE + Buy 26,000 CE -> net credit ₹85
      const putSpread = Math.max(0, 25200 - s) - Math.max(0, 25000 - s);
      const callSpread = Math.max(0, s - 25800) - Math.max(0, s - 26000);
      return (85 - putSpread - callSpread) * qty;
    };

    const points = spots.map((s) => ({ spot: s, pnl: calcPnl(s) }));
    const minPnl = Math.min(-15000, ...points.map((pt) => pt.pnl));
    const maxPnl = Math.max(15000, ...points.map((pt) => pt.pnl));
    const span = Math.max(1, maxPnl - minPnl);

    const toX = (s: number) => 56 + ((s - 24800) / (26200 - 24800)) * 528;
    const toY = (pnl: number) => 180 - ((pnl - minPnl) / span) * 144;
    const zeroY = toY(0);

    const svgPoints = points.map((pt) => ({
      x: Number(toX(pt.spot).toFixed(1)),
      y: Number(toY(pt.pnl).toFixed(1)),
      pnl: pt.pnl,
      spot: pt.spot,
    }));

    const currentPnl = calcPnl(expirySpot);
    const cursorX = Number(toX(expirySpot).toFixed(1));
    const cursorY = Number(toY(currentPnl).toFixed(1));

    const summary =
      strategy === 'long-call'
        ? {
            maxProfit: 'Unlimited upside',
            maxLoss: `-₹${(210 * qty).toLocaleString('en-IN')} / lot`,
            breakeven: '25,710 (+210 pts needed)',
            rule: 'Expensive net debit (-₹13,650 risk) requires a big directional breakout before Theta eats the ₹210 premium.',
          }
        : strategy === 'bull-spread'
          ? {
              maxProfit: `+₹${(180 * qty).toLocaleString('en-IN')} / lot`,
              maxLoss: `-₹${(120 * qty).toLocaleString('en-IN')} / lot`,
              breakeven: '25,620 (90 pts lower than naked)',
              rule: 'Selling 25,800 CE funds 43% of the call cost, lowers breakeven by 90 pts, and slows daily Theta decay.',
            }
          : {
              maxProfit: `+₹${(85 * qty).toLocaleString('en-IN')} / lot`,
              maxLoss: `-₹${(115 * qty).toLocaleString('en-IN')} / lot`,
              breakeven: '25,115 – 25,885',
              rule: 'Profits across a wide 770-point NIFTY sideways range while long wings cap catastrophic black-swan gaps.',
            };

    return { svgPoints, zeroY, currentPnl, cursorX, cursorY, summary };
  }, [strategy, expirySpot]);

  return (
    <section id="interactive-labs" className="scroll-mt-24">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="rh-kicker">Learn By Doing · Live Sandboxes</span>
          <h2 className="rh-serif mt-2 text-3xl font-normal text-theme-ink md:text-4xl">
            Play with the math before risking real ₹.
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-theme-muted">
            Interactive Indian F&amp;O labs built directly around NIFTY lot sizes, India VIX bands, and real rupee risk—so concepts stick in 30 seconds.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { id: 'theta-vix' as LabId, label: 'Theta & VIX Decay', icon: Activity },
            { id: 'sizing-drawdown' as LabId, label: 'Lot Sizing & Drawdown', icon: ShieldAlert },
            { id: 'payoff-curve' as LabId, label: 'Strategy Payoff Curve', icon: TrendingUp },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveLab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-all ${
                activeLab === tab.id
                  ? 'bg-[#0d0f0d] text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black'
                  : 'border border-theme-border bg-theme-card text-theme-muted hover:text-theme-ink'
              }`}
            >
              <tab.icon className="h-3.5 w-3.5" />
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* LAB 1: THETA & VIX DECAY */}
      {activeLab === 'theta-vix' ? (
        <div className="rh-surface-panel grid gap-8 p-6 md:p-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <div>
              <div className="mb-1.5 flex justify-between text-xs font-medium">
                <span className="text-theme-muted">NIFTY 50 Spot Level</span>
                <span className="rh-mono font-semibold text-theme-ink">{spot.toLocaleString('en-IN')}</span>
              </div>
              <input
                type="range"
                min={22000}
                max={28000}
                step={50}
                value={spot}
                onChange={(e) => setSpot(Number(e.target.value))}
                className="w-full accent-[#009E04] dark:accent-[#CCFF00]"
              />
            </div>

            <div>
              <div className="mb-1.5 flex justify-between text-xs font-medium">
                <span className="text-theme-muted">India VIX (Annual Volatility)</span>
                <span className="rh-mono font-semibold text-theme-ink">{vix.toFixed(1)}%</span>
              </div>
              <input
                type="range"
                min={8}
                max={32}
                step={0.5}
                value={vix}
                onChange={(e) => setVix(Number(e.target.value))}
                className="w-full accent-[#009E04] dark:accent-[#CCFF00]"
              />
            </div>

            <div>
              <div className="mb-1.5 flex justify-between text-xs font-medium">
                <span className="text-theme-muted">Days Remaining to Expiry</span>
                <span className="rh-mono font-semibold text-theme-ink">{dte} DTE</span>
              </div>
              <input
                type="range"
                min={0}
                max={7}
                step={1}
                value={dte}
                onChange={(e) => setDte(Number(e.target.value))}
                className="w-full accent-[#009E04] dark:accent-[#CCFF00]"
              />
            </div>

            <div className="rounded-2xl border border-theme-border bg-theme-elevated p-4 text-xs leading-6 text-theme-muted">
              <strong className="text-theme-ink">Why it matters:</strong> At VIX{' '}
              <span className="rh-mono font-semibold text-theme-ink">{vix.toFixed(1)}%</span>, NIFTY prices a{' '}
              <span className="rh-mono font-semibold text-[#009E04] dark:text-[#CCFF00]">±{vixMetrics.dailyPts} pt</span>{' '}
              daily 1-SD move. In the last 48 hours, naked weekly options shed{' '}
              <span className="rh-mono font-semibold text-[#e04400] dark:text-[#FF5000]">{vixMetrics.thetaBurnPct}%</span>{' '}
              of initial extrinsic value if spot stalls.
            </div>

            <Link href="/tools/vix-range" className="rh-pill-dark w-full justify-between px-5 text-xs">
              <span>Open Full India VIX Range Tool</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="flex flex-col justify-between gap-5 lg:col-span-7">
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-theme-border bg-theme-elevated p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-theme-muted">Daily 1-SD Band</p>
                <p className="rh-mono mt-1 text-xl font-bold text-[#009E04] dark:text-[#CCFF00]">
                  ±{vixMetrics.dailyPts} pts
                </p>
              </div>
              <div className="rounded-2xl border border-theme-border bg-theme-elevated p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-theme-muted">{dte}-Day Range</p>
                <p className="rh-mono mt-1 text-xl font-bold text-theme-ink">±{vixMetrics.expiryPts} pts</p>
              </div>
              <div className="rounded-2xl border border-theme-border bg-theme-elevated p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-theme-muted">Time Value Burned</p>
                <p className="rh-mono mt-1 text-xl font-bold text-[#e04400] dark:text-[#FF5000]">
                  -{vixMetrics.thetaBurnPct}%
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-theme-border bg-theme-soft p-4">
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="font-semibold text-theme-ink">WEEKLY OPTION TIME DECAY VS HEDGED SPREAD</span>
                <span className="rh-mono text-theme-muted">Remaining Value: {vixMetrics.timeValuePct}%</span>
              </div>
              <svg viewBox="0 0 620 205" className="w-full overflow-visible">
                <line x1="48" y1="24" x2="48" y2="178" stroke="currentColor" strokeOpacity="0.22" strokeWidth="6" strokeLinecap="round" />
                <line x1="48" y1="178" x2="584" y2="178" stroke="currentColor" strokeOpacity="0.22" strokeWidth="6" strokeLinecap="round" />
                {[60, 100, 140].map((y) => (
                  <line key={y} x1="56" y1={y} x2="580" y2={y} stroke="currentColor" strokeOpacity="0.09" strokeDasharray="5 5" />
                ))}
                {/* Spread retention line */}
                <polyline
                  fill="none"
                  stroke="#1CB0F6"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={vixMetrics.spreadSeries.map((y, i) => `${68 + i * 98},${y}`).join(' ')}
                />
                {/* Naked Theta decay line */}
                <polyline
                  fill="none"
                  stroke="#FF3B6B"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={vixMetrics.nakedSeries.map((y, i) => `${68 + i * 98},${y}`).join(' ')}
                />
                {vixMetrics.nakedSeries.map((y, i) => {
                  const x = 68 + i * 98;
                  const isCurrent = i === vixMetrics.activeIdx;
                  return (
                    <g key={i}>
                      <circle cx={x} cy={vixMetrics.spreadSeries[i]} r={isCurrent ? 9 : 6} fill="#1CB0F6" />
                      <circle cx={x} cy={y} r={isCurrent ? 9 : 6} fill="#FF3B6B" />
                      <text x={x} y="198" textAnchor="middle" fill="currentColor" fillOpacity="0.6" fontSize="11" fontWeight="600">
                        {vixMetrics.days[i]} DTE
                      </text>
                    </g>
                  );
                })}
              </svg>
              <div className="mt-2 flex flex-wrap gap-5 text-xs text-theme-muted">
                <span className="inline-flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#FF3B6B]" /> Naked Option Time Value
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#1CB0F6]" /> Bull Call Spread Value Retention
                </span>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* LAB 2: POSITION SIZING & DRAWDOWN */}
      {activeLab === 'sizing-drawdown' ? (
        <div className="rh-surface-panel grid gap-8 p-6 md:p-8 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-5">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-theme-muted">Trading Capital (₹)</label>
              <input
                type="number"
                min={10000}
                step={10000}
                value={capital}
                onChange={(e) => setCapital(Math.max(1000, Number(e.target.value) || 0))}
                className="rh-input rh-mono"
              />
            </div>

            <div>
              <div className="mb-1.5 flex justify-between text-xs font-medium">
                <span className="text-theme-muted">Risk Per Trade (%)</span>
                <span className="rh-mono font-semibold text-theme-ink">{riskPct.toFixed(1)}%</span>
              </div>
              <input
                type="range"
                min={0.5}
                max={5}
                step={0.5}
                value={riskPct}
                onChange={(e) => setRiskPct(Number(e.target.value))}
                className="w-full accent-[#009E04] dark:accent-[#CCFF00]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-theme-muted">Stop-Loss (Points)</label>
                <input
                  type="number"
                  min={1}
                  value={slPoints}
                  onChange={(e) => setSlPoints(Math.max(1, Number(e.target.value) || 1))}
                  className="rh-input rh-mono"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-theme-muted">Contract Lot Size</label>
                <select
                  value={lotSize}
                  onChange={(e) => setLotSize(Number(e.target.value))}
                  className="rh-input rh-mono"
                >
                  <option value={65}>NIFTY (65)</option>
                  <option value={30}>BANKNIFTY (30)</option>
                  <option value={100}>MCX GOLDM (100)</option>
                  <option value={10}>MCX CRUDEOILM (10)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-theme-border bg-theme-elevated p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-theme-muted">Safe Lots Allowed</p>
                <p className="rh-mono mt-1 text-2xl font-bold text-[#009E04] dark:text-[#CCFF00]">
                  {sizingMetrics.safeLots} {sizingMetrics.safeLots === 1 ? 'Lot' : 'Lots'}
                </p>
                <p className="rh-mono mt-0.5 text-[11px] text-theme-muted">{sizingMetrics.safeQty} qty max</p>
              </div>
              <div className="rounded-2xl border border-theme-border bg-theme-elevated p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-theme-muted">Max ₹ Risk Cap</p>
                <p className="rh-mono mt-1 text-2xl font-bold text-theme-ink">
                  ₹{sizingMetrics.maxRiskInr.toLocaleString('en-IN')}
                </p>
                <p className="rh-mono mt-0.5 text-[11px] text-theme-muted">
                  ₹{sizingMetrics.riskPerLot.toLocaleString('en-IN')} / lot
                </p>
              </div>
            </div>

            {sizingMetrics.safeLots === 0 ? (
              <p className="rounded-2xl border border-[#e04400]/30 bg-[#e04400]/10 p-3 text-xs font-medium text-[#e04400] dark:text-[#FF5000]">
                1 lot risks ₹{sizingMetrics.riskPerLot.toLocaleString('en-IN')}, which exceeds your ₹
                {sizingMetrics.maxRiskInr.toLocaleString('en-IN')} budget. Tighten stop-loss, trade a spread, or skip this setup.
              </p>
            ) : null}
          </div>

          <div className="flex flex-col justify-between gap-4 lg:col-span-7">
            <div>
              <h3 className="text-base font-semibold text-theme-ink">Drawdown Recovery Asymmetry</h3>
              <p className="mt-1 text-xs text-theme-muted">
                Notice why capping risk at 1%–2% protects your survival: once drawdowns cross -50%, recovering back to ₹{capital.toLocaleString('en-IN')} gets brutal.
              </p>
            </div>

            <div className="space-y-3">
              {DRAWDOWN_LEVELS.map((row) => {
                const remaining = Math.round(capital * (1 - row.drop / 100));
                return (
                  <div key={row.drop} className="rounded-2xl border border-theme-border bg-theme-elevated p-4">
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-theme-ink">
                        -{row.drop}% Drawdown <span className="rh-mono text-theme-muted">(₹{remaining.toLocaleString('en-IN')} left)</span>
                      </span>
                      <span className="rh-mono rounded-full bg-[#e04400]/12 px-2.5 py-0.5 font-semibold text-[#e04400] dark:bg-[#FF5000]/15 dark:text-[#FF5000]">
                        Needs +{row.recovery}% to break even
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-theme-card">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#1CB0F6] to-[#FF3B6B]"
                        style={{ width: `${row.barPct}%` }}
                      />
                    </div>
                    <p className="mt-1.5 text-[11px] text-theme-muted">{row.note}</p>
                  </div>
                );
              })}
            </div>

            <Link href="/tools/drawdown-risk" className="rh-pill-outline-light justify-between px-5 text-xs">
              <span>Run Custom Drawdown &amp; Streak Risk Simulation</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      ) : null}

      {/* LAB 3: PAYOFF CURVE PLAYGROUND */}
      {activeLab === 'payoff-curve' ? (
        <div className="rh-surface-panel grid gap-8 p-6 md:p-8 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-5">
            <div>
              <label className="mb-2 block text-xs font-medium text-theme-muted">Pick Strategy (NIFTY Spot @ 25,500 · 65 Qty)</label>
              <div className="flex flex-col gap-2">
                {[
                  { id: 'long-call' as StrategyKind, title: 'Naked Long 25,500 CE', sub: 'Cost ₹210 · Unhedged Theta exposure' },
                  { id: 'bull-spread' as StrategyKind, title: 'Bull Call Spread (25,500 / 25,800 CE)', sub: 'Net debit ₹120 · Hedged & 43% cheaper' },
                  { id: 'iron-condor' as StrategyKind, title: 'Iron Condor (25,200 PE – 25,800 CE)', sub: 'Net credit ₹85 · Sideways decay earner' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setStrategy(opt.id)}
                    className={`rounded-2xl border p-3.5 text-left transition-all ${
                      strategy === opt.id
                        ? 'border-[#009E04] bg-[#00C805]/10 dark:border-[#CCFF00] dark:bg-[#CCFF00]/10'
                        : 'border-theme-border bg-theme-elevated hover:border-theme-ink/40'
                    }`}
                  >
                    <p className="text-sm font-semibold text-theme-ink">{opt.title}</p>
                    <p className="mt-0.5 text-xs text-theme-muted">{opt.sub}</p>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex justify-between text-xs font-medium">
                <span className="text-theme-muted">Simulate NIFTY Expiry Level</span>
                <span className="rh-mono font-semibold text-theme-ink">{expirySpot.toLocaleString('en-IN')}</span>
              </div>
              <input
                type="range"
                min={24800}
                max={26200}
                step={25}
                value={expirySpot}
                onChange={(e) => setExpirySpot(Number(e.target.value))}
                className="w-full accent-[#009E04] dark:accent-[#CCFF00]"
              />
            </div>

            <div className="rounded-2xl border border-theme-border bg-theme-elevated p-4 text-xs leading-6 text-theme-muted">
              {payoffMetrics.summary.rule}
            </div>
          </div>

          <div className="flex flex-col justify-between gap-5 lg:col-span-7">
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-theme-border bg-theme-elevated p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-theme-muted">Expiry P&amp;L @ {expirySpot}</p>
                <p
                  className={`rh-mono mt-1 text-xl font-bold ${
                    payoffMetrics.currentPnl >= 0 ? 'text-[#009E04] dark:text-[#00C805]' : 'text-[#e04400] dark:text-[#FF5000]'
                  }`}
                >
                  {payoffMetrics.currentPnl >= 0 ? '+' : '-'}₹
                  {Math.abs(Math.round(payoffMetrics.currentPnl)).toLocaleString('en-IN')}
                </p>
              </div>
              <div className="rounded-2xl border border-theme-border bg-theme-elevated p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-theme-muted">Max Profit / Lot</p>
                <p className="rh-mono mt-1 text-lg font-bold text-theme-ink">{payoffMetrics.summary.maxProfit}</p>
              </div>
              <div className="rounded-2xl border border-theme-border bg-theme-elevated p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-theme-muted">Breakeven</p>
                <p className="rh-mono mt-1 text-sm font-bold text-theme-ink">{payoffMetrics.summary.breakeven}</p>
              </div>
            </div>

            <div className="rounded-2xl border border-theme-border bg-theme-soft p-4">
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="font-semibold text-theme-ink">EXPIRY P&amp;L CURVE (PER 65-QTY NIFTY LOT)</span>
                <span className="rh-mono text-theme-muted">Max Loss: {payoffMetrics.summary.maxLoss}</span>
              </div>
              <svg viewBox="0 0 620 205" className="w-full overflow-visible">
                {/* Zero P&L line */}
                <line
                  x1="50"
                  y1={payoffMetrics.zeroY}
                  x2="588"
                  y2={payoffMetrics.zeroY}
                  stroke="currentColor"
                  strokeOpacity="0.28"
                  strokeDasharray="6 6"
                  strokeWidth="2"
                />
                <line x1="48" y1="24" x2="48" y2="184" stroke="currentColor" strokeOpacity="0.22" strokeWidth="6" strokeLinecap="round" />
                <line x1="48" y1="184" x2="588" y2="184" stroke="currentColor" strokeOpacity="0.22" strokeWidth="6" strokeLinecap="round" />

                <polyline
                  fill="none"
                  stroke="#1CB0F6"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={payoffMetrics.svgPoints.map((pt) => `${pt.x},${pt.y}`).join(' ')}
                />
                {payoffMetrics.svgPoints.map((pt) => (
                  <circle key={pt.spot} cx={pt.x} cy={pt.y} r="5.5" fill={pt.pnl >= 0 ? '#00C805' : '#FF3B6B'} />
                ))}
                {/* Active spot cursor */}
                <line
                  x1={payoffMetrics.cursorX}
                  y1="26"
                  x2={payoffMetrics.cursorX}
                  y2="182"
                  stroke="#CCFF00"
                  strokeWidth="2"
                  strokeDasharray="4 4"
                />
                <circle
                  cx={payoffMetrics.cursorX}
                  cy={payoffMetrics.cursorY}
                  r="9"
                  fill={payoffMetrics.currentPnl >= 0 ? '#00C805' : '#FF3B6B'}
                  stroke="#FFFFFF"
                  strokeWidth="3"
                />
              </svg>
              <div className="mt-1 flex justify-between px-4 text-[11px] font-medium text-theme-muted rh-mono">
                <span>24,800</span>
                <span>25,500 Spot</span>
                <span>26,200</span>
              </div>
            </div>

            <Link href="/options-pl-calculator" className="rh-pill-dark justify-between px-5 text-xs">
              <span>Build Custom Multi-Leg Options Matrix</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      ) : null}
    </section>
  );
}
