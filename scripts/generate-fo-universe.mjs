import fs from 'node:fs';
import path from 'node:path';

const csvPath = process.argv[2];
if (!csvPath) {
  console.error('Usage: node scripts/generate-fo-universe.mjs <fo_mktlots.csv>');
  process.exit(1);
}

const KNOWN_FALLBACKS = {
  RELIANCE: 1280,
  HDFCBANK: 1740,
  TCS: 4120,
  INFY: 1880,
  ICICIBANK: 1295,
  SBIN: 830,
  BHARTIARTL: 1620,
  AXISBANK: 1150,
  LT: 3640,
  ITC: 470,
  KOTAKBANK: 1780,
  HINDUNILVR: 2480,
  BAJFINANCE: 7200,
  MARUTI: 12400,
  TMPV: 257,
  TATASTEEL: 160,
  SUNPHARMA: 1780,
  WIPRO: 290,
  HCLTECH: 1680,
  ASIANPAINT: 2420,
  TITAN: 3380,
  ULTRACEMCO: 11200,
  POWERGRID: 320,
  NTPC: 360,
  ONGC: 260,
  'M&M': 3462,
  ADANIENT: 2420,
  JSWSTEEL: 980,
  TECHM: 1680,
  INDUSINDBK: 980,
  'BAJAJ-AUTO': 10351,
  'NAM-INDIA': 997,
  'GVT&D': 4237,
};

function titleName(raw) {
  return raw
    .replace(/\s+/g, ' ')
    .replace(/\bLTD\.?$/i, '')
    .replace(/\bLIMITED\.?$/i, '')
    .trim()
    .replace(/\w\S*/g, (w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase());
}

const text = fs.readFileSync(csvPath, 'utf8');
const lines = text.split(/\r?\n/);
const stocks = [];
let inStocks = false;

for (const line of lines) {
  if (/Derivatives on Individual Securities/i.test(line)) {
    inStocks = true;
    continue;
  }
  if (!inStocks) continue;
  const parts = line.split(',').map((p) => p.trim());
  if (parts.length < 3) continue;
  const name = parts[0];
  const symbol = parts[1];
  const dec26 = Number(parts[2]);
  const jan27 = Number(parts[3] || parts[2]);
  if (!symbol || !Number.isFinite(dec26) || dec26 <= 0) continue;
  stocks.push({
    name: titleName(name) || symbol,
    symbol,
    dec26,
    jan27: Number.isFinite(jan27) && jan27 > 0 ? jan27 : dec26,
    fallbackPrice: KNOWN_FALLBACKS[symbol] ?? 1000,
  });
}

if (stocks.length < 200) {
  console.error(`Expected ~218 stocks, got ${stocks.length}`);
  process.exit(1);
}

const underlyings = stocks.map((s) => s.symbol);
const lots = Object.fromEntries(stocks.map((s) => [s.symbol, { dec26: s.dec26, jan27: s.jan27 }]));
const meta = Object.fromEntries(
  stocks.map((s) => [s.symbol, { name: s.name, fallbackPrice: s.fallbackPrice }])
);

const file = `/** Generated from NSE fo_mktlots.csv (Dec 2026 / Jan 2027 lots). Do not edit by hand. */
export const STOCK_FO_UNDERLYINGS = ${JSON.stringify(underlyings, null, 2)} as const;

export type StockFoUnderlying = (typeof STOCK_FO_UNDERLYINGS)[number];

export const STOCK_FO_LOTS: Record<StockFoUnderlying, { dec26: number; jan27: number }> = ${JSON.stringify(lots, null, 2)};

export const STOCK_FO_META: Record<StockFoUnderlying, { name: string; fallbackPrice: number }> = ${JSON.stringify(meta, null, 2)};
`;

const out = path.join(process.cwd(), 'lib', 'trading', 'fo-universe.ts');
fs.writeFileSync(out, file);
console.log(`Wrote ${stocks.length} F&O stocks to ${out}`);
