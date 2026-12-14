'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { TrendingUp, TrendingDown, Info, ChevronDown, ArrowUpRight } from 'lucide-react';
import PaperPeProofBand from '@/components/seo/PaperPeProofBand';

function normalCDF(x: number): number {
  const a1 = 0.254829592,
    a2 = -0.284496736,
    a3 = 1.421413741,
    a4 = -1.453152027,
    a5 = 1.061405429,
    p = 0.3275911;
  const sign = x < 0 ? -1 : 1;
  x = Math.abs(x) / Math.sqrt(2);
  const t = 1.0 / (1.0 + p * x);
  const y = 1.0 - ((((a5 * t + a4) * t + a3) * t + a2) * t + a1) * t * Math.exp(-x * x);
  return 0.5 * (1.0 + sign * y);
}

function normalPDF(x: number): number {
  return Math.exp(-0.5 * x * x) / Math.sqrt(2 * Math.PI);
}

function blackScholes(S: number, K: number, T: number, r: number, sigma: number, type: 'CE' | 'PE') {
  if (T <= 0) T = 0.0001;
  const d1 = (Math.log(S / K) + (r + 0.5 * sigma * sigma) * T) / (sigma * Math.sqrt(T));
  const d2 = d1 - sigma * Math.sqrt(T);
  let price: number, delta: number, theta: number;
  if (type === 'CE') {
    price = S * normalCDF(d1) - K * Math.exp(-r * T) * normalCDF(d2);
    delta = normalCDF(d1);
    theta = (-(S * normalPDF(d1) * sigma) / (2 * Math.sqrt(T)) - r * K * Math.exp(-r * T) * normalCDF(d2)) / 365;
  } else {
    price = K * Math.exp(-r * T) * normalCDF(-d2) - S * normalCDF(-d1);
    delta = normalCDF(d1) - 1;
    theta = (-(S * normalPDF(d1) * sigma) / (2 * Math.sqrt(T)) + r * K * Math.exp(-r * T) * normalCDF(-d2)) / 365;
  }
  const gamma = normalPDF(d1) / (S * sigma * Math.sqrt(T));
  const vega = (S * normalPDF(d1) * Math.sqrt(T)) / 100;
  return { price, delta, gamma, theta, vega };
}

const PRESETS = [
  { name: 'NIFTY', spot: 25800, strike: 25800, lot: 65 },
  { name: 'BANKNIFTY', spot: 53400, strike: 53400, lot: 30 },
  { name: 'FINNIFTY', spot: 24900, strike: 24900, lot: 65 },
  { name: 'MIDCPNIFTY', spot: 12800, strike: 12800, lot: 75 },
];

const GREEKS_INFO: Record<string, string> = {
  Delta: 'Change in option price per ₹1 move in underlying. CE: 0 to 1, PE: -1 to 0.',
  Gamma: 'Rate of change of Delta. Spikes sharply near expiry on ATM strikes.',
  Theta: 'Daily time decay in rupees. Works against option buyers every session.',
  Vega: 'Option price sensitivity to a 1% move in implied volatility (IV).',
};

function Tooltip({ text }: { text: string }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative inline-block">
      <button
        type="button"
        onMouseEnter={() => setShow(true)}
        onMouseLeave={() => setShow(false)}
        className="ml-1 text-theme-muted hover:text-[#008f04] dark:hover:text-[#CCFF00]"
      >
        <Info className="h-3.5 w-3.5" />
      </button>
      {show && (
        <div className="absolute bottom-full left-1/2 z-20 mb-2 w-56 -translate-x-1/2 rounded-xl border border-theme-border bg-theme-card p-3 text-xs leading-relaxed text-theme-ink shadow-xl">
          {text}
        </div>
      )}
    </div>
  );
}

function InputField({
  label,
  value,
  onChange,
  step = 1,
  tooltip,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  step?: number;
  tooltip?: string;
}) {
  return (
    <div>
      <label className="mb-1.5 flex items-center text-xs font-semibold uppercase tracking-wider text-theme-muted">
        {label} {tooltip && <Tooltip text={tooltip} />}
      </label>
      <input
        type="number"
        value={value}
        step={step}
        onChange={(e) => onChange(Number(e.target.value))}
        className="rh-input rh-mono py-2.5"
      />
    </div>
  );
}

export default function CalculatorPage() {
  const [spot, setSpot] = useState(25800);
  const [strike, setStrike] = useState(25800);
  const [dte, setDte] = useState(7);
  const [iv, setIv] = useState(14.5);
  const [rfr, setRfr] = useState(6.5);
  const [type, setType] = useState<'CE' | 'PE'>('CE');
  const [lotSize, setLotSize] = useState(65);
  const [premium, setPremium] = useState(150);
  const [qty, setQty] = useState(1);
  const [activePreset, setActivePreset] = useState('NIFTY');
  const [showGreeks, setShowGreeks] = useState(true);

  const applyPreset = (p: (typeof PRESETS)[0]) => {
    setSpot(p.spot);
    setStrike(p.strike);
    setLotSize(p.lot);
    setActivePreset(p.name);
  };

  const results = useMemo(
    () => blackScholes(spot, strike, dte / 365, rfr / 100, iv / 100, type),
    [spot, strike, dte, iv, rfr, type]
  );

  const breakeven = type === 'CE' ? strike + premium : strike - premium;
  const maxLoss = premium * lotSize * qty;
  const intrinsic = type === 'CE' ? Math.max(0, spot - strike) : Math.max(0, strike - spot);
  const timeValue = Math.max(0, results.price - intrinsic);
  const moneyness =
    spot === strike ? 'ATM' : type === 'CE' ? (spot > strike ? 'ITM' : 'OTM') : spot < strike ? 'ITM' : 'OTM';

  const scenarios = useMemo(() => {
    return [-5, -3, -2, -1, -0.5, 0, 0.5, 1, 2, 3, 5].map((pct) => {
      const newSpot = spot * (1 + pct / 100);
      const r = blackScholes(newSpot, strike, Math.max(dte - 1, 1) / 365, rfr / 100, iv / 100, type);
      const pnl = (r.price - premium) * lotSize * qty;
      return { pct, newSpot: Math.round(newSpot), premium: r.price, pnl };
    });
  }, [spot, strike, dte, iv, rfr, type, premium, lotSize, qty]);

  const maxPnl = Math.max(...scenarios.map((s) => Math.abs(s.pnl)));

  return (
    <div className="min-h-screen bg-theme-soft text-theme-ink">
      <section className="border-b border-theme-border bg-theme-bg px-6 py-12">
        <div className="mx-auto max-w-7xl">
          <p className="rh-kicker">Black-Scholes Pricing</p>
          <h1 className="rh-serif mt-2 text-3xl font-normal md:text-5xl">Option Greeks Calculator</h1>
          <p className="mt-2 text-sm text-theme-muted">
            Theoretical fair value, Delta, Gamma, Theta, Vega, and next-day spot P&amp;L scenarios.
          </p>

          <div className="mt-6 flex flex-wrap gap-2">
            {PRESETS.map((p) => (
              <button
                key={p.name}
                onClick={() => applyPreset(p)}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition-all ${
                  activePreset === p.name
                    ? 'bg-[#0d0f0d] text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black'
                    : 'border border-theme-border bg-theme-soft text-theme-muted hover:text-theme-ink'
                }`}
              >
                {p.name}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-6 py-10">
        <div className="grid gap-6 xl:grid-cols-12">
          <div className="xl:col-span-3">
            <div className="rh-surface-panel sticky top-24 p-6">
              <div className="mb-5 grid grid-cols-2 gap-1.5 rounded-full bg-theme-soft p-1">
                <button
                  onClick={() => setType('CE')}
                  className={`rounded-full py-2 text-xs font-semibold transition-all ${
                    type === 'CE' ? 'bg-[#00C805] text-black' : 'text-theme-muted'
                  }`}
                >
                  CALL (CE)
                </button>
                <button
                  onClick={() => setType('PE')}
                  className={`rounded-full py-2 text-xs font-semibold transition-all ${
                    type === 'PE' ? 'bg-[#FF5000] text-white' : 'text-theme-muted'
                  }`}
                >
                  PUT (PE)
                </button>
              </div>

              <div className="space-y-4">
                <InputField label="Spot Price" value={spot} onChange={setSpot} tooltip="Current underlying price" />
                <InputField label="Strike Price" value={strike} onChange={setStrike} tooltip="Option strike price" />
                <InputField label="Days to Expiry" value={dte} onChange={setDte} tooltip="Calendar days until expiry" />
                <InputField label="IV (%)" value={iv} onChange={setIv} step={0.5} tooltip="Implied volatility" />
                <InputField label="Risk-Free Rate (%)" value={rfr} onChange={setRfr} step={0.1} />

                <div className="border-t border-theme-border pt-4">
                  <p className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-theme-muted">
                    Position Settings
                  </p>
                  <div className="space-y-3">
                    <InputField label="Premium Paid (₹)" value={premium} onChange={setPremium} />
                    <div className="grid grid-cols-2 gap-3">
                      <InputField label="Lot Size" value={lotSize} onChange={setLotSize} />
                      <InputField label="Lots" value={qty} onChange={setQty} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-5 xl:col-span-5">
            <div className="rounded-3xl border border-[#0d0f0d] bg-[#0d0f0d] p-7 text-white dark:border-[#CCFF00]/45 dark:bg-[#141714]">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#CCFF00]">
                  Theoretical Fair Value
                </p>
                <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-[#CCFF00]">
                  {moneyness}
                </span>
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="rh-mono text-5xl font-semibold text-white">₹{results.price.toFixed(2)}</span>
                <span className="text-sm text-neutral-400">/ unit</span>
              </div>
              <div className="mt-6 grid grid-cols-3 gap-3 text-center">
                <div className="rounded-2xl bg-white/[0.06] p-3">
                  <p className="text-[11px] text-neutral-300">Intrinsic</p>
                  <p className="rh-mono mt-1 font-semibold">₹{intrinsic.toFixed(2)}</p>
                </div>
                <div className="rounded-2xl bg-white/[0.06] p-3">
                  <p className="text-[11px] text-neutral-300">Time Value</p>
                  <p className="rh-mono mt-1 font-semibold text-[#00C805]">₹{timeValue.toFixed(2)}</p>
                </div>
                <div className="rounded-2xl bg-white/[0.06] p-3">
                  <p className="text-[11px] text-neutral-300">Lot Value</p>
                  <p className="rh-mono mt-1 font-semibold">
                    ₹{(results.price * lotSize * qty).toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                  </p>
                </div>
              </div>
            </div>

            <div className="rh-surface-panel overflow-hidden">
              <button
                onClick={() => setShowGreeks(!showGreeks)}
                className="flex w-full items-center justify-between p-6 text-left"
              >
                <h2 className="font-semibold">Option Greeks</h2>
                <ChevronDown className={`h-4 w-4 text-theme-muted transition-transform ${showGreeks ? 'rotate-180' : ''}`} />
              </button>
              {showGreeks && (
                <div className="grid grid-cols-2 gap-3 px-6 pb-6">
                  {[
                    { name: 'Delta', value: results.delta.toFixed(4), accent: results.delta >= 0 ? 'text-[#009E04] dark:text-[#00C805]' : 'text-[#e04400] dark:text-[#FF5000]' },
                    { name: 'Gamma', value: results.gamma.toFixed(6), accent: 'text-theme-ink' },
                    { name: 'Theta', value: results.theta.toFixed(4), accent: 'text-[#e04400] dark:text-[#FF5000]' },
                    { name: 'Vega', value: results.vega.toFixed(4), accent: 'text-theme-ink' },
                  ].map((g) => (
                    <div key={g.name} className="rounded-2xl bg-theme-soft p-4">
                      <div className="flex items-center text-xs font-semibold uppercase text-theme-muted">
                        {g.name} <Tooltip text={GREEKS_INFO[g.name]} />
                      </div>
                      <p className={`rh-mono mt-1.5 text-2xl font-semibold ${g.accent}`}>{g.value}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rh-surface-panel p-6">
              <h2 className="font-semibold">Breakeven &amp; Max Risk</h2>
              <div className="mt-4 grid grid-cols-2 gap-4">
                <div className="rounded-2xl bg-[#00C805]/10 p-4 text-center">
                  <p className="text-xs font-semibold uppercase text-[#008f04] dark:text-[#00C805]">Breakeven</p>
                  <p className="rh-mono mt-1 text-2xl font-semibold text-[#008f04] dark:text-[#00C805]">
                    {breakeven.toFixed(0)}
                  </p>
                  <p className="rh-mono mt-0.5 text-xs text-[#008f04] dark:text-[#00C805]">
                    {type === 'CE' ? `+${(breakeven - spot).toFixed(0)}` : `${(breakeven - spot).toFixed(0)}`} pts
                  </p>
                </div>
                <div className="rounded-2xl bg-[#FF5000]/10 p-4 text-center">
                  <p className="text-xs font-semibold uppercase text-[#e04400] dark:text-[#FF5000]">Max Buyer Loss</p>
                  <p className="rh-mono mt-1 text-2xl font-semibold text-[#e04400] dark:text-[#FF5000]">
                    ₹{maxLoss.toLocaleString('en-IN')}
                  </p>
                  <p className="rh-mono mt-0.5 text-xs text-[#e04400] dark:text-[#FF5000]">
                    {qty} lot{qty > 1 ? 's' : ''} × {lotSize}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="xl:col-span-4">
            <div className="rh-surface-panel h-full p-6">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-semibold">P&amp;L Scenarios</h2>
                <span className="text-xs text-theme-muted">Next day, flat IV</span>
              </div>
              <div className="space-y-2">
                {scenarios.map((s) => {
                  const barWidth = maxPnl > 0 ? (Math.abs(s.pnl) / maxPnl) * 100 : 0;
                  return (
                    <div
                      key={s.pct}
                      className={`overflow-hidden rounded-2xl border ${
                        s.pct === 0 ? 'border-theme-ink' : 'border-theme-border'
                      }`}
                    >
                      <div className="flex items-center justify-between px-3.5 py-2.5 text-sm">
                        <div className="flex items-center gap-2">
                          {s.pct > 0 ? (
                            <TrendingUp className="h-3.5 w-3.5 text-[#009E04] dark:text-[#00C805]" />
                          ) : s.pct < 0 ? (
                            <TrendingDown className="h-3.5 w-3.5 text-[#e04400] dark:text-[#FF5000]" />
                          ) : null}
                          <span className="rh-mono font-semibold">
                            {s.pct === 0 ? 'Flat' : `${s.pct > 0 ? '+' : ''}${s.pct}%`}
                          </span>
                          <span className="rh-mono text-xs text-theme-muted">{s.newSpot.toLocaleString('en-IN')}</span>
                        </div>
                        <div className="rh-mono text-right">
                          <span className={`font-semibold ${s.pnl >= 0 ? 'text-[#009E04] dark:text-[#00C805]' : 'text-[#e04400] dark:text-[#FF5000]'}`}>
                            {s.pnl >= 0 ? '+' : '−'}₹{Math.abs(Math.round(s.pnl)).toLocaleString('en-IN')}
                          </span>
                        </div>
                      </div>
                      <div
                        className={`h-1 ${s.pnl >= 0 ? 'bg-[#00C805]' : 'bg-[#FF5000]'}`}
                        style={{ width: `${barWidth}%` }}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <div className="rh-surface-panel mt-8 p-8 text-center">
          <h3 className="rh-serif text-3xl font-normal">Practice options risk-free</h3>
          <p className="mt-2 text-sm text-theme-muted">
            Test NIFTY &amp; BANKNIFTY strategies with ₹10 lakh virtual capital before risking real money.
          </p>
          <Link href="/signup" className="rh-pill-dark mt-5">
            Start Free Practice <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <PaperPeProofBand
          focusHeading="Free Black-Scholes Option Greeks Calculator for NSE Traders"
          focusSummary="Simulate exact Call & Put fair value, Delta, Gamma, Theta per-day burn, and Vega IV sensitivity across NIFTY (65 qty) and BANKNIFTY (30 qty) without paid subscriptions."
          primaryToolHref="/tools/vix-range"
          primaryToolLabel="Check India VIX 1-SD Range"
          faqs={[
            {
              q: 'How is daily Theta decay calculated in Indian index options?',
              a: 'Using the Black-Scholes model divided by 365 calendar days, showing the approximate rupee decay per day an option buyer loses if spot and IV stay unchanged.',
            },
            {
              q: 'Why did my NIFTY Call drop when IV fell after an event (IV Crush)?',
              a: 'Vega measures how much option price changes for every 1% shift in Implied Volatility. Post-RBI or Budget events, falling IV drains option premiums even on favorable spot moves.',
            },
            {
              q: 'Is this Option Greeks calculator free compared to Sensibull or TradingView?',
              a: 'Yes—₹0 forever with zero login or paid broker link needed.',
            },
          ]}
        />
      </div>
    </div>
  );
}
