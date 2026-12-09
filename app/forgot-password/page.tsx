'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  formatFirebaseAuthError,
  isFirebaseConfigured,
  sendFirebasePasswordReset,
} from '@/lib/firebase/client';
import { Mail, Loader2, CheckCircle, ArrowLeft, ArrowRight } from 'lucide-react';
import BrandLogo from '@/components/BrandLogo';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [noAccountEmail, setNoAccountEmail] = useState('');
  const [sentTo, setSentTo] = useState('');

  useEffect(() => {
    const qEmail = new URLSearchParams(window.location.search).get('email');
    if (qEmail) {
      setEmail(qEmail.trim());
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) {
      setError('Please enter your registered email address.');
      return;
    }
    if (!isFirebaseConfigured) {
      setError('Firebase Auth is not configured in .env.local yet.');
      return;
    }

    setLoading(true);
    setError('');
    setNoAccountEmail('');

    try {
      const apiRes = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail }),
      });
      const apiData = await apiRes.json().catch(() => ({}));

      if (apiRes.status === 404 || apiData?.code === 'paperpe/user-not-found') {
        setNoAccountEmail(cleanEmail);
        setError(
          apiData?.error || `No PaperPe account found for ${cleanEmail}. Please sign up to create an account.`
        );
        setLoading(false);
        return;
      }

      if (apiRes.ok && apiData?.sentVia === 'resend') {
        setSentTo(cleanEmail);
        return;
      }

      if (apiData?.sentVia === 'firebase-fallback') {
        await sendFirebasePasswordReset(cleanEmail);
        setSentTo(cleanEmail);
        return;
      }

      setError(apiData?.error || 'Could not send reset email. Please try again.');
    } catch (err: any) {
      if (err?.code === 'auth/user-not-found') {
        setNoAccountEmail(cleanEmail);
      }
      setError(formatFirebaseAuthError(err, 'Could not send reset email. Please try again.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-[calc(100vh-4.5rem)] lg:grid-cols-2">
      {/* Left Robinhood Obsidian Brand Panel */}
      <div className="hidden flex-col justify-between bg-[#000000] p-12 text-white lg:flex">
        <div>
          <BrandLogo forceDark size="lg" className="mb-8" />
          <p className="rh-kicker-neon">Password Recovery</p>
          <h2 className="rh-serif mt-5 max-w-md text-5xl font-normal leading-[1.03] text-white">
            Get back to your practice desk in seconds.
          </h2>
          <p className="mt-5 max-w-md text-base leading-7 text-neutral-400">
            Enter your registered email address and we&apos;ll send a secure Firebase password reset link straight to your inbox.
          </p>
        </div>

        <p className="text-sm text-neutral-400">
          Need extra help? Reach our support desk at{' '}
          <a href="mailto:hello@paperpe.in" className="text-[#CCFF00] underline">
            hello@paperpe.in
          </a>
          .
        </p>
      </div>

      {/* Right Reset Card */}
      <div className="flex items-center justify-center bg-theme-soft px-6 py-12 transition-colors">
        <div className="rh-surface-panel w-full max-w-md p-8">
          {sentTo ? (
            <div className="text-center">
              <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[#00C805]/15">
                <CheckCircle className="h-8 w-8 text-[#009E04] dark:text-[#CCFF00]" />
              </div>
              <h1 className="rh-serif text-3xl font-normal text-theme-ink">Reset link sent</h1>
              <p className="mt-3 text-sm leading-6 text-theme-muted">
                We sent a password reset link to <strong className="text-theme-ink">{sentTo}</strong>. Open the link in your Inbox (or Spam/Promotions folder) to choose a new password, then sign in.
              </p>

              <div className="mt-6 flex flex-col gap-3">
                <Link
                  href={`/login?email=${encodeURIComponent(sentTo)}`}
                  className="rh-pill-dark flex w-full items-center justify-center gap-2 py-3.5"
                >
                  Back to Log in <ArrowRight className="h-4 w-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setSentTo('');
                    setError('');
                  }}
                  className="rh-pill-outline-light w-full py-3 text-sm"
                >
                  Send again to {sentTo}
                </button>
              </div>
            </div>
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-theme-muted hover:text-theme-ink"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Back to Log in
              </Link>

              <h1 className="rh-serif mt-4 text-3xl font-normal text-theme-ink">Forgot your password?</h1>
              <p className="mt-1 text-sm text-theme-muted">
                Enter your registered email to receive a password reset link.
              </p>

              {error && (
                <div className="mt-5 rounded-2xl border border-[#FF5000]/30 bg-[#FF5000]/10 px-4 py-3 text-sm text-[#FF5000]">
                  <p>{error}</p>
                  {noAccountEmail && (
                    <Link
                      href={`/signup?email=${encodeURIComponent(noAccountEmail)}&reason=not-found`}
                      className="mt-2 inline-flex items-center gap-1 font-semibold underline"
                    >
                      Create free account for {noAccountEmail} <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  )}
                </div>
              )}

              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-theme-muted">
                    Registered Email
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-theme-muted" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      required
                      className="rh-input w-full rounded-xl py-3 pl-11 pr-4 text-sm"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="rh-pill-dark flex w-full items-center justify-center gap-2 py-3.5 disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> Sending reset link...
                    </>
                  ) : (
                    'Send password reset link'
                  )}
                </button>
              </form>

              <p className="mt-6 text-center text-xs leading-5 text-theme-muted">
                Signed up with Google originally? Setting a password via this reset link also lets you sign in with email &amp; password anytime.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
