import { canonicalizeProductId, getProductCatalogEntry } from './catalog.js';

/**
 * @param {{
 *   response: Record<string, unknown>,
 *   email: string | undefined,
 *   phone?: string | undefined,
 *   productId: string,
 *   productName: string,
 *   userId: string | undefined,
 *   amount: number,
 * }} params
 */
export function buildPaymentVerifyPayload({
  response,
  email,
  phone = undefined,
  productId,
  productName,
  userId,
  amount,
}) {
  return {
    ...response,
    email,
    phone,
    productId: canonicalizeProductId(productId),
    productName,
    userId,
    amount,
  };
}

/**
 * @param {{
 *   userId: string | undefined,
 *   productId: string | null | undefined,
 *   amount: number,
 *   razorpayOrderId: string,
 *   razorpayPaymentId: string,
 *   email: string | undefined,
 *   phone?: string | undefined,
 * }} params
 */
export function buildVerifiedOrderInsert({
  userId,
  productId,
  amount,
  razorpayOrderId,
  razorpayPaymentId,
  email,
  phone = undefined,
}) {
  return {
    user_id: userId || null,
    product_id: productId || null,
    amount,
    razorpay_order_id: razorpayOrderId,
    razorpay_payment_id: razorpayPaymentId,
    status: 'paid',
    customer_email: email || null,
    customer_phone: phone || null,
    fulfillment_status: 'pending',
  };
}

/**
 * Validates an order + payment pair fetched from Razorpay's authoritative API
 * so a client cannot substitute a higher-tier productId after paying for a cheaper one.
 *
 * @param {{
 *   order: { id?: string, amount?: number, notes?: Record<string, unknown> } | null | undefined,
 *   payment: { id?: string, order_id?: string, status?: string, amount?: number, email?: string, contact?: string, notes?: Record<string, unknown> } | null | undefined,
 *   expectedOrderId: string,
 *   claimedProductId?: string,
 * }} params
 */
export function validateAuthoritativeRazorpayRecord({
  order,
  payment,
  expectedOrderId,
  claimedProductId,
}) {
  if (!order || order.id !== expectedOrderId) {
    return { ok: false, status: 400, error: 'Razorpay order mismatch' };
  }

  if (!payment || payment.order_id !== expectedOrderId) {
    return { ok: false, status: 400, error: 'Payment does not belong to this Razorpay order' };
  }

  if (payment.status !== 'captured' && payment.status !== 'authorized') {
    return { ok: false, status: 402, error: `Payment not completed (status: ${payment.status || 'unknown'})` };
  }

  const notes = {
    ...(order.notes || {}),
    ...(payment.notes || {}),
  };

  const product = getProductCatalogEntry(notes.productId);
  if (!product) {
    return { ok: false, status: 400, error: 'Order is missing a valid catalog product' };
  }

  const expectedPaise = product.price * 100;
  if (Number(order.amount) !== expectedPaise || Number(payment.amount) < expectedPaise) {
    return { ok: false, status: 403, error: 'Payment amount does not match catalog price' };
  }

  if (claimedProductId && canonicalizeProductId(claimedProductId) !== product.canonicalId) {
    return { ok: false, status: 403, error: 'Product mismatch for Razorpay order' };
  }

  const customerEmail =
    (typeof notes.customerEmail === 'string' && notes.customerEmail.trim().toLowerCase()) ||
    (typeof payment.email === 'string' && payment.email.trim().toLowerCase()) ||
    undefined;

  const customerPhone =
    (typeof notes.customerPhone === 'string' && notes.customerPhone.trim()) ||
    (typeof payment.contact === 'string' && payment.contact.trim()) ||
    undefined;

  return {
    ok: true,
    product,
    amountRupees: product.price,
    email: customerEmail,
    phone: customerPhone,
  };
}
