import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { createClient } from '@supabase/supabase-js';
import { sendTransactionalEmail } from '@/lib/email/resend';
import { purchaseEmail } from '@/lib/email/templates';
import { getProductCatalogEntry } from '@/lib/commerce/catalog.js';
import { buildVerifiedOrderInsert } from '@/lib/commerce/checkout.js';
import { resolveSupabaseProfile, verifyRequestUser } from '@/lib/firebase/server';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function getSupabaseAdmin() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}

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
      userId,
      amount,
    } = await req.json();

    const catalogProduct = getProductCatalogEntry(productId);
    const canonicalProductId = catalogProduct?.canonicalId || productId;

    // Verify signature
    const body = razorpay_order_id + '|' + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET!)
      .update(body)
      .digest('hex');

    if (expectedSignature !== razorpay_signature) {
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
      .select('id, name')
      .eq('slug', canonicalProductId)
      .single();

    const resolvedAmount = Number.isFinite(amount) && amount > 0
      ? amount
      : (catalogProduct?.price || 0);
    const normalizedEmail = typeof email === 'string'
      ? email.trim().toLowerCase()
      : undefined;
    const normalizedPhone = typeof phone === 'string'
      ? phone.trim()
      : undefined;

    let resolvedUserId: string | undefined =
      typeof userId === 'string' && UUID_RE.test(userId) ? userId : undefined;
    if (!resolvedUserId) {
      const fbUser = await verifyRequestUser(req);
      if (fbUser) {
        const profile = await resolveSupabaseProfile({
          uid: fbUser.uid,
          email: fbUser.email,
          fullName: fbUser.name,
        });
        resolvedUserId = profile?.id;
      }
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
