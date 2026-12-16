import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin, verifyAdminUser } from '@/lib/firebase/server';
import { ADMIN_FROM_OPTIONS, EMAIL } from '@/lib/email/addresses';
import { sendTransactionalEmail } from '@/lib/email/resend';
import { orderDeliveredEmail } from '@/lib/email/templates';

export async function PUT(req: NextRequest) {
  const supabaseAdmin = getSupabaseAdmin();
  const user = await verifyAdminUser(req);
  if (!user) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const body = await req.json();
  const { id, fulfillment_status } = body;

  if (!id || !fulfillment_status) {
    return NextResponse.json({ error: 'id and fulfillment_status required' }, { status: 400 });
  }

  if (!['pending', 'delivered'].includes(fulfillment_status)) {
    return NextResponse.json({ error: 'Invalid fulfillment status' }, { status: 400 });
  }

  const updates = {
    fulfillment_status,
    fulfilled_at: fulfillment_status === 'delivered' ? new Date().toISOString() : null,
  };

  const { data, error } = await supabaseAdmin
    .from('orders')
    .update(updates)
    .eq('id', id)
    .eq('status', 'paid')
    .select('id, fulfillment_status, fulfilled_at, customer_email, product:products(name)')
    .single();

  if (error) {
    console.error('Order fulfillment update failed:', error.message);
    return NextResponse.json({ error: 'Could not update order status' }, { status: 500 });
  }

  if (fulfillment_status === 'delivered' && data?.customer_email && process.env.RESEND_API_KEY) {
    try {
      const productName = (data as any)?.product?.name || 'PaperPe Indicator';
      const tpl = orderDeliveredEmail({
        name: String(data.customer_email).split('@')[0],
        productName,
        orderId: String(data.id),
      });
      await sendTransactionalEmail({
        from: ADMIN_FROM_OPTIONS.support,
        to: data.customer_email,
        subject: tpl.subject,
        html: tpl.html,
        replyTo: EMAIL.support,
      });
    } catch {
      // Non-critical — status already saved
    }
  }

  return NextResponse.json({
    id: data.id,
    fulfillment_status: data.fulfillment_status,
    fulfilled_at: data.fulfilled_at,
  });
}
