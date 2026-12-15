export interface StoredPriceAlert {
  id: number;
  symbol: string;
  condition: 'above' | 'below';
  price: number;
  current: number;
  status: 'active' | 'triggered';
  triggeredAt?: string;
}

export const ALERTS_STORAGE_KEY = 'paperpe_price_alerts_v1';

export const DEFAULT_ALERTS: StoredPriceAlert[] = [
  { id: 1, symbol: 'NIFTY FUT', condition: 'above', price: 25000, current: 24350, status: 'active' },
  { id: 2, symbol: 'RELIANCE', condition: 'below', price: 1200, current: 1280, status: 'active' },
  { id: 3, symbol: 'BANKNIFTY FUT', condition: 'above', price: 53000, current: 52180, status: 'active' },
  { id: 4, symbol: 'GOLDM MCX FUT', condition: 'above', price: 80000, current: 78450, status: 'active' },
];

export function loadStoredAlerts(): StoredPriceAlert[] {
  if (typeof window === 'undefined') return DEFAULT_ALERTS;
  try {
    const raw = window.localStorage.getItem(ALERTS_STORAGE_KEY);
    if (!raw) return DEFAULT_ALERTS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_ALERTS;
  } catch {
    return DEFAULT_ALERTS;
  }
}

export function saveStoredAlerts(alerts: StoredPriceAlert[]) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ALERTS_STORAGE_KEY, JSON.stringify(alerts));
  } catch {
    // ignore storage errors safely
  }
}
