'use client';

import { useState } from 'react';
import Link from 'next/link';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { Mail, Lock, User, Loader2, CheckCircle, Check } from 'lucide-react';
import BrandLogo from '@/components/BrandLogo';

export default function SignupPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSupabaseConfigured) {
      setError('Supabase is not configured in .env.local yet.');
      return;
    }
    setLoading(true);
    setError('');

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: name },
      },
    });

    if (error) {
      setError(error.message);
      setLoading(false);
    } else {
      setSuccess(true);
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="flex min-h-[calc(100vh-4.5rem)] items-center justify-center bg-theme-soft px-6 py-12 transition-colors">
        <div className="rh-surface-panel w-full max-w-md p-10 text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[#00C805]/15">
            <CheckCircle className="h-8 w-8 text-[#009E04] dark:text-[#CCFF00]" />
          </div>
          <h1 className="rh-serif text-3xl font-normal text-theme-ink">Check your inbox</h1>
          <p className="mt-3 text-sm leading-6 text-theme-muted">
            We sent a confirmation link to <strong className="text-theme-ink">{email}</strong>. Click it to activate your practice book.
          </p>
          <Link href="/login" className="rh-pill-dark mt-6">
            Back to login
          </Link>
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

          {error && (
            <div className="mt-5 rounded-2xl border border-[#FF5000]/30 bg-[#FF5000]/10 px-4 py-3 text-sm text-[#FF5000]">
              {error}
            </div>
          )}

          <form onSubmit={handleSignup} className="mt-6 space-y-4">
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
