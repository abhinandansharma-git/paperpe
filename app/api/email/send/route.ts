import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { ADMIN_FROM_OPTIONS, EMAIL, type AdminFromKey } from '@/lib/email/addresses';
import { sendTransactionalEmail } from '@/lib/email/resend';
import {
  brandedMessageEmail,
  contestBadgeEmail,
  newsletterEmail,
  orderDeliveredEmail,
  paymentFailedEmail,
  promoEmail,
  purchaseEmail,
  supportTicketReplyEmail,
  waitlistConfirmationEmail,
  websiteUpdateEmail,
  welcomeEmail,
} from '@/lib/email/templates';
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
    const { type, to, data = {}, from } = body;

    if (!type || !to) {
      return NextResponse.json({ error: 'Missing type or to' }, { status: 400 });
    }

    if (!process.env.RESEND_API_KEY) {
      console.warn('RESEND_API_KEY not set — skipping email');
      return NextResponse.json({ success: true, skipped: true });
    }

    let template: { subject: string; html: string };
    let defaultFrom: AdminFromKey = 'noreply';
    switch (type) {
      case 'welcome':
        template = welcomeEmail(data);
        break;
      case 'purchase':
        template = purchaseEmail(data);
        defaultFrom = 'billing';
        break;
      case 'delivered':
        template = orderDeliveredEmail(data);
        defaultFrom = 'support';
        break;
      case 'paymentFailed':
        template = paymentFailedEmail(data);
        defaultFrom = 'billing';
        break;
      case 'waitlist':
        template = waitlistConfirmationEmail({ email: String(data?.email || to) });
        defaultFrom = 'hello';
        break;
      case 'support':
        template = supportTicketReplyEmail(data);
        defaultFrom = 'support';
        break;
      case 'contest':
        template = contestBadgeEmail(data);
        defaultFrom = 'hello';
        break;
      case 'newsletter':
        template = newsletterEmail(data);
        defaultFrom = 'hello';
        break;
      case 'promo':
        template = promoEmail(data);
        defaultFrom = 'hello';
        break;
      case 'websiteUpdate':
        template = websiteUpdateEmail(data);
        defaultFrom = 'hello';
        break;
      case 'custom':
        template = brandedMessageEmail({
          subject: String(data?.subject || 'Message from PaperPe'),
          message: String(data?.message || ''),
          replyEmail: from && from in EMAIL ? EMAIL[from as AdminFromKey] : EMAIL.support,
        });
        defaultFrom = 'hello';
        break;
      default:
        return NextResponse.json({ error: 'Unknown email type' }, { status: 400 });
    }

    const chosenKey: AdminFromKey =
      typeof from === 'string' && from in ADMIN_FROM_OPTIONS ? (from as AdminFromKey) : defaultFrom;
    const replyTarget =
      chosenKey === 'noreply' ? EMAIL.support : EMAIL[chosenKey];

    const result = await sendTransactionalEmail({
      from: ADMIN_FROM_OPTIONS[chosenKey],
      to,
      subject: template.subject,
      html: template.html,
      replyTo: replyTarget,
    });

    return NextResponse.json({ success: true, id: result?.data?.id, from: ADMIN_FROM_OPTIONS[chosenKey] });
  } catch (error: any) {
    console.error('Email send error:', error);
    return NextResponse.json({ error: 'Failed to send email' }, { status: 500 });
  }
}
