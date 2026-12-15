import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { finalizePaidOrder } from '@/lib/commerce/orders';
import { resolveSupabaseProfile, verifyRequestUser } from '@/lib/firebase/server';

export async function POST(req: NextRequest) {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      email,
      phone,
      productId,
      productName,
    } = await req.json();

    if (
      typeof razorpay_order_id !== 'string' ||
      typeof razorpay_payment_id !== 'string' ||
      typeof razorpay_signature !== 'string' ||
      !razorpay_order_id.trim() ||
      !razorpay_payment_id.trim() ||
      !razorpay_signature.trim()
    ) {
      return NextResponse.json({ error: 'Missing payment verification fields' }, { status: 400 });
    }

    const keySecret = process.env.RAZORPAY_KEY_SECRET?.replace(/[\uFEFF\r\n]/g, '').trim();
    if (!keySecret) {
      return NextResponse.json({ error: 'Payment secret unavailable' }, { status: 503 });
    }

    // Constant-time HMAC verification against Razorpay secret
    const body = `${razorpay_order_id.trim()}|${razorpay_payment_id.trim()}`;
    const expectedSignature = crypto
      .createHmac('sha256', keySecret)
      .update(body)
      .digest('hex');

    const expectedBuf = Buffer.from(expectedSignature, 'utf8');
    const providedBuf = Buffer.from(razorpay_signature.trim(), 'utf8');
    const signatureValid =
      expectedBuf.length === providedBuf.length &&
      crypto.timingSafeEqual(expectedBuf, providedBuf);

    if (!signatureValid) {
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
    }

    // Derive user ownership exclusively from verified Firebase auth token (with email profile fallback in finalizePaidOrder)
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

    const result = await finalizePaidOrder({
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
      productId: typeof productId === 'string' ? productId : undefined,
      productName: typeof productName === 'string' ? productName : undefined,
      email: typeof email === 'string' ? email : fbUser?.email,
      phone: typeof phone === 'string' ? phone : undefined,
      userId: resolvedUserId,
    });

    if (result.alreadyRecorded) {
      return NextResponse.json({
        success: true,
        message: 'Payment already verified.',
        paymentId: razorpay_payment_id,
        orderId: result.orderId,
      });
    }

    return NextResponse.json({
      success: true,
      orderSaved: result.orderSaved,
      message: 'Payment successful! Check your email and dashboard.',
      paymentId: razorpay_payment_id,
      orderId: result.orderId,
    });
  } catch (error) {
    console.error('Payment verify error:', error);
    return NextResponse.json({ error: 'Payment verification failed. Contact hello@paperpe.in' }, { status: 500 });
  }
}
