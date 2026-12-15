import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { finalizePaidOrder } from '@/lib/commerce/orders';
import { fetchAndVerifyRazorpayPayment } from '@/lib/commerce/razorpay';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * Razorpay Server-to-Server Webhook (`payment.captured`, `order.paid`).
 * Guarantees paid orders still save to Supabase if a mobile UPI user closes checkout early.
 */
export async function POST(req: NextRequest) {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET?.trim();
  if (!webhookSecret) {
    return NextResponse.json(
      { error: 'RAZORPAY_WEBHOOK_SECRET is not configured' },
      { status: 503 }
    );
  }

  const signature = req.headers.get('x-razorpay-signature')?.trim();
  if (!signature) {
    return NextResponse.json({ error: 'Missing webhook signature' }, { status: 400 });
  }

  const rawBody = await req.text();
  const expected = crypto
    .createHmac('sha256', webhookSecret)
    .update(rawBody)
    .digest('hex');

  const expectedBuf = Buffer.from(expected, 'utf8');
  const providedBuf = Buffer.from(signature, 'utf8');
  const valid =
    expectedBuf.length === providedBuf.length &&
    crypto.timingSafeEqual(expectedBuf, providedBuf);

  if (!valid) {
    return NextResponse.json({ error: 'Invalid webhook signature' }, { status: 401 });
  }

  let event: any;
  try {
    event = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 });
  }

  const eventName = String(event?.event || '');
  if (eventName !== 'payment.captured' && eventName !== 'order.paid') {
    return NextResponse.json({ received: true, ignored: eventName });
  }

  const payment = event?.payload?.payment?.entity;
  const orderEntity = event?.payload?.order?.entity;
  const razorpayPaymentId = String(payment?.id || '');
  const razorpayOrderId = String(payment?.order_id || orderEntity?.id || '');

  if (!razorpayPaymentId || !razorpayOrderId) {
    return NextResponse.json({ error: 'Missing payment/order identifiers' }, { status: 400 });
  }

  const notes = { ...(orderEntity?.notes || {}), ...(payment?.notes || {}) };
  const verified = await fetchAndVerifyRazorpayPayment({
    razorpayOrderId,
    razorpayPaymentId,
    claimedProductId: typeof notes.productId === 'string' ? notes.productId : undefined,
  });

  if (!verified.ok) {
    return NextResponse.json(
      { received: true, rejected: true, reason: verified.error },
      { status: verified.status >= 500 ? 500 : 400 }
    );
  }

  const result = await finalizePaidOrder({
    razorpayOrderId,
    razorpayPaymentId,
    productId: verified.product.canonicalId,
    productName: verified.product.name,
    email:
      verified.email ||
      (typeof notes.customerEmail === 'string' && notes.customerEmail) ||
      (typeof payment?.email === 'string' && payment.email) ||
      undefined,
    phone:
      verified.phone ||
      (typeof notes.customerPhone === 'string' && notes.customerPhone) ||
      (typeof payment?.contact === 'string' && payment.contact) ||
      undefined,
    fallbackAmountRupees: verified.amountRupees,
  });

  return NextResponse.json({ received: true, ...result });
}
