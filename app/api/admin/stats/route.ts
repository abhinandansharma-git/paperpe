import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin, verifyAdminUser } from '@/lib/firebase/server';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const supabaseAdmin = getSupabaseAdmin();
  const authHeader = req.headers.get('authorization');
  if (!authHeader) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const user = await verifyAdminUser(req);
  if (!user) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const [
    { data: orders },
    { data: users },
    { data: products },
  ] = await Promise.all([
    supabaseAdmin.from('orders').select('*, product:products(name, slug, file_url), user:profiles(full_name, email, phone)').order('created_at', { ascending: false }),
    supabaseAdmin.from('profiles').select('*').order('created_at', { ascending: false }),
    supabaseAdmin.from('products').select('*').order('created_at', { ascending: false }),
  ]);

  const paidOrders = (orders || []).filter((o: any) => o.status === 'paid');
  const totalRevenue = paidOrders.reduce((sum: number, o: any) => sum + (o.amount || 0), 0);
  const pendingDeliveries = paidOrders.filter((o: any) => o.fulfillment_status !== 'delivered').length;

  return NextResponse.json({
    orders: orders || [],
    users: users || [],
    products: products || [],
    stats: {
      totalRevenue,
      totalOrders: paidOrders.length,
      totalUsers: (users || []).length,
      totalProducts: (products || []).length,
      pendingOrders: (orders || []).filter((o: any) => o.status === 'created').length,
      pendingDeliveries,
    }
  });
}
