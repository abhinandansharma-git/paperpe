import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin, verifyAdminUser } from '@/lib/firebase/server';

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
    .select('id, fulfillment_status, fulfilled_at')
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}
