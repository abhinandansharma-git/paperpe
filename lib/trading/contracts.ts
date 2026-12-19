export type IndexUnderlying = 'NIFTY' | 'BANKNIFTY' | 'FINNIFTY';
export type ProductType = 'MIS' | 'NRML' | 'CNC';
export type OrderTicketType = 'MARKET' | 'LIMIT' | 'SL' | 'SL-M';
export type ContractKind = 'OPTION' | 'FUTURE' | 'EQUITY';

export interface ParsedContract {
  raw: string;
  underlying: string;
  kind: ContractKind;
  expiryYmd: string | null;
  expiryLabel: string | null;
  strike: number | null;
  optionType: 'CE' | 'PE' | null;
}

export interface ExpiryChoice {
  ymd: string;
  label: string;
  nseLabel: string;
  kind: 'WEEKLY' | 'MONTHLY';
  daysLeft: number;
}

export interface MarketSessionState {
  exchange: 'NSE' | 'MCX';
  status: 'OPEN' | 'CLOSED' | 'PREOPEN';
  label: string;
  istClock: string;
  istDate: string;
  minutes: number;
}

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'] as const;

const NSE_HOLIDAYS = new Set([
  '2026-01-26',
  '2026-03-03',
  '2026-03-26',
  '2026-03-31',
  '2026-04-03',
  '2026-04-14',
  '2026-05-01',
  '2026-05-28',
  '2026-06-26',
  '2026-09-14',
  '2026-10-02',
  '2026-10-20',
  '2026-11-10',
  '2026-11-24',
  '2026-12-25',
  '2027-01-26',
]);

export const INDEX_LOT_SIZE: Record<IndexUnderlying, number> = {
  NIFTY: 65,
  BANKNIFTY: 30,
  FINNIFTY: 60,
};

export const INDEX_FREEZE_QTY: Record<IndexUnderlying, number> = {
  NIFTY: 1800,
  BANKNIFTY: 600,
  FINNIFTY: 1800,
};

export const INDEX_STRIKE_STEP: Record<IndexUnderlying, number> = {
  NIFTY: 50,
  BANKNIFTY: 100,
  FINNIFTY: 50,
};

export const STOCK_FO_UNDERLYINGS = [
  'RELIANCE',
  'HDFCBANK',
  'TCS',
  'INFY',
  'ICICIBANK',
  'SBIN',
  'BHARTIARTL',
  'AXISBANK',
  'LT',
  'ITC',
  'KOTAKBANK',
  'HINDUNILVR',
  'BAJFINANCE',
  'MARUTI',
  'TATAMOTORS',
  'TATASTEEL',
  'SUNPHARMA',
  'WIPRO',
  'HCLTECH',
  'ASIANPAINT',
  'TITAN',
  'ULTRACEMCO',
  'POWERGRID',
  'NTPC',
  'ONGC',
  'M&M',
  'ADANIENT',
  'JSWSTEEL',
  'TECHM',
  'INDUSINDBK',
] as const;

export type StockFoUnderlying = (typeof STOCK_FO_UNDERLYINGS)[number];

/** NSE fo_mktlots.csv lots for Dec 2026 contracts, with Jan 2027 revisions where listed. */
const STOCK_FO_LOTS: Record<StockFoUnderlying, { dec26: number; jan27: number }> = {
  RELIANCE: { dec26: 500, jan27: 500 },
  HDFCBANK: { dec26: 650, jan27: 750 },
  TCS: { dec26: 225, jan27: 250 },
  INFY: { dec26: 400, jan27: 500 },
  ICICIBANK: { dec26: 700, jan27: 700 },
  SBIN: { dec26: 750, jan27: 750 },
  BHARTIARTL: { dec26: 475, jan27: 475 },
  AXISBANK: { dec26: 625, jan27: 625 },
  LT: { dec26: 175, jan27: 175 },
  ITC: { dec26: 1725, jan27: 1975 },
  KOTAKBANK: { dec26: 400, jan27: 400 },
  HINDUNILVR: { dec26: 300, jan27: 300 },
  BAJFINANCE: { dec26: 125, jan27: 125 },
  MARUTI: { dec26: 50, jan27: 50 },
  TATAMOTORS: { dec26: 550, jan27: 550 },
  TATASTEEL: { dec26: 550, jan27: 550 },
  SUNPHARMA: { dec26: 350, jan27: 350 },
  WIPRO: { dec26: 1500, jan27: 1500 },
  HCLTECH: { dec26: 350, jan27: 350 },
  ASIANPAINT: { dec26: 200, jan27: 200 },
  TITAN: { dec26: 175, jan27: 175 },
  ULTRACEMCO: { dec26: 50, jan27: 50 },
  POWERGRID: { dec26: 1900, jan27: 1900 },
  NTPC: { dec26: 1500, jan27: 1500 },
  ONGC: { dec26: 1925, jan27: 1925 },
  'M&M': { dec26: 200, jan27: 200 },
  ADANIENT: { dec26: 300, jan27: 300 },
  JSWSTEEL: { dec26: 675, jan27: 675 },
  TECHM: { dec26: 600, jan27: 600 },
  INDUSINDBK: { dec26: 500, jan27: 500 },
};

export const STOCK_FO_META: Record<StockFoUnderlying, { name: string; fallbackPrice: number }> = {
  RELIANCE: { name: 'Reliance Ind', fallbackPrice: 1280 },
  HDFCBANK: { name: 'HDFC Bank', fallbackPrice: 1740 },
  TCS: { name: 'TCS Ltd', fallbackPrice: 4120 },
  INFY: { name: 'Infosys', fallbackPrice: 1880 },
  ICICIBANK: { name: 'ICICI Bank', fallbackPrice: 1295 },
  SBIN: { name: 'State Bank of India', fallbackPrice: 830 },
  BHARTIARTL: { name: 'Bharti Airtel', fallbackPrice: 1620 },
  AXISBANK: { name: 'Axis Bank', fallbackPrice: 1150 },
  LT: { name: 'Larsen & Toubro', fallbackPrice: 3640 },
  ITC: { name: 'ITC Ltd', fallbackPrice: 470 },
  KOTAKBANK: { name: 'Kotak Bank', fallbackPrice: 1780 },
  HINDUNILVR: { name: 'Hindustan Unilever', fallbackPrice: 2480 },
  BAJFINANCE: { name: 'Bajaj Finance', fallbackPrice: 7200 },
  MARUTI: { name: 'Maruti Suzuki', fallbackPrice: 12400 },
  TATAMOTORS: { name: 'Tata Motors', fallbackPrice: 780 },
  TATASTEEL: { name: 'Tata Steel', fallbackPrice: 160 },
  SUNPHARMA: { name: 'Sun Pharma', fallbackPrice: 1780 },
  WIPRO: { name: 'Wipro', fallbackPrice: 290 },
  HCLTECH: { name: 'HCL Tech', fallbackPrice: 1680 },
  ASIANPAINT: { name: 'Asian Paints', fallbackPrice: 2420 },
  TITAN: { name: 'Titan', fallbackPrice: 3380 },
  ULTRACEMCO: { name: 'UltraTech Cement', fallbackPrice: 11200 },
  POWERGRID: { name: 'Power Grid', fallbackPrice: 320 },
  NTPC: { name: 'NTPC', fallbackPrice: 360 },
  ONGC: { name: 'ONGC', fallbackPrice: 260 },
  'M&M': { name: 'Mahindra & Mahindra', fallbackPrice: 2980 },
  ADANIENT: { name: 'Adani Enterprises', fallbackPrice: 2420 },
  JSWSTEEL: { name: 'JSW Steel', fallbackPrice: 980 },
  TECHM: { name: 'Tech Mahindra', fallbackPrice: 1680 },
  INDUSINDBK: { name: 'IndusInd Bank', fallbackPrice: 980 },
};

export function isIndexUnderlying(symbol: string): symbol is IndexUnderlying {
  return symbol === 'NIFTY' || symbol === 'BANKNIFTY' || symbol === 'FINNIFTY';
}

export function isStockFoUnderlying(symbol: string): symbol is StockFoUnderlying {
  return (STOCK_FO_UNDERLYINGS as readonly string[]).includes(symbol.toUpperCase());
}

export function stockFoLotSize(symbol: string, expiryYmd?: string | null): number {
  const key = symbol.toUpperCase() as StockFoUnderlying;
  const spec = STOCK_FO_LOTS[key];
  if (!spec) return 1;
  if (expiryYmd && expiryYmd >= '2027-01-01') return spec.jan27;
  return spec.dec26;
}

export function strikeStepForUnderlying(underlying: string, spot: number): number {
  const key = underlying.toUpperCase();
  if (isIndexUnderlying(key)) return INDEX_STRIKE_STEP[key];
  if (spot < 250) return 5;
  if (spot < 500) return 10;
  if (spot < 1000) return 10;
  if (spot < 2500) return 20;
  if (spot < 5000) return 50;
  return 100;
}

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

export function getIstSnapshot(now = new Date()): {
  ymd: string;
  weekday: string;
  hour: number;
  minute: number;
  minutes: number;
  clock: string;
} {
  const ymd = now.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
  const weekday = now.toLocaleDateString('en-US', { timeZone: 'Asia/Kolkata', weekday: 'short' });
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(now);
  const hour = Number(parts.find((p) => p.type === 'hour')?.value || 0);
  const minute = Number(parts.find((p) => p.type === 'minute')?.value || 0);
  return {
    ymd,
    weekday,
    hour,
    minute,
    minutes: hour * 60 + minute,
    clock: `${pad(hour)}:${pad(minute)} IST`,
  };
}

function ymdToUtcDate(ymd: string): Date {
  const [y, m, d] = ymd.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

function utcDateToYmd(dt: Date): string {
  return `${dt.getUTCFullYear()}-${pad(dt.getUTCMonth() + 1)}-${pad(dt.getUTCDate())}`;
}

function addDays(ymd: string, days: number): string {
  const dt = ymdToUtcDate(ymd);
  dt.setUTCDate(dt.getUTCDate() + days);
  return utcDateToYmd(dt);
}

function weekdayUtc(ymd: string): number {
  return ymdToUtcDate(ymd).getUTCDay();
}

export function isNseTradingDay(ymd: string): boolean {
  const day = weekdayUtc(ymd);
  if (day === 0 || day === 6) return false;
  return !NSE_HOLIDAYS.has(ymd);
}

export function previousTradingDay(ymd: string): string {
  let cursor = ymd;
  for (let i = 0; i < 10; i += 1) {
    if (isNseTradingDay(cursor)) return cursor;
    cursor = addDays(cursor, -1);
  }
  return ymd;
}

export function formatExpiryLabel(ymd: string): string {
  const [, m, d] = ymd.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]}`;
}

export function toNseExpiryLabel(ymd: string): string {
  const [y, m, d] = ymd.split('-').map(Number);
  const mon = MONTHS[m - 1][0] + MONTHS[m - 1].slice(1).toLowerCase();
  return `${pad(d)}-${mon}-${y}`;
}

export function daysUntil(ymd: string, fromYmd = getIstSnapshot().ymd): number {
  const ms = ymdToUtcDate(ymd).getTime() - ymdToUtcDate(fromYmd).getTime();
  return Math.round(ms / 86_400_000);
}

function lastWeekdayOfMonth(year: number, monthIndex: number, weekday: number): string {
  const last = new Date(Date.UTC(year, monthIndex + 1, 0));
  while (last.getUTCDay() !== weekday) {
    last.setUTCDate(last.getUTCDate() - 1);
  }
  return utcDateToYmd(last);
}

function upcomingTuesdays(fromYmd: string, count: number): string[] {
  const out: string[] = [];
  let cursor = fromYmd;
  for (let i = 0; i < 40 && out.length < count; i += 1) {
    if (weekdayUtc(cursor) === 2) {
      const expiry = previousTradingDay(cursor);
      if (expiry >= fromYmd && !out.includes(expiry)) out.push(expiry);
    }
    cursor = addDays(cursor, 1);
  }
  return out;
}

function monthlyExpiry(year: number, monthIndex: number): string {
  return previousTradingDay(lastWeekdayOfMonth(year, monthIndex, 2));
}

function nextMonthlies(fromYmd: string, count: number): string[] {
  const [y, m] = fromYmd.split('-').map(Number);
  const out: string[] = [];
  let year = y;
  let monthIndex = m - 1;
  for (let i = 0; i < 8 && out.length < count; i += 1) {
    const expiry = monthlyExpiry(year, monthIndex);
    if (expiry >= fromYmd) out.push(expiry);
    monthIndex += 1;
    if (monthIndex > 11) {
      monthIndex = 0;
      year += 1;
    }
  }
  return out;
}

function mcxExpiry(kind: 'GOLDM' | 'CRUDEOILM', fromYmd: string): string {
  const [y, m] = fromYmd.split('-').map(Number);
  const day = kind === 'GOLDM' ? 5 : 19;
  let year = y;
  let month = m;
  for (let i = 0; i < 4; i += 1) {
    const raw = `${year}-${pad(month)}-${pad(day)}`;
    const expiry = previousTradingDay(raw);
    if (expiry >= fromYmd) return expiry;
    month += 1;
    if (month > 12) {
      month = 1;
      year += 1;
    }
  }
  return fromYmd;
}

export function listExpiriesForUnderlying(
  underlying: string,
  fromYmd = getIstSnapshot().ymd,
  opts?: { weekly?: boolean }
): ExpiryChoice[] {
  const key = underlying.toUpperCase();
  let dates: { ymd: string; kind: 'WEEKLY' | 'MONTHLY' }[] = [];
  const allowWeekly = opts?.weekly !== false;

  if (key === 'NIFTY' && allowWeekly) {
    const monthlies = new Set(nextMonthlies(fromYmd, 3));
    dates = upcomingTuesdays(fromYmd, 5).map((ymd) => ({
      ymd,
      kind: monthlies.has(ymd) ? 'MONTHLY' : 'WEEKLY',
    }));
  } else if (
    key === 'NIFTY' ||
    key === 'BANKNIFTY' ||
    key === 'FINNIFTY' ||
    key === 'STOCK' ||
    isStockFoUnderlying(key)
  ) {
    dates = nextMonthlies(fromYmd, 3).map((ymd) => ({ ymd, kind: 'MONTHLY' as const }));
  } else if (key.includes('GOLD')) {
    dates = [{ ymd: mcxExpiry('GOLDM', fromYmd), kind: 'MONTHLY' }];
  } else if (key.includes('CRUDE')) {
    dates = [{ ymd: mcxExpiry('CRUDEOILM', fromYmd), kind: 'MONTHLY' }];
  } else {
    dates = nextMonthlies(fromYmd, 2).map((ymd) => ({ ymd, kind: 'MONTHLY' as const }));
  }

  return dates.map((item) => ({
    ymd: item.ymd,
    label: formatExpiryLabel(item.ymd),
    nseLabel: toNseExpiryLabel(item.ymd),
    kind: item.kind,
    daysLeft: daysUntil(item.ymd, fromYmd),
  }));
}

export function defaultExpiryForUnderlying(underlying: string, fromYmd = getIstSnapshot().ymd): ExpiryChoice {
  return listExpiriesForUnderlying(underlying, fromYmd)[0];
}

export function formatOptionSymbol(
  underlying: string,
  expiryYmd: string,
  strike: number,
  optionType: 'CE' | 'PE'
): string {
  return `${underlying.toUpperCase()} ${formatExpiryLabel(expiryYmd)} ${strike} ${optionType}`;
}

export function formatFutureSymbol(underlying: string, expiryYmd: string): string {
  return `${underlying.toUpperCase()} ${formatExpiryLabel(expiryYmd)} FUT`;
}

export function parseContractSymbol(symbol: string): ParsedContract {
  const raw = symbol.trim().toUpperCase().replace(/\s+/g, ' ');
  const option = raw.match(
    /^([A-Z&]+)\s+(?:(\d{1,2})\s+([A-Z]{3})\s+)?(\d+(?:\.\d+)?)\s+(CE|PE)$/
  );
  if (option) {
    const expiryLabel = option[2] && option[3] ? `${Number(option[2])} ${option[3]}` : null;
    return {
      raw,
      underlying: option[1],
      kind: 'OPTION',
      expiryYmd: expiryLabel ? expiryLabelToYmd(expiryLabel) : null,
      expiryLabel,
      strike: Number(option[4]),
      optionType: option[5] as 'CE' | 'PE',
    };
  }

  const future = raw.match(/^([A-Z&]+)\s+(?:(\d{1,2})\s+([A-Z]{3})\s+)?FUT$/);
  if (future) {
    const expiryLabel = future[2] && future[3] ? `${Number(future[2])} ${future[3]}` : null;
    return {
      raw,
      underlying: future[1],
      kind: 'FUTURE',
      expiryYmd: expiryLabel ? expiryLabelToYmd(expiryLabel) : null,
      expiryLabel,
      strike: null,
      optionType: null,
    };
  }

  const mcx = raw.match(/^(GOLDM|CRUDEOILM)(?:\s+MCX)?(?:\s+FUT)?$/);
  if (mcx) {
    return {
      raw,
      underlying: mcx[1],
      kind: 'FUTURE',
      expiryYmd: null,
      expiryLabel: null,
      strike: null,
      optionType: null,
    };
  }

  return {
    raw,
    underlying: raw.split(' ')[0],
    kind: 'EQUITY',
    expiryYmd: null,
    expiryLabel: null,
    strike: null,
    optionType: null,
  };
}

function expiryLabelToYmd(label: string, fromYmd = getIstSnapshot().ymd): string | null {
  const match = label.trim().toUpperCase().match(/^(\d{1,2})\s+([A-Z]{3})$/);
  if (!match) return null;
  const day = Number(match[1]);
  const monthIndex = MONTHS.indexOf(match[2] as (typeof MONTHS)[number]);
  if (monthIndex < 0) return null;
  const year = Number(fromYmd.slice(0, 4));
  const candidates = [year - 1, year, year + 1].map((y) => `${y}-${pad(monthIndex + 1)}-${pad(day)}`);
  return candidates.sort((a, b) => Math.abs(daysUntil(a, fromYmd)) - Math.abs(daysUntil(b, fromYmd)))[0];
}

export function resolveUnderlyingKey(symbol: string): string {
  const parsed = parseContractSymbol(symbol);
  if (parsed.underlying.includes('GOLD')) return 'GOLDM';
  if (parsed.underlying.includes('CRUDE')) return 'CRUDEOILM';
  return parsed.underlying;
}

export function lotSizeForSymbol(symbol: string, fallback = 1, expiryYmd?: string | null): number {
  const parsed = parseContractSymbol(symbol);
  const key = resolveUnderlyingKey(symbol);
  if (key === 'NIFTY' || key === 'BANKNIFTY' || key === 'FINNIFTY') {
    return INDEX_LOT_SIZE[key];
  }
  if (key === 'GOLDM' || key === 'CRUDEOILM') return 10;
  if (isStockFoUnderlying(key) && parsed.kind !== 'EQUITY') {
    return stockFoLotSize(key, expiryYmd || parsed.expiryYmd);
  }
  return fallback;
}

export function freezeQtyForSymbol(symbol: string): number | null {
  const key = resolveUnderlyingKey(symbol);
  if (key === 'NIFTY' || key === 'BANKNIFTY' || key === 'FINNIFTY') {
    return INDEX_FREEZE_QTY[key];
  }
  return null;
}

export function isContractExpiryDay(symbol: string, today = getIstSnapshot().ymd): boolean {
  const parsed = parseContractSymbol(symbol);
  if (parsed.kind === 'EQUITY') return false;
  if (parsed.expiryYmd) return parsed.expiryYmd === today;
  const expiries = listExpiriesForUnderlying(resolveUnderlyingKey(symbol), today);
  return expiries[0]?.ymd === today;
}

export function getMarketSession(exchange: 'NSE' | 'MCX', now = new Date()): MarketSessionState {
  const ist = getIstSnapshot(now);
  const tradingDay = isNseTradingDay(ist.ymd);
  const openMin = exchange === 'MCX' ? 9 * 60 : 9 * 60 + 15;
  const closeMin = exchange === 'MCX' ? 23 * 60 + 30 : 15 * 60 + 30;
  const preOpenMin = exchange === 'NSE' ? 9 * 60 : 8 * 60 + 45;

  let status: MarketSessionState['status'] = 'CLOSED';
  if (tradingDay && ist.minutes >= openMin && ist.minutes < closeMin) status = 'OPEN';
  else if (tradingDay && ist.minutes >= preOpenMin && ist.minutes < openMin) status = 'PREOPEN';

  const hours =
    exchange === 'MCX' ? 'MCX 09:00–23:30 IST' : 'NSE 09:15–15:30 IST';
  const label =
    status === 'OPEN'
      ? `${exchange} OPEN · ${hours}`
      : status === 'PREOPEN'
        ? `${exchange} PRE-OPEN · ${hours}`
        : `${exchange} CLOSED · ${hours}`;

  return {
    exchange,
    status,
    label,
    istClock: ist.clock,
    istDate: ist.ymd,
    minutes: ist.minutes,
  };
}

export function misSquareOffDue(symbol: string, now = new Date()): boolean {
  const exchange =
    symbol.toUpperCase().includes('GOLD') || symbol.toUpperCase().includes('CRUDE') ? 'MCX' : 'NSE';
  const session = getMarketSession(exchange, now);
  if (!isNseTradingDay(session.istDate)) return false;
  const cutoff = exchange === 'MCX' ? 23 * 60 + 15 : 15 * 60 + 15;
  return session.minutes >= cutoff;
}

export function lotsFromQuantity(quantity: number, lotSize: number): number {
  return Math.max(1, Math.round(quantity / Math.max(1, lotSize)));
}
