import { NextRequest, NextResponse } from 'next/server';
import { sendTransactionalEmail } from '@/lib/email/resend';
import { passwordResetEmail } from '@/lib/email/templates';
import {
  generateFirebasePasswordResetLink,
  getSupabaseAdmin,
  hasFirebaseServiceAccount,
} from '@/lib/firebase/server';

export const dynamic = 'force-dynamic';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const rawEmail = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
    if (!rawEmail || !EMAIL_RE.test(rawEmail)) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
    }

    const supabaseAdmin = getSupabaseAdmin();
    const { data: profile, error: profileErr } = await supabaseAdmin
      .from('profiles')
      .select('id, email, full_name')
      .ilike('email', rawEmail)
      .maybeSingle();

    if (profileErr) {
      return NextResponse.json({ error: 'Account lookup failed.' }, { status: 500 });
    }

    if (!profile?.id) {
      return NextResponse.json(
        {
          code: 'paperpe/user-not-found',
          error: `No PaperPe account found for ${rawEmail}. Please sign up to create an account.`,
        },
        { status: 404 }
      );
    }

    if (!process.env.RESEND_API_KEY || !hasFirebaseServiceAccount()) {
      return NextResponse.json({
        ok: false,
        sentVia: 'firebase-fallback',
        reason: !process.env.RESEND_API_KEY
          ? 'RESEND_API_KEY is not configured.'
          : 'FIREBASE_SERVICE_ACCOUNT_KEY is not configured yet.',
      });
    }

    const appOrigin =
      process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, '') || req.nextUrl.origin || 'https://paperpe.in';

    const resetUrl = await generateFirebasePasswordResetLink(rawEmail, appOrigin);
    if (!resetUrl) {
      return NextResponse.json({
        ok: false,
        sentVia: 'firebase-fallback',
        reason: 'Could not generate Firebase reset token.',
      });
    }

    const tpl = passwordResetEmail({
      name: profile.full_name || rawEmail.split('@')[0],
      email: rawEmail,
      resetUrl,
    });

    const sent = await sendTransactionalEmail({
      to: rawEmail,
      subject: tpl.subject,
      html: tpl.html,
    });

    if (sent?.error) {
      return NextResponse.json(
        { error: sent.error.message || 'Resend failed to deliver password reset email.' },
        { status: 502 }
      );
    }

    return NextResponse.json({
      ok: true,
      sentVia: 'resend',
      id: sent?.data?.id || null,
    });
  } catch (err: any) {
    const msg = String(err?.message || '');
    if (msg.includes('EMAIL_NOT_FOUND')) {
      return NextResponse.json(
        {
          code: 'paperpe/user-not-found',
          error: 'No PaperPe account found for this email. Please sign up first.',
        },
        { status: 404 }
      );
    }
    return NextResponse.json({ error: msg || 'Password reset request failed.' }, { status: 500 });
  }
}
