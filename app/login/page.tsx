'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  formatFirebaseAuthError,
  isFirebaseConfigured,
  signInWithEmail,
  signInWithGoogle,
  signOutFirebase,
  subscribeAuthState,
} from '@/lib/firebase/client';
import type { User as FirebaseUser } from 'firebase/auth';
import { Mail, Lock, Loader2, Check, ArrowRight } from 'lucide-react';
import BrandLogo from '@/components/BrandLogo';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState('');
  const [notFoundEmail, setNotFoundEmail] = useState('');
  const [notice, setNotice] = useState('');
  const [redirectPath, setRedirectPath] = useState('/dashboard');
  const [activeUser, setActiveUser] = useState<FirebaseUser | null>(null);
  const redirectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const redirect = params.get('redirect');
    if (redirect && redirect.startsWith('/')) {
      setRedirectPath(redirect);
    }
    const qEmail = params.get('email');
    if (qEmail) {
      setEmail(qEmail.trim());
    }
    const unsub = subscribeAuthState((u) => setActiveUser(u));
    return () => {
      unsub();
      if (redirectTimerRef.current) clearTimeout(redirectTimerRef.current);
    };
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFirebaseConfigured) {
      setError('Firebase Auth is not configured in .env.local yet.');
      return;
    }
    if (redirectTimerRef.current) clearTimeout(redirectTimerRef.current);
    const cleanEmail = email.trim().toLowerCase();
    setLoading(true);
    setError('');
    setNotFoundEmail('');
    setNotice('');

    try {
      await signInWithEmail(cleanEmail, password);
      router.push(redirectPath);
    } catch (err: any) {
      const isUserMissing = err?.code === 'paperpe/user-not-found' || err?.code === 'auth/user-not-found';
      if (isUserMissing) {
        setError(`No account found for ${cleanEmail}. Switching you to Sign up...`);
        setNotFoundEmail(cleanEmail);
        setLoading(false);
        const signupParams = new URLSearchParams({ email: cleanEmail, reason: 'not-found' });
        if (redirectPath !== '/dashboard') signupParams.set('redirect', redirectPath);
        redirectTimerRef.current = setTimeout(() => {
          router.push(`/signup?${signupParams.toString()}`);
        }, 700);
        return;
      }
      setError(formatFirebaseAuthError(err, 'Sign in failed. Check your email and password.'));
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    if (!isFirebaseConfigured) {
      setError('Firebase Auth is not configured in .env.local yet.');
      return;
    }
    setGoogleLoading(true);
    setError('');
    setNotFoundEmail('');
    setNotice('');
    try {
      await signInWithGoogle();
      router.push(redirectPath);
    } catch (err: any) {
      setError(formatFirebaseAuthError(err, 'Google sign-in failed. Please try again.'));
      setGoogleLoading(false);
    }
  };

  return (
    <div className="grid min-h-[calc(100vh-4.5rem)] lg:grid-cols-2">
      {/* Left Robinhood Obsidian Panel */}
      <div className="hidden flex-col justify-between bg-[#000000] p-12 text-white lg:flex">
        <div>
          <BrandLogo forceDark size="lg" className="mb-8" />
          <p className="rh-kicker-neon">PaperPe Account</p>
          <h2 className="rh-serif mt-5 max-w-md text-5xl font-normal leading-[1.03] text-white">
            Your ₹10 lakh practice desk awaits.
          </h2>
          <p className="mt-5 max-w-md text-base leading-7 text-neutral-400">
            Access your virtual book, TradingView indicator downloads, and performance journal in one clean workspace.
          </p>
        </div>

        <div className="space-y-3 text-sm text-neutral-300">
          <p className="flex items-center gap-2.5">
            <Check className="h-4 w-4 text-[#CCFF00]" /> Instant Google OAuth or email access
          </p>
          <p className="flex items-center gap-2.5">
            <Check className="h-4 w-4 text-[#CCFF00]" /> Zero KYC or broker linking required
          </p>
          <p className="flex items-center gap-2.5">
            <Check className="h-4 w-4 text-[#CCFF00]" /> Lifetime access to purchased Pine Scripts
          </p>
        </div>
      </div>

      {/* Right Auth Form */}
      <div className="flex items-center justify-center bg-theme-soft px-6 py-12 transition-colors">
        <div className="rh-surface-panel w-full max-w-md p-8">
          <h1 className="rh-serif text-3xl font-normal text-theme-ink">Log in to PaperPe</h1>
          <p className="mt-1 text-sm text-theme-muted">Welcome back — sign in to your account</p>

          {activeUser && !loading && !googleLoading && (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#00C805]/30 bg-[#00C805]/10 px-4 py-3 text-xs text-theme-ink">
              <span>
                Signed in as{' '}
                <strong>{activeUser.displayName || activeUser.email}</strong>
              </span>
              <div className="flex items-center gap-3">
                <Link
                  href={redirectPath}
                  className="font-semibold text-[#009E04] hover:underline dark:text-[#CCFF00]"
                >
                  Dashboard →
                </Link>
                <button
                  type="button"
                  onClick={() => signOutFirebase()}
                  className="font-semibold text-theme-muted hover:text-[#FF5000]"
                >
                  Sign out
                </button>
              </div>
            </div>
          )}

          {error && (
            <div className="mt-5 rounded-2xl border border-[#FF5000]/30 bg-[#FF5000]/10 px-4 py-3 text-sm text-[#FF5000]">
              <p>{error}</p>
              {notFoundEmail && (
                <Link
                  href={`/signup?email=${encodeURIComponent(notFoundEmail)}&reason=not-found`}
                  className="mt-2 inline-flex items-center gap-1 font-semibold underline"
                >
                  Create account for {notFoundEmail} now <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              )}
            </div>
          )}

          {notice && (
            <div className="mt-5 rounded-2xl border border-[#00C805]/30 bg-[#00C805]/10 px-4 py-3 text-sm text-[#009E04] dark:text-[#00C805]">
              {notice}
            </div>
          )}

          <button
            onClick={handleGoogleLogin}
            disabled={googleLoading}
            className="mt-6 flex w-full items-center justify-center gap-3 rounded-full border border-theme-border bg-theme-card py-3 text-sm font-semibold text-theme-ink transition-colors hover:bg-theme-soft"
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

          <form onSubmit={handleLogin} className="space-y-4">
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
                  placeholder="Enter your password"
                  required
                  className="rh-input w-full rounded-xl py-3 pl-11 pr-4 text-sm"
                />
              </div>
            </div>

            <div className="flex items-center justify-between text-xs">
              <label className="flex items-center gap-2 text-theme-muted">
                <input type="checkbox" className="rounded border-theme-border" />
                Remember me
              </label>
              <Link
                href={
                  email.trim()
                    ? `/forgot-password?email=${encodeURIComponent(email.trim())}`
                    : '/forgot-password'
                }
                className="font-semibold text-[#009E04] hover:underline dark:text-[#CCFF00]"
              >
                Forgot password?
              </Link>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="rh-pill-dark flex w-full items-center justify-center py-3.5 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Signing in...
                </>
              ) : (
                'Sign in'
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-theme-muted">
            Don&apos;t have an account?{' '}
            <Link href="/signup" className="font-semibold text-[#009E04] hover:underline dark:text-[#CCFF00]">
              Sign up free
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
