import { NextRequest, NextResponse } from 'next/server';
import {
  FB_SESSION_COOKIE,
  extractAuthToken,
  getSupabaseAdmin,
  resolveSupabaseProfile,
  verifyFirebaseToken,
} from '@/lib/firebase/server';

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
  const { data: orders } = await supabaseAdmin
    .from('orders')
    .select('*, product:products(*)')
    .or(`user_id.eq.${profile.id},customer_email.ilike.${fbUser.email}`)
    .order('created_at', { ascending: false });

  const res = NextResponse.json({
    user: {
      uid: fbUser.uid,
      email: fbUser.email,
      displayName: fbUser.name || profile.full_name || null,
    },
    profile,
    orders: orders || [],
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
