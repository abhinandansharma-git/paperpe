import { EMAIL } from '@/lib/email/addresses';
import { sendTransactionalEmail } from '@/lib/email/resend';
import { brandedMessageEmail, purchaseEmail } from '@/lib/email/templates';
import { getProductCatalogEntry } from '@/lib/commerce/catalog.js';
import { buildVerifiedOrderInsert } from '@/lib/commerce/checkout.js';
import { getSupabaseAdmin } from '@/lib/firebase/server';

export interface FinalizePaidOrderParams {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  productId?: string;
  productName?: string;
  email?: string;
  phone?: string;
  userId?: string;
  fallbackAmountRupees?: number;
}

/**
 * Idempotently record a verified/captured Razorpay payment in Supabase `orders`,
 * email the buyer confirmation, and notify hello@paperpe.in for fulfillment.
 */
export async function finalizePaidOrder(params: FinalizePaidOrderParams) {
  const supabaseAdmin = getSupabaseAdmin();
  const paymentId = params.razorpayPaymentId.trim();
  const orderRef = params.razorpayOrderId.trim();

  const { data: existingOrder } = await supabaseAdmin
    .from('orders')
    .select('id, status')
    .eq('razorpay_payment_id', paymentId)
    .maybeSingle();

  if (existingOrder) {
    return {
      alreadyRecorded: true,
      orderId: existingOrder.id as string,
      orderSaved: true,
    };
  }

  const catalogProduct = params.productId ? getProductCatalogEntry(params.productId) : null;
  if (!catalogProduct) {
    throw new Error('Unknown or invalid catalog product for order');
  }
  const canonicalProductId = catalogProduct.canonicalId;

  const { data: product } = await supabaseAdmin
    .from('products')
    .select('id, name, price')
    .eq('slug', canonicalProductId)
    .maybeSingle();

  const resolvedAmount =
    typeof catalogProduct.price === 'number' && catalogProduct.price > 0
      ? catalogProduct.price
      : typeof product?.price === 'number' && product.price > 0
        ? product.price
        : 0;

  if (resolvedAmount <= 0) {
    throw new Error('Invalid resolved product amount for order');
  }

  const normalizedEmail = params.email?.trim().toLowerCase() || undefined;
  const normalizedPhone = params.phone?.trim() || undefined;

  let resolvedUserId = params.userId;
  if (!resolvedUserId && normalizedEmail) {
    const { data: profileMatch } = await supabaseAdmin
      .from('profiles')
      .select('id')
      .ilike('email', normalizedEmail)
      .maybeSingle();
    resolvedUserId = profileMatch?.id;
  }

  const { data: order, error: orderError } = await supabaseAdmin
    .from('orders')
    .insert(
      buildVerifiedOrderInsert({
        userId: resolvedUserId,
        productId: product?.id,
        amount: resolvedAmount,
        razorpayOrderId: orderRef,
        razorpayPaymentId: paymentId,
        email: normalizedEmail,
        phone: normalizedPhone,
      })
    )
    .select('id')
    .single();

  if (orderError) {
    console.error('Order save error:', orderError);
  }

  const resolvedProductName =
    product?.name || catalogProduct?.name || params.productName || 'PaperPe Indicator';

  if (normalizedEmail && process.env.RESEND_API_KEY) {
    try {
      const template = purchaseEmail({
        name: normalizedEmail.split('@')[0],
        productName: resolvedProductName,
        amount: resolvedAmount,
        orderId: order?.id || orderRef,
      });
      await sendTransactionalEmail({
        to: normalizedEmail,
        subject: template.subject,
        html: template.html,
      });
    } catch (emailErr) {
      console.error('Purchase email failed (non-critical):', emailErr);
    }

    // Internal order alert so founder sees every captured sale immediately
    try {
      const adminAlert = brandedMessageEmail({
        subject: `New Paid Order: ₹${resolvedAmount.toLocaleString('en-IN')} — ${resolvedProductName}`,
        message: [
          `Product: ${resolvedProductName} (${canonicalProductId || 'custom'})`,
          `Amount: ₹${resolvedAmount.toLocaleString('en-IN')}`,
          `Customer Email: ${normalizedEmail}`,
          `WhatsApp/Phone: ${normalizedPhone || 'Not provided'}`,
          `Razorpay Payment ID: ${paymentId}`,
          `Razorpay Order ID: ${orderRef}`,
          `Supabase Order ID: ${order?.id || 'INSERT_ERROR'}`,
          '',
          'Open Admin Queue: https://paperpe.in/admin',
        ].join('\n'),
        replyEmail: EMAIL.hello,
      });
      await sendTransactionalEmail({
        from: `PaperPe <${EMAIL.noreply}>`,
        to: EMAIL.hello,
        subject: `New Paid Order: ₹${resolvedAmount.toLocaleString('en-IN')} — ${resolvedProductName}`,
        html: adminAlert.html,
        replyTo: normalizedEmail,
      });
    } catch {
      // non-blocking admin alert
    }
  }

  return {
    alreadyRecorded: false,
    orderId: order?.id as string | undefined,
    orderSaved: !orderError && Boolean(order?.id),
  };
}
