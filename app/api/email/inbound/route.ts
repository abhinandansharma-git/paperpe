import { NextRequest, NextResponse } from 'next/server';
import { FROM_TRANSACTIONAL, getResend } from '@/lib/email/resend';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const DEFAULT_FORWARD_TO = 'data.abhinandan73@gmail.com';

/**
 * Resend Inbound Webhook (`email.received`).
 * Verifies Svix signature via `RESEND_INBOUND_WEBHOOK_SECRET` and forwards
 * incoming mail for hello@, office@, support@, admin@, etc. to the founder Gmail.
 */
export async function POST(req: NextRequest) {
  const webhookSecret = process.env.RESEND_INBOUND_WEBHOOK_SECRET?.trim();
  if (!webhookSecret) {
    return NextResponse.json(
      { error: 'RESEND_INBOUND_WEBHOOK_SECRET is not configured' },
      { status: 503 }
    );
  }

  const resend = getResend();
  if (!resend) {
    return NextResponse.json({ error: 'RESEND_API_KEY is not configured' }, { status: 503 });
  }

  const rawBody = await req.text();
  const svixId = req.headers.get('svix-id')?.trim() || '';
  const svixTs = req.headers.get('svix-timestamp')?.trim() || '';
  const svixSig = req.headers.get('svix-signature')?.trim() || '';

  if (!svixId || !svixTs || !svixSig) {
    return NextResponse.json({ error: 'Missing Svix webhook headers' }, { status: 400 });
  }

  let event: any;
  try {
    event = resend.webhooks.verify({
      payload: rawBody,
      headers: {
        id: svixId,
        timestamp: svixTs,
        signature: svixSig,
      },
      webhookSecret,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || 'Invalid webhook signature' },
      { status: 401 }
    );
  }

  if (event?.type !== 'email.received') {
    return NextResponse.json({ received: true, ignored: String(event?.type || 'unknown') });
  }

  const data = event.data || {};
  const emailId = String(data.email_id || '').trim();
  const fromRaw = String(data.from || '').trim();
  const toList: string[] = Array.isArray(data.to) ? data.to.map(String) : [];

  if (!emailId) {
    return NextResponse.json({ error: 'Missing email_id in webhook event' }, { status: 400 });
  }

  // Never forward pure noreply mail or self-forwarded loops
  const forwardableRecipients = toList.filter((addr) => {
    const lower = addr.toLowerCase();
    return lower.includes('@paperpe.in') && !lower.startsWith('noreply@');
  });

  if (forwardableRecipients.length === 0) {
    return NextResponse.json({ received: true, skipped: 'noreply-only' });
  }

  if (fromRaw.toLowerCase().includes('noreply@paperpe.in')) {
    return NextResponse.json({ received: true, skipped: 'loop-guard' });
  }

  const forwardToRaw = process.env.INBOUND_FORWARD_TO?.trim() || DEFAULT_FORWARD_TO;
  const forwardTargets = forwardToRaw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  // Try Resend native passthrough forward first (preserves attachments & original content)
  const passthroughRes = await resend.emails.receiving.forward({
    emailId,
    to: forwardTargets,
    from: FROM_TRANSACTIONAL,
    passthrough: true,
  });

  if (!passthroughRes.error && passthroughRes.data?.id) {
    return NextResponse.json({
      received: true,
      forwardedId: passthroughRes.data.id,
      to: forwardTargets,
      recipientAlias: forwardableRecipients,
    });
  }

  // Fallback: fetch full body via Receiving API and re-send cleanly with replyTo
  const fullRes = await resend.emails.receiving.get(emailId);
  if (fullRes.error || !fullRes.data) {
    return NextResponse.json(
      { error: passthroughRes.error?.message || fullRes.error?.message || 'Failed to read/forward email' },
      { status: 502 }
    );
  }

  const msg = fullRes.data;
  const recipientLabel = forwardableRecipients.join(', ');
  const fallbackSend = await resend.emails.send({
    from: FROM_TRANSACTIONAL,
    to: forwardTargets,
    replyTo: msg.reply_to && msg.reply_to.length > 0 ? msg.reply_to : msg.from,
    subject: `[${recipientLabel}] ${msg.subject || '(no subject)'}`,
    html:
      msg.html ||
      `<pre style="font-family:sans-serif;white-space:pre-wrap;">${(msg.text || '').replace(/</g, '&lt;')}</pre>`,
    text: msg.text || undefined,
  });

  if (fallbackSend.error) {
    return NextResponse.json(
      { error: fallbackSend.error.message || 'Fallback forward failed' },
      { status: 502 }
    );
  }

  return NextResponse.json({
    received: true,
    forwardedId: fallbackSend.data?.id,
    to: forwardTargets,
    recipientAlias: forwardableRecipients,
    mode: 'fallback',
  });
}
