'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  formatFirebaseAuthError,
  isFirebaseConfigured,
  signInWithGoogle,
  signOutFirebase,
  signUpWithEmail,
} from '@/lib/firebase/client';
import { Mail, Lock, User, Loader2, CheckCircle, Check, ArrowRight } from 'lucide-react';
import BrandLogo from '@/components/BrandLogo';

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState('');
  const [existsEmail, setExistsEmail] = useState('');
  const [switchedNotice, setSwitchedNotice] = useState('');
  const [redirectPath, setRedirectPath] = useState('/dashboard');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const qEmail = params.get('email');
    const reason = params.get('reason');
    const redirect = params.get('redirect');
    if (redirect && redirect.startsWith('/')) {
      setRedirectPath(redirect);
    }
    if (qEmail) {
      const clean = qEmail.trim();
      setEmail(clean);
      if (reason === 'not-found') {
        setSwitchedNotice(
          `No account exists for ${clean} yet. We switched you to Sign up — create your free account below.`
        );
      }
    }
  }, []);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFirebaseConfigured) {
      setError('Firebase Auth is not configured in .env.local yet.');
      return;
    }
    const cleanEmail = email.trim().toLowerCase();
    setLoading(true);
    setError('');
    setExistsEmail('');

    try {
      await signUpWithEmail(name, cleanEmail, password);
      setSuccess(true);
    } catch (err: any) {
      if (err?.code === 'auth/email-already-in-use') {
        setExistsEmail(cleanEmail);
      }
      setError(formatFirebaseAuthError(err, 'Could not create account.'));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignup = async () => {
    if (!isFirebaseConfigured) {
      setError('Firebase Auth is not configured in .env.local yet.');
      return;
    }
    setGoogleLoading(true);
    setError('');
    setExistsEmail('');
    try {
      await signInWithGoogle();
      router.push(redirectPath);
    } catch (err: any) {
      setError(formatFirebaseAuthError(err, 'Google sign-in failed. Please try again.'));
      setGoogleLoading(false);
    }
  };

  if (success) {
    return (
      <div className="flex min-h-[calc(100vh-4.5rem)] items-center justify-center bg-theme-soft px-6 py-12 transition-colors">
        <div className="rh-surface-panel w-full max-w-md p-10 text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[#00C805]/15">
            <CheckCircle className="h-8 w-8 text-[#009E04] dark:text-[#CCFF00]" />
          </div>
          <h1 className="rh-serif text-3xl font-normal text-theme-ink">Account created</h1>
          <p className="mt-3 text-sm leading-6 text-theme-muted">
            Welcome to PaperPe, <strong className="text-theme-ink">{name || email}</strong>! Your ₹10,00,000 practice account is live. We also sent a verification email to <strong className="text-theme-ink">{email}</strong>.
          </p>
          <div className="mt-6 flex flex-col gap-3">
            <Link
              href={redirectPath}
              className="rh-pill-dark flex w-full items-center justify-center gap-2 py-3.5"
            >
              Continue to Dashboard <ArrowRight className="h-4 w-4" />
            </Link>
            <button
              type="button"
              onClick={async () => {
                await signOutFirebase();
                router.push(`/login?email=${encodeURIComponent(email.trim())}`);
              }}
              className="rh-pill-outline-light w-full py-3 text-sm"
            >
              Sign out &amp; test Log in
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="grid min-h-[calc(100vh-4.5rem)] lg:grid-cols-2">
      {/* Left Robinhood Obsidian Brand Panel */}
      <div className="hidden flex-col justify-between bg-[#000000] p-12 text-white lg:flex">
        <div>
          <BrandLogo forceDark size="lg" className="mb-8" />
          <p className="rh-kicker-neon">Free Practice Account</p>
          <h2 className="rh-serif mt-5 max-w-md text-5xl font-normal leading-[1.03] text-white">
            Start with ₹10,00,000 virtual capital today.
          </h2>
          <p className="mt-5 max-w-md text-base leading-7 text-neutral-400">
            Learn NIFTY, BANKNIFTY, GOLDM, and CRUDEOILM mechanics before committing real savings.
          </p>
        </div>

        <div className="space-y-3 text-sm text-neutral-300">
          <p className="flex items-center gap-2.5">
            <Check className="h-4 w-4 text-[#CCFF00]" /> ₹10L practice book activated immediately
          </p>
          <p className="flex items-center gap-2.5">
            <Check className="h-4 w-4 text-[#CCFF00]" /> No PAN, Aadhaar, or demat linking required
          </p>
          <p className="flex items-center gap-2.5">
            <Check className="h-4 w-4 text-[#CCFF00]" /> Free forever for simulation &amp; calculators
          </p>
        </div>
      </div>

      {/* Right Signup Card */}
      <div className="flex items-center justify-center bg-theme-soft px-6 py-12 transition-colors">
        <div className="rh-surface-panel w-full max-w-md p-8">
          <h1 className="rh-serif text-3xl font-normal text-theme-ink">Create your account</h1>
          <p className="mt-1 text-sm text-theme-muted">Start practicing Indian markets risk-free</p>

          {switchedNotice && (
            <div className="mt-5 rounded-2xl border border-[#FF5000]/30 bg-[#FF5000]/10 px-4 py-3 text-sm text-[#FF5000]">
              <p>{switchedNotice}</p>
              <Link href="/login" className="mt-1.5 inline-block text-xs font-semibold underline">
                Typed the wrong email? Back to Log in
              </Link>
            </div>
          )}

          {error && (
            <div className="mt-5 rounded-2xl border border-[#FF5000]/30 bg-[#FF5000]/10 px-4 py-3 text-sm text-[#FF5000]">
              <p>{error}</p>
              {existsEmail && (
                <Link
                  href={`/login?email=${encodeURIComponent(existsEmail)}`}
                  className="mt-2 inline-flex items-center gap-1 font-semibold underline"
                >
                  Log in with {existsEmail} <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={handleGoogleSignup}
            disabled={googleLoading}
            className="mt-6 flex w-full items-center justify-center gap-3 rounded-full border border-theme-border bg-theme-card py-3 text-sm font-semibold text-theme-ink transition-colors hover:bg-theme-soft disabled:opacity-60"
          >
            {googleLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <svg className="h-4 w-4" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
            )}
            Continue with Google
          </button>

          <div className="my-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-theme-border" />
            <span className="text-xs text-theme-muted">or</span>
            <div className="h-px flex-1 bg-theme-border" />
          </div>

          <form onSubmit={handleSignup} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-theme-muted">
                Full Name
              </label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-theme-muted" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Aarav Sharma"
                  required
                  className="rh-input w-full rounded-xl py-3 pl-11 pr-4 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-theme-muted">
                Email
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

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-theme-muted">
                Password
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

            <button
              type="submit"
              disabled={loading}
              className="rh-pill-dark flex w-full items-center justify-center py-3.5 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Creating account...
                </>
              ) : (
                'Create free account'
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-theme-muted">
            Already have an account?{' '}
            <Link href="/login" className="font-semibold text-[#009E04] hover:underline dark:text-[#CCFF00]">
              Sign in
            </Link>
          </p>

          <p className="mt-4 text-center text-xs text-theme-muted">
            By signing up, you agree to our{' '}
            <Link href="/legal/terms" className="underline hover:text-theme-ink">
              Terms
            </Link>{' '}
            and{' '}
            <Link href="/legal/privacy" className="underline hover:text-theme-ink">
              Privacy Policy
            </Link>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
