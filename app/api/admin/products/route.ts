import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin, verifyAdminUser } from '@/lib/firebase/server';

// CREATE product
export async function POST(req: NextRequest) {
  const supabaseAdmin = getSupabaseAdmin();
  const user = await verifyAdminUser(req);
  if (!user) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const body = await req.json();
  const { name, slug, description, price, original_price, is_active } = body;

  if (!name || !slug || !price) {
    return NextResponse.json({ error: 'name, slug, price required' }, { status: 400 });
  }

  const { data, error } = await supabaseAdmin
    .from('products')
    .insert({ name, slug, description: description || '', price, original_price: original_price || null, is_active: is_active ?? true })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data, { status: 201 });
}

// UPDATE product
export async function PUT(req: NextRequest) {
  const supabaseAdmin = getSupabaseAdmin();
  const user = await verifyAdminUser(req);
  if (!user) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const body = await req.json();
  const { id, ...updates } = body;

  if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 });

  const { data, error } = await supabaseAdmin
    .from('products')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

// DELETE product
export async function DELETE(req: NextRequest) {
  const supabaseAdmin = getSupabaseAdmin();
  const user = await verifyAdminUser(req);
  if (!user) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 });

  // Check if product has paid orders
  const { data: orders } = await supabaseAdmin
    .from('orders')
    .select('id')
    .eq('product_id', id)
    .eq('status', 'paid')
    .limit(1);

  if (orders && orders.length > 0) {
    return NextResponse.json({ error: 'Cannot delete product with paid orders. Deactivate it instead.' }, { status: 400 });
  }

  const { error } = await supabaseAdmin.from('products').delete().eq('id', id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
