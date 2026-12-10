import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { sendTransactionalEmail } from '@/lib/email/resend';
import { purchaseEmail } from '@/lib/email/templates';
import { getProductCatalogEntry } from '@/lib/commerce/catalog.js';
import { buildVerifiedOrderInsert } from '@/lib/commerce/checkout.js';
import {
  getSupabaseAdmin,
  resolveSupabaseProfile,
  verifyRequestUser,
} from '@/lib/firebase/server';

export async function POST(req: NextRequest) {
  try {
    const supabaseAdmin = getSupabaseAdmin();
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

    if (!process.env.RAZORPAY_KEY_SECRET) {
      return NextResponse.json({ error: 'Payment secret unavailable' }, { status: 503 });
    }

    const catalogProduct = getProductCatalogEntry(productId);
    const canonicalProductId = catalogProduct?.canonicalId || productId;

    // Constant-time HMAC verification against Razorpay secret
    const body = `${razorpay_order_id}|${razorpay_payment_id}`;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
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

    const { data: existingOrder } = await supabaseAdmin
      .from('orders')
      .select('id')
      .eq('razorpay_payment_id', razorpay_payment_id)
      .maybeSingle();

    if (existingOrder) {
      return NextResponse.json({
        success: true,
        message: 'Payment already verified.',
        paymentId: razorpay_payment_id,
        orderId: existingOrder.id,
      });
    }

    // Find product in DB
    const { data: product } = await supabaseAdmin
      .from('products')
      .select('id, name, price')
      .eq('slug', canonicalProductId)
      .single();

    // Always resolve order amount from server-side catalog/DB, never trust client body amount
    const resolvedAmount =
      typeof catalogProduct?.price === 'number' && catalogProduct.price > 0
        ? catalogProduct.price
        : typeof product?.price === 'number'
          ? product.price
          : 0;
    const normalizedEmail = typeof email === 'string'
      ? email.trim().toLowerCase()
      : undefined;
    const normalizedPhone = typeof phone === 'string'
      ? phone.trim()
      : undefined;

    // Derive user ownership exclusively from verified Firebase auth token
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

    // Save order to DB
    const { data: order, error: orderError } = await supabaseAdmin
      .from('orders')
      .insert(buildVerifiedOrderInsert({
        userId: resolvedUserId,
        productId: product?.id,
        amount: resolvedAmount,
        razorpayOrderId: razorpay_order_id,
        razorpayPaymentId: razorpay_payment_id,
        email: normalizedEmail,
        phone: normalizedPhone,
      }))
      .select()
      .single();

    if (orderError) {
      console.error('Order save error:', orderError);
    }

    // Send purchase confirmation email
    if (normalizedEmail && process.env.RESEND_API_KEY) {
      try {
        const template = purchaseEmail({
          name: normalizedEmail.split('@')[0],
          productName: product?.name || catalogProduct?.name || productName,
          amount: resolvedAmount,
          orderId: order?.id || razorpay_order_id,
        });
        await sendTransactionalEmail({
          to: normalizedEmail,
          subject: template.subject,
          html: template.html,
        });
      } catch (emailErr) {
        console.error('Purchase email failed (non-critical):', emailErr);
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Payment successful! Check your email and dashboard.',
      paymentId: razorpay_payment_id,
      orderId: order?.id,
    });
  } catch (error) {
    console.error('Payment verify error:', error);
    // Never leak internal errors to client
    return NextResponse.json({ error: 'Payment verification failed. Contact hello@paperpe.in' }, { status: 500 });
  }
}
