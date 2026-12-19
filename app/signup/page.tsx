'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  formatFirebaseAuthError,
  isFirebaseConfigured,
  signInWithFacebook,
  signInWithGoogle,
  signOutFirebase,
  signUpWithEmail,
} from '@/lib/firebase/client';
import { Mail, Lock, User, Loader2, CheckCircle, Check, ArrowRight } from 'lucide-react';
import ProfileSyncRetry from '@/components/ProfileSyncRetry';
import BrandLogo from '@/components/BrandLogo';
import OAuthButtons, { type OAuthProviderType } from '@/components/OAuthButtons';

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState<OAuthProviderType | null>(null);
  const [syncFailed, setSyncFailed] = useState(false);
  const [error, setError] = useState('');
  const [existsEmail, setExistsEmail] = useState('');
  const [switchedNotice, setSwitchedNotice] = useState('');
  const [redirectPath, setRedirectPath] = useState('/trade');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const qEmail = params.get('email');
    const reason = params.get('reason');
    const redirect = params.get('redirect') || params.get('next');
    if (redirect && /^\/(?![\\/])/.test(redirect)) {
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
      if (err?.code === 'paperpe/profile-sync') return setSyncFailed(true);
      if (err?.code === 'auth/email-already-in-use') {
        setExistsEmail(cleanEmail);
      }
      setError(formatFirebaseAuthError(err, 'Could not create account.'));
    } finally {
      setLoading(false);
    }
  };

  const handleOAuthSignup = async (provider: OAuthProviderType) => {
    if (!isFirebaseConfigured) {
      setError('Firebase Auth is not configured in .env.local yet.');
      return;
    }
    setOauthLoading(provider);
    setError('');
    setExistsEmail('');
    try {
      if (provider === 'facebook') {
        await signInWithFacebook();
      } else {
        await signInWithGoogle();
      }
      router.push(redirectPath);
    } catch (err: any) {
      if (err?.code === 'paperpe/profile-sync') return setSyncFailed(true);
      const label = provider === 'facebook' ? 'Facebook' : 'Google';
      setError(formatFirebaseAuthError(err, `${label} sign-in failed. Please try again.`));
      setOauthLoading(null);
    }
  };

  if (syncFailed) return <ProfileSyncRetry destination={redirectPath} />;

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
              Open paper desk <ArrowRight className="h-4 w-4" />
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
            Learn NSE index F&O, the full stock F&O list, and MCX GOLD, SILVER, CRUDEOIL, and NATURALGAS mechanics before committing real savings.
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
            <Check className="h-4 w-4 text-[#CCFF00]" /> Free full paper terminal · one ₹10L book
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

          <OAuthButtons loadingProvider={oauthLoading} disabled={loading} onSelect={handleOAuthSignup} />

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
              disabled={loading || Boolean(oauthLoading)}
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
