import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { finalizePaidOrder } from '@/lib/commerce/orders';
import { fetchSubscription } from '@/lib/commerce/razorpay-subscriptions';
import { PREMIUM_PRODUCT_SLUG } from '@/lib/commerce/entitlements';
import { resolveSupabaseProfile, verifyRequestUser } from '@/lib/firebase/server';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const paymentId = typeof body.razorpay_payment_id === 'string' ? body.razorpay_payment_id.trim() : '';
    const subscriptionId =
      typeof body.razorpay_subscription_id === 'string' ? body.razorpay_subscription_id.trim() : '';
    const signature = typeof body.razorpay_signature === 'string' ? body.razorpay_signature.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';

    if (!paymentId || !subscriptionId || !signature) {
      return NextResponse.json({ error: 'Missing subscription verification fields' }, { status: 400 });
    }

    const keySecret = process.env.RAZORPAY_KEY_SECRET?.replace(/[\uFEFF\r\n]/g, '').trim();
    if (!keySecret) {
      return NextResponse.json({ error: 'Payment secret unavailable' }, { status: 503 });
    }

    const expected = crypto
      .createHmac('sha256', keySecret)
      .update(`${paymentId}|${subscriptionId}`)
      .digest('hex');
    const expectedBuf = Buffer.from(expected, 'utf8');
    const providedBuf = Buffer.from(signature, 'utf8');
    const valid =
      expectedBuf.length === providedBuf.length && crypto.timingSafeEqual(expectedBuf, providedBuf);
    if (!valid) {
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
    }

    const subscription = await fetchSubscription(subscriptionId);
    const status = String(subscription?.status || '');
    if (!['authenticated', 'active', 'pending'].includes(status) && status !== 'completed') {
      return NextResponse.json({ error: `Subscription is ${status || 'not active'}` }, { status: 400 });
    }

    let resolvedUserId: string | undefined;
    const fbUser = await verifyRequestUser(req);
    if (fbUser) {
      const profile = await resolveSupabaseProfile({
        uid: fbUser.uid,
        email: fbUser.email,
        fullName: fbUser.name,
      });
      resolvedUserId = profile?.id;
    }

    const notes = (subscription?.notes || {}) as Record<string, unknown>;
    const result = await finalizePaidOrder({
      razorpayOrderId: subscriptionId,
      razorpayPaymentId: paymentId,
      productId: PREMIUM_PRODUCT_SLUG,
      productName: 'PaperPe Premium',
      email:
        (typeof notes.customerEmail === 'string' && notes.customerEmail) ||
        email ||
        (fbUser?.emailVerified ? fbUser.email : undefined),
      phone: typeof notes.customerPhone === 'string' ? notes.customerPhone : undefined,
      userId: resolvedUserId,
      fallbackAmountRupees: 399,
    });

    return NextResponse.json({
      success: true,
      orderSaved: result.orderSaved,
      paymentId,
      subscriptionId,
      orderId: result.orderId,
    });
  } catch (error) {
    console.error('Subscription verify error:', error);
    return NextResponse.json({ error: 'Premium verification failed. Contact hello@paperpe.in' }, { status: 500 });
  }
}
