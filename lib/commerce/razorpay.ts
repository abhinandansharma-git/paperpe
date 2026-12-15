import Razorpay from 'razorpay';
import { validateAuthoritativeRazorpayRecord } from './checkout.js';

export type AuthoritativeRazorpayResult =
  | {
      ok: true;
      product: { canonicalId: string; name: string; price: number };
      amountRupees: number;
      email?: string;
      phone?: string;
    }
  | {
      ok: false;
      status: number;
      error: string;
    };

export function getRazorpayCredentials() {
  const keyId = process.env.RAZORPAY_KEY_ID?.replace(/[\uFEFF\r\n]/g, '').trim();
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.replace(/[\uFEFF\r\n]/g, '').trim();
  if (!keyId || !keySecret) {
    return null;
  }
  return { keyId, keySecret };
}

export async function fetchAndVerifyRazorpayPayment(params: {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  claimedProductId?: string;
}): Promise<AuthoritativeRazorpayResult> {
  const creds = getRazorpayCredentials();
  if (!creds) {
    return {
      ok: false,
      status: 503,
      error: 'Payment gateway credentials not configured',
    };
  }

  const razorpay = new Razorpay({
    key_id: creds.keyId,
    key_secret: creds.keySecret,
  });

  const [order, payment] = await Promise.all([
    razorpay.orders.fetch(params.razorpayOrderId),
    razorpay.payments.fetch(params.razorpayPaymentId),
  ]);

  return validateAuthoritativeRazorpayRecord({
    order: order as any,
    payment: payment as any,
    expectedOrderId: params.razorpayOrderId,
    claimedProductId: params.claimedProductId,
  }) as AuthoritativeRazorpayResult;
}
