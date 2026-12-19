import { NextRequest, NextResponse } from 'next/server';
import {
  FB_SESSION_COOKIE,
  extractAuthToken,
  getSupabaseAdmin,
  resolveSupabaseProfile,
  verifyFirebaseToken,
} from '@/lib/firebase/server';
import { canResetCapital, hasPremiumAccess, isAccountWipedOut } from '@/lib/commerce/entitlements';
import { DEFAULT_VIRTUAL_CAPITAL } from '@/lib/trading/instruments';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const token = extractAuthToken(req);
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const fbUser = await verifyFirebaseToken(token);
  if (!fbUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const profile = await resolveSupabaseProfile({
    uid: fbUser.uid,
    email: fbUser.email,
    fullName: fbUser.name,
  });

  const supabaseAdmin = getSupabaseAdmin();
  const [byUserRes, byEmailRes] = await Promise.all([
    supabaseAdmin
      .from('orders')
      .select('*, product:products(*)')
      .eq('user_id', profile.id)
      .order('created_at', { ascending: false }),
    fbUser.emailVerified
      ? supabaseAdmin
          .from('orders')
          .select('*, product:products(*)')
          .ilike('customer_email', fbUser.email)
          .order('created_at', { ascending: false })
      : Promise.resolve({ data: [] as any[] }),
  ]);

  const mergedOrderMap = new Map<string, any>();
  for (const row of [...(byUserRes.data || []), ...(byEmailRes.data || [])]) {
    if (row?.id && !mergedOrderMap.has(row.id)) {
      mergedOrderMap.set(row.id, row);
    }
  }
  const orders = Array.from(mergedOrderMap.values()).sort(
    (a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime()
  );

  const premium = hasPremiumAccess(orders || [], profile);
  const { data: account } = await supabaseAdmin
    .from('users')
    .select('virtual_balance')
    .eq('id', profile.id)
    .maybeSingle();
  const virtualBalance = Number(account?.virtual_balance ?? DEFAULT_VIRTUAL_CAPITAL);
  const wipedOut = isAccountWipedOut(virtualBalance);

  const res = NextResponse.json({
    user: {
      uid: fbUser.uid,
      email: fbUser.email,
      displayName: fbUser.name || profile.full_name || null,
    },
    profile,
    orders: orders || [],
    premium,
    deskPro: premium,
    wipedOut,
    canReset: canResetCapital(premium),
    virtualBalance,
  });

  res.cookies.set(FB_SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 3600,
    path: '/',
  });

  return res;
}

export async function PATCH(req: NextRequest) {
  const token = extractAuthToken(req);
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const fbUser = await verifyFirebaseToken(token);
  if (!fbUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json();
  const profile = await resolveSupabaseProfile({
    uid: fbUser.uid,
    email: fbUser.email,
    fullName: fbUser.name,
  });

  const supabaseAdmin = getSupabaseAdmin();
  const { data: updated, error } = await supabaseAdmin
    .from('profiles')
    .update({
      full_name: typeof body.full_name === 'string' ? body.full_name.trim() || null : profile.full_name,
      phone: typeof body.phone === 'string' ? body.phone.trim() || null : profile.phone,
    })
    .eq('id', profile.id)
    .select('*')
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ profile: updated });
}
