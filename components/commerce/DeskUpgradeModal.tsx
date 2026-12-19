'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Lock, X } from 'lucide-react';
import { PREMIUM_OFFER } from '@/lib/commerce/entitlements';
import { getFirebaseAuth } from '@/lib/firebase/client';

declare global {
  interface Window {
    Razorpay: any;
  }
}

interface DeskUpgradeModalProps {
  open: boolean;
  reason: string;
  userName?: string | null;
  userEmail?: string | null;
  onClose: () => void;
}

export default function DeskUpgradeModal({
  open,
  reason,
  userName,
  userEmail,
  onClose,
}: DeskUpgradeModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      setLoading(false);
      setError(null);
    }
  }, [open]);

  if (!open) return null;

  const loadRazorpay = (): Promise<boolean> =>
    new Promise((resolve) => {
      if (typeof window === 'undefined') {
        resolve(false);
        return;
      }
      if (window.Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      script.onload = () => resolve(Boolean(window.Razorpay));
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });

  const handlePay = async () => {
    setError(null);
    if (!userEmail) {
      window.location.assign('/login?redirect=/pricing');
      return;
    }
    setLoading(true);
    const loaded = await loadRazorpay();
    if (!loaded) {
      setError('Unable to load Razorpay Checkout. Disable ad-blockers and try again.');
      setLoading(false);
      return;
    }

    try {
      const res = await fetch('/api/payment/create-subscription', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: userEmail,
          name: (userName || userEmail.split('@')[0] || 'PaperPe Trader').slice(0, 80),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not start Premium checkout');

      const checkout = new window.Razorpay({
        key: data.keyId,
        subscription_id: data.subscriptionId,
        name: 'PaperPe',
        description: 'PaperPe Premium · ₹399/month',
        prefill: { name: userName || '', email: userEmail },
        theme: { color: '#CCFF00' },
        modal: { ondismiss: () => setLoading(false) },
        handler: async (response: any) => {
          try {
            const idToken = await getFirebaseAuth()?.currentUser?.getIdToken().catch(() => undefined);
            const verifyRes = await fetch('/api/payment/verify-subscription', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                ...(idToken ? { Authorization: `Bearer ${idToken}` } : {}),
              },
              body: JSON.stringify({
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_subscription_id: response.razorpay_subscription_id || data.subscriptionId,
                razorpay_signature: response.razorpay_signature,
                email: userEmail,
              }),
            });
            const verifyData = await verifyRes.json();
            if (verifyData.success) {
              window.location.assign('/trade?upgraded=1');
              return;
            }
            setError('Payment captured, but verification failed. Contact hello@paperpe.in with your payment ID.');
          } catch {
            setError('Network error verifying payment. Contact hello@paperpe.in if you were debited.');
          } finally {
            setLoading(false);
          }
        },
      });
      checkout.open();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Checkout failed');
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-4 sm:items-center">
      <div className="rh-surface-panel w-full max-w-lg p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#008f04] dark:text-[#CCFF00]">
              <Lock className="h-3.5 w-3.5" /> Premium required
            </p>
            <h2 className="rh-serif mt-2 text-3xl font-normal">PaperPe Premium · ₹399/month</h2>
          </div>
          <button type="button" onClick={onClose} className="rounded-full p-1 text-theme-muted hover:text-theme-ink">
            <X className="h-4 w-4" />
          </button>
        </div>
        <p className="mt-3 text-sm leading-6 text-theme-muted">{reason}</p>
        <div className="mt-4 rounded-2xl border border-[#0d0f0d] bg-[#0d0f0d] px-4 py-3 text-white dark:border-[#CCFF00] dark:bg-[#CCFF00]/10">
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm font-semibold">{PREMIUM_OFFER.name}</span>
            <span className="rh-mono text-sm font-semibold">₹{PREMIUM_OFFER.price}/month</span>
          </div>
          <p className="mt-1 text-xs text-white/70 dark:text-theme-muted">{PREMIUM_OFFER.blurb}</p>
        </div>
        {error && <p className="mt-3 text-xs font-medium text-[#e04400] dark:text-[#FF5000]">{error}</p>}
        <button
          type="button"
          disabled={loading}
          onClick={handlePay}
          className="rh-pill-dark mt-5 w-full py-3 text-sm font-semibold disabled:opacity-50"
        >
          {loading ? 'Opening checkout...' : userEmail ? 'Pay ₹399/month and unlock Premium' : 'Sign in to buy Premium'}
        </button>
        <Link href="/pricing" className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#008f04] hover:underline dark:text-[#CCFF00]">
          See Free vs Premium <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}
