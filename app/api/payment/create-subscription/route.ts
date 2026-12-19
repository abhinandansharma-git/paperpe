import { NextRequest, NextResponse } from 'next/server';
import { createPremiumSubscription } from '@/lib/commerce/razorpay-subscriptions';

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length < 255;
}

function sanitize(str: string): string {
  return str.replace(/[<>&"']/g, '').trim().slice(0, 200);
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const name = typeof body.name === 'string' ? sanitize(body.name) : '';
    const phone = typeof body.phone === 'string' ? sanitize(body.phone).slice(0, 24) : '';

    if (!isValidEmail(email)) {
      return NextResponse.json({ error: 'Valid email required' }, { status: 400 });
    }
    if (name.length < 2) {
      return NextResponse.json({ error: 'Name required (min 2 chars)' }, { status: 400 });
    }

    const checkout = await createPremiumSubscription({ email, name, phone });
    return NextResponse.json(checkout);
  } catch (error) {
    console.error('Premium subscription error:', error);
    return NextResponse.json({ error: 'Failed to start Premium checkout. Please try again.' }, { status: 500 });
  }
}
