import Razorpay from 'razorpay';
import { PREMIUM_PRICE_INR, PREMIUM_PRODUCT_SLUG } from '@/lib/commerce/entitlements';

function getKeys() {
  const keyId = process.env.RAZORPAY_KEY_ID?.replace(/[\uFEFF\r\n]/g, '').trim();
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.replace(/[\uFEFF\r\n]/g, '').trim();
  if (!keyId || !keySecret) return null;
  return { keyId, keySecret };
}

function client() {
  const keys = getKeys();
  if (!keys) return null;
  return {
    keys,
    razorpay: new Razorpay({ key_id: keys.keyId, key_secret: keys.keySecret }),
  };
}

let cachedPlanId: string | null = process.env.RAZORPAY_PREMIUM_PLAN_ID?.trim() || null;

export async function getOrCreatePremiumPlanId(): Promise<string> {
  if (cachedPlanId) return cachedPlanId;
  const ctx = client();
  if (!ctx) throw new Error('Payment not configured');

  const listed = await ctx.razorpay.plans.all({ count: 100 });
  const existing = (listed?.items || []).find((plan: any) => {
    const amount = Number(plan?.item?.amount || 0);
    const period = String(plan?.period || '');
    const name = String(plan?.item?.name || '');
    return amount === PREMIUM_PRICE_INR * 100 && period === 'monthly' && /paperpe premium/i.test(name);
  });
  if (existing?.id) {
    cachedPlanId = String(existing.id);
    return cachedPlanId;
  }

  const created = await ctx.razorpay.plans.create({
    period: 'monthly',
    interval: 1,
    item: {
      name: 'PaperPe Premium',
      amount: PREMIUM_PRICE_INR * 100,
      currency: 'INR',
      description: 'Monthly PaperPe Premium: AI Coach, digest, and ₹10L refill.',
    },
    notes: { productId: PREMIUM_PRODUCT_SLUG },
  });
  cachedPlanId = String(created.id);
  return cachedPlanId;
}

export async function createPremiumSubscription(params: {
  email: string;
  name: string;
  phone?: string;
}) {
  const ctx = client();
  if (!ctx) throw new Error('Payment not configured');
  const planId = await getOrCreatePremiumPlanId();
  const subscription = await ctx.razorpay.subscriptions.create({
    plan_id: planId,
    total_count: 120,
    quantity: 1,
    customer_notify: 1,
    notes: {
      productId: PREMIUM_PRODUCT_SLUG,
      productName: 'PaperPe Premium',
      customerEmail: params.email,
      customerName: params.name,
      ...(params.phone ? { customerPhone: params.phone } : {}),
    },
  });
  return {
    keyId: ctx.keys.keyId,
    planId,
    subscriptionId: String(subscription.id),
    amount: PREMIUM_PRICE_INR * 100,
    currency: 'INR',
    productId: PREMIUM_PRODUCT_SLUG,
    productName: 'PaperPe Premium',
  };
}

export async function fetchSubscription(subscriptionId: string) {
  const ctx = client();
  if (!ctx) throw new Error('Payment not configured');
  return ctx.razorpay.subscriptions.fetch(subscriptionId);
}
