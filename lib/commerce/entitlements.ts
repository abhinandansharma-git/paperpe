export const PREMIUM_PRODUCT_SLUG = 'premium-monthly';
export const PREMIUM_PRICE_INR = 399;
export const PREMIUM_ACCESS_DAYS = 35;
export const WIPEOUT_BALANCE_INR = 0;

export const PREMIUM_OFFER = {
  id: PREMIUM_PRODUCT_SLUG,
  name: 'PaperPe Premium',
  price: PREMIUM_PRICE_INR,
  interval: 'month' as const,
  blurb: 'Proper AI Coach diagnosis, weekly coach digest, and ₹10L refill after a wipeout.',
};

export const PINE_SCRIPT_SLUGS = [
  'aria-supreme',
  'oi-pulse',
  'fear-greed',
  'smart-sr',
  'complete-bundle',
] as const;

export interface DeskOrderLike {
  status?: string | null;
  amount?: number | null;
  created_at?: string | null;
  product?: { slug?: string | null; name?: string | null } | null;
  product_id?: string | null;
}

export interface PremiumProfileLike {
  premium_until?: string | null;
  premium_status?: string | null;
}

function isPaid(order: DeskOrderLike | null | undefined): boolean {
  return Boolean(order && String(order.status || '').toLowerCase() === 'paid');
}

export function isPremiumOrder(order: DeskOrderLike | null | undefined): boolean {
  if (!isPaid(order) || !order) return false;
  const slug = String(order.product?.slug || '').trim().toLowerCase();
  if (slug && slug !== PREMIUM_PRODUCT_SLUG) return false;
  if (slug === PREMIUM_PRODUCT_SLUG) return true;
  const name = String(order.product?.name || '').toLowerCase();
  if (name.includes('paperpe premium') || name.includes('premium monthly')) return true;
  return Number(order.amount || 0) === PREMIUM_PRICE_INR;
}

export function isPremiumOrderActive(order: DeskOrderLike, now = new Date()): boolean {
  if (!isPremiumOrder(order)) return false;
  if (!order.created_at) return true;
  const created = new Date(order.created_at).getTime();
  if (!Number.isFinite(created)) return true;
  return now.getTime() - created <= PREMIUM_ACCESS_DAYS * 24 * 60 * 60 * 1000;
}

export function hasPremiumAccess(
  orders: DeskOrderLike[] | null | undefined,
  profile?: PremiumProfileLike | null,
  now = new Date()
): boolean {
  const until = profile?.premium_until ? new Date(profile.premium_until).getTime() : NaN;
  if (Number.isFinite(until) && until > now.getTime()) return true;
  return Array.isArray(orders) && orders.some((order) => isPremiumOrderActive(order, now));
}

/** @deprecated Use hasPremiumAccess. Kept so older imports fail closed instead of unlocking on Pine Script buys. */
export function hasProDeskAccess(
  orders: DeskOrderLike[] | null | undefined,
  profile?: PremiumProfileLike | null
): boolean {
  return hasPremiumAccess(orders, profile);
}

export function orderUnlocksProDesk(order: DeskOrderLike | null | undefined): boolean {
  return isPremiumOrderActive(order || {});
}

export function isAccountWipedOut(virtualBalance: number, availableMargin?: number): boolean {
  if (Number(virtualBalance) <= WIPEOUT_BALANCE_INR) return true;
  if (typeof availableMargin === 'number' && availableMargin <= 0 && Number(virtualBalance) <= 1000) {
    return true;
  }
  return false;
}

export function canResetCapital(premium: boolean): boolean {
  return Boolean(premium);
}

export function istDayStartIso(now = new Date()): string {
  const ymd = now.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
  return `${ymd}T00:00:00+05:30`;
}
