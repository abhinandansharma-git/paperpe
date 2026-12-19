import { getSupabaseAdmin } from '@/lib/firebase/server';
import {
  PREMIUM_ACCESS_DAYS,
  PREMIUM_PRODUCT_SLUG,
  hasPremiumAccess,
  type DeskOrderLike,
} from '@/lib/commerce/entitlements';

export async function loadUserOrders(userId: string, email?: string | null): Promise<DeskOrderLike[]> {
  const supabaseAdmin = getSupabaseAdmin();
  const [byUserRes, byEmailRes] = await Promise.all([
    supabaseAdmin
      .from('orders')
      .select('status, amount, created_at, product_id, product:products(slug, name)')
      .eq('user_id', userId)
      .eq('status', 'paid'),
    email
      ? supabaseAdmin
          .from('orders')
          .select('status, amount, created_at, product_id, product:products(slug, name)')
          .ilike('customer_email', email)
          .eq('status', 'paid')
      : Promise.resolve({ data: [] as DeskOrderLike[] }),
  ]);

  const merged = [...(byUserRes.data || []), ...(byEmailRes.data || [])] as DeskOrderLike[];
  return merged;
}

export async function userHasPremium(userId: string, email?: string | null): Promise<boolean> {
  const orders = await loadUserOrders(userId, email);
  return hasPremiumAccess(orders);
}

export function premiumUntilFromNow(now = new Date()): string {
  return new Date(now.getTime() + PREMIUM_ACCESS_DAYS * 24 * 60 * 60 * 1000).toISOString();
}

export async function markPremiumOrderNotes(): Promise<string> {
  return PREMIUM_PRODUCT_SLUG;
}
