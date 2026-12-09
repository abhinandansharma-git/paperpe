'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  confirmFirebasePasswordReset,
  formatFirebaseAuthError,
  isFirebaseConfigured,
  verifyFirebasePasswordResetCode,
} from '@/lib/firebase/client';
import { Lock, Loader2, CheckCircle, ArrowRight, AlertTriangle } from 'lucide-react';
import BrandLogo from '@/components/BrandLogo';

export default function ResetPasswordPage() {
  const router = useRouter();
  const [oobCode, setOobCode] = useState('');
  const [accountEmail, setAccountEmail] = useState('');
  const [verifying, setVerifying] = useState(true);
  const [invalidReason, setInvalidReason] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('oobCode') || '';
    const qEmail = params.get('email') || '';

    if (!code) {
      setInvalidReason('Missing password reset code. Please request a fresh link.');
      setVerifying(false);
      return;
    }

    setOobCode(code);
    verifyFirebasePasswordResetCode(code)
      .then((email) => {
        setAccountEmail(email || qEmail);
        setVerifying(false);
      })
      .catch((err) => {
        setInvalidReason(
          formatFirebaseAuthError(err, 'This password reset link has expired or has already been used.')
        );
        setVerifying(false);
      });
  }, []);

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFirebaseConfigured) {
      setError('Firebase Auth is not configured.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      await confirmFirebasePasswordReset(oobCode, password);
      setDone(true);
    } catch (err: any) {
      setError(formatFirebaseAuthError(err, 'Could not update password. Please request a new link.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid min-h-[calc(100vh-4.5rem)] lg:grid-cols-2">
      <div className="hidden flex-col justify-between bg-[#000000] p-12 text-white lg:flex">
        <div>
          <BrandLogo forceDark size="lg" className="mb-8" />
          <p className="rh-kicker-neon">Account Security</p>
          <h2 className="rh-serif mt-5 max-w-md text-5xl font-normal leading-[1.03] text-white">
            Choose a fresh password.
          </h2>
          <p className="mt-5 max-w-md text-base leading-7 text-neutral-400">
            Update your credentials cleanly and get right back into your ₹10 lakh virtual trading workspace.
          </p>
        </div>
        <p className="text-sm text-neutral-400">paperpe.in · Built for Indian Traders</p>
      </div>

      <div className="flex items-center justify-center bg-theme-soft px-6 py-12 transition-colors">
        <div className="rh-surface-panel w-full max-w-md p-8">
          {verifying ? (
            <div className="py-10 text-center">
              <Loader2 className="mx-auto h-8 w-8 animate-spin text-[#009E04] dark:text-[#CCFF00]" />
              <p className="mt-4 text-sm text-theme-muted">Verifying your reset link...</p>
            </div>
          ) : done ? (
            <div className="text-center">
              <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[#00C805]/15">
                <CheckCircle className="h-8 w-8 text-[#009E04] dark:text-[#CCFF00]" />
              </div>
              <h1 className="rh-serif text-3xl font-normal text-theme-ink">Password updated</h1>
              <p className="mt-3 text-sm leading-6 text-theme-muted">
                Your password{accountEmail ? ` for ${accountEmail}` : ''} has been changed. Sign in below to continue.
              </p>
              <button
                type="button"
                onClick={() =>
                  router.push(
                    accountEmail ? `/login?email=${encodeURIComponent(accountEmail)}` : '/login'
                  )
                }
                className="rh-pill-dark mt-6 flex w-full items-center justify-center gap-2 py-3.5"
              >
                Log in now <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          ) : invalidReason ? (
            <div className="text-center">
              <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[#FF5000]/15">
                <AlertTriangle className="h-8 w-8 text-[#FF5000]" />
              </div>
              <h1 className="rh-serif text-3xl font-normal text-theme-ink">Link expired or invalid</h1>
              <p className="mt-3 text-sm leading-6 text-theme-muted">{invalidReason}</p>
              <Link
                href="/forgot-password"
                className="rh-pill-dark mt-6 flex w-full items-center justify-center gap-2 py-3.5"
              >
                Request a new reset link <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <>
              <h1 className="rh-serif text-3xl font-normal text-theme-ink">Set a new password</h1>
              <p className="mt-1 text-sm text-theme-muted">
                {accountEmail ? (
                  <>
                    Updating password for <strong className="text-theme-ink">{accountEmail}</strong>
                  </>
                ) : (
                  'Enter your new password below.'
                )}
              </p>

              {error && (
                <div className="mt-5 rounded-2xl border border-[#FF5000]/30 bg-[#FF5000]/10 px-4 py-3 text-sm text-[#FF5000]">
                  {error}
                </div>
              )}

              <form onSubmit={handleReset} className="mt-6 space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-theme-muted">
                    New Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-theme-muted" />
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Min 6 characters"
                      required
                      minLength={6}
                      className="rh-input w-full rounded-xl py-3 pl-11 pr-4 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-theme-muted">
                    Confirm New Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-theme-muted" />
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter password"
                      required
                      minLength={6}
                      className="rh-input w-full rounded-xl py-3 pl-11 pr-4 text-sm"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={saving}
                  className="rh-pill-dark flex w-full items-center justify-center gap-2 py-3.5 disabled:opacity-50"
                >
                  {saving ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> Updating password...
                    </>
                  ) : (
                    'Update password'
                  )}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
