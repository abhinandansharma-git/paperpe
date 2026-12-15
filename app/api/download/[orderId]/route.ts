import { NextRequest, NextResponse } from 'next/server';
import { isStoragePath } from '@/lib/commerce/storage.js';
import {
  getSupabaseAdmin,
  resolveSupabaseProfile,
  verifyRequestUser,
} from '@/lib/firebase/server';

export const dynamic = 'force-dynamic';

export async function GET(
  req: NextRequest,
  { params }: { params: { orderId: string } }
) {
  try {
    const supabaseAdmin = getSupabaseAdmin();
    const { orderId } = params;

    const fbUser = await verifyRequestUser(req);
    let userId: string | null = null;
    if (fbUser) {
      const profile = await resolveSupabaseProfile({
        uid: fbUser.uid,
        email: fbUser.email,
        fullName: fbUser.name,
      });
      userId = profile?.id || null;
    }

    // Get order with product info
    const { data: order, error } = await supabaseAdmin
      .from('orders')
      .select('*, product:products(*)')
      .eq('id', orderId)
      .eq('status', 'paid')
      .single();

    if (error || !order) {
      return NextResponse.json({ error: 'Order not found or not paid' }, { status: 404 });
    }

    if (!fbUser || !userId) {
      return NextResponse.json({ error: 'Please sign in to download your purchase' }, { status: 401 });
    }

    const emailMatches =
      fbUser.emailVerified &&
      typeof order.customer_email === 'string' &&
      order.customer_email.trim().toLowerCase() === fbUser.email;

    if (order.user_id && order.user_id !== userId && !emailMatches) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    if (!order.user_id && !emailMatches) {
      return NextResponse.json({
        error: 'This order is not linked to an account yet. Contact hello@paperpe.in',
      }, { status: 409 });
    }

    // ── Check download count BEFORE issuing download URL ──
    const { count, error: countErr } = await supabaseAdmin
      .from('downloads')
      .select('*', { count: 'exact', head: true })
      .eq('order_id', orderId);

    if (countErr) {
      return NextResponse.json({ error: 'Unable to verify download quota' }, { status: 500 });
    }

    if ((count ?? 0) >= 10) {
      return NextResponse.json({
        error: 'Download limit exceeded (10 max). Contact hello@paperpe.in',
      }, { status: 429 });
    }

    // ── Log download with IP for audit trail (fail closed if logging fails) ──
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
    const { error: logErr } = await supabaseAdmin.from('downloads').insert({
      order_id: orderId,
      user_id: userId,
      ip_address: ip,
      user_agent: (req.headers.get('user-agent') || 'unknown').slice(0, 300),
    });

    if (logErr) {
      console.error('Download log failed:', logErr.message);
      return NextResponse.json({ error: 'Unable to record download' }, { status: 500 });
    }

    // If product has a file_url, sign storage paths or redirect to absolute URLs
    if (order.product?.file_url) {
      const fileUrl = order.product.file_url.trim();

      if (isStoragePath(fileUrl)) {
        const { data: signedUrlData, error: signedUrlError } = await supabaseAdmin.storage
          .from('products')
          .createSignedUrl(fileUrl, 60 * 10, { download: true });

        if (signedUrlError || !signedUrlData?.signedUrl) {
          console.error('Signed URL error:', signedUrlError);
          return NextResponse.json({
            error: 'Download file is not ready yet. Contact hello@paperpe.in',
          }, { status: 500 });
        }

        return NextResponse.redirect(signedUrlData.signedUrl);
      }

      return NextResponse.redirect(fileUrl);
    }

    return NextResponse.json({
      message: 'Direct download is not available yet. Your order is being handled manually. Contact hello@paperpe.in if you need help.',
      product: order.product?.name,
      orderId,
      fulfillmentStatus: order.fulfillment_status || 'pending',
      customerPhone: order.customer_phone || null,
    });
  } catch (error) {
    console.error('Download error:', error);
    return NextResponse.json({ error: 'Download failed' }, { status: 500 });
  }
}
