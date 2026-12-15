import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { sendTransactionalEmail } from '@/lib/email/resend';
import { welcomeEmail, purchaseEmail, newsletterEmail, promoEmail } from '@/lib/email/templates';
import { verifyAdminUser } from '@/lib/firebase/server';

function timingSafeEqualString(a: string, b: string): boolean {
  const aBuf = Buffer.from(a, 'utf8');
  const bBuf = Buffer.from(b, 'utf8');
  if (aBuf.length !== bBuf.length) return false;
  return crypto.timingSafeEqual(aBuf, bBuf);
}

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get('authorization');
    const internalSecret = req.headers.get('x-internal-secret')?.trim();
    const expectedSecret = process.env.SUPABASE_SERVICE_ROLE_KEY?.replace(/[\uFEFF\r\n]/g, '').trim();

    if (internalSecret && expectedSecret && timingSafeEqualString(internalSecret, expectedSecret)) {
      // Trusted internal call — proceed
    } else if (authHeader) {
      const user = await verifyAdminUser(req);
      if (!user) {
        return NextResponse.json({ error: 'Forbidden — admin only' }, { status: 403 });
      }
    } else {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { type, to, data } = body;

    if (!type || !to) {
      return NextResponse.json({ error: 'Missing type or to' }, { status: 400 });
    }

    if (!process.env.RESEND_API_KEY) {
      console.warn('RESEND_API_KEY not set — skipping email');
      return NextResponse.json({ success: true, skipped: true });
    }

    let template;
    switch (type) {
      case 'welcome':
        template = welcomeEmail(data);
        break;
      case 'purchase':
        template = purchaseEmail(data);
        break;
      case 'newsletter':
        template = newsletterEmail(data);
        break;
      case 'promo':
        template = promoEmail(data);
        break;
      default:
        return NextResponse.json({ error: 'Unknown email type' }, { status: 400 });
    }

    const result = await sendTransactionalEmail({
      to,
      subject: template.subject,
      html: template.html,
    });

    return NextResponse.json({ success: true, id: result?.data?.id });
  } catch (error: any) {
    console.error('Email send error:', error);
    return NextResponse.json({ error: 'Failed to send email' }, { status: 500 });
  }
}
