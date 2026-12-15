import { NextRequest, NextResponse } from 'next/server';
import {
  FB_SESSION_COOKIE,
  extractAuthToken,
  resolveSupabaseProfileWithMeta,
  verifyFirebaseToken,
} from '@/lib/firebase/server';
import { sendTransactionalEmail } from '@/lib/email/resend';
import { welcomeEmail } from '@/lib/email/templates';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const token = extractAuthToken(req);
  if (!token) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const fbUser = await verifyFirebaseToken(token);
  if (!fbUser) {
    return NextResponse.json({ error: 'Invalid Firebase token' }, { status: 401 });
  }

  let body: { fullName?: string; isNew?: boolean } = {};
  try {
    body = await req.json();
  } catch {
    body = {};
  }

  const fullName = body.fullName || fbUser.name || null;
  const { profile, createdNow } = await resolveSupabaseProfileWithMeta({
    uid: fbUser.uid,
    email: fbUser.email,
    fullName,
  });

  if (createdNow && process.env.RESEND_API_KEY) {
    try {
      const displayName = (fullName || fbUser.email.split('@')[0] || 'Trader').split(' ')[0];
      const tpl = welcomeEmail({ name: displayName });
      await sendTransactionalEmail({
        to: fbUser.email,
        subject: tpl.subject,
        html: tpl.html,
      });
    } catch {
      // non-critical
    }
  }

  const res = NextResponse.json({ profile });
  res.cookies.set(FB_SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 3600,
    path: '/',
  });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(FB_SESSION_COOKIE);
  return res;
}
