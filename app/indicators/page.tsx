'use client';

import { useState, useEffect, useRef } from 'react';
import JsonLd from '@/components/JsonLd';
import { buildFaqSchema } from '@/lib/seo/schemas';
import Link from 'next/link';
import { Check, Zap, Target, Shield, X, LogIn, UserPlus, ArrowUpRight, Sparkles } from 'lucide-react';
import {
  formatFirebaseAuthError,
  getFirebaseAuth,
  signInWithFacebook,
  signInWithGoogle,
  subscribeAuthState,
  syncFirebaseSession,
} from '@/lib/firebase/client';
import { buildPaymentVerifyPayload } from '@/lib/commerce/checkout.js';
import OAuthButtons, { type OAuthProviderType } from '@/components/OAuthButtons';

declare global {
  interface Window {
    Razorpay: any;
  }
}

const indicatorFaqs = [
  {
    q: 'How do I receive my indicator?',
    a: 'After purchase, our team delivers your access manually on WhatsApp or email. Your dashboard shows the live delivery status, and direct downloads appear there once file access is enabled.',
  },
  {
    q: 'Do I need TradingView Premium?',
    a: 'You can use PaperPe indicators on a free TradingView account. Your TradingView plan determines how many indicators you can display together.',
  },
  {
    q: 'Can I use it across multiple devices?',
    a: 'Yes. Once added to your TradingView account, it syncs across desktop web, mobile, and tablet.',
  },
  {
    q: 'Is there a refund policy?',
    a: 'Because digital Pine Script access cannot be returned once delivered, sales are final by default except for duplicate or undelivered orders. See our refund policy page for full details.',
  },
];

const indicators = [
  {
    id: 'aria-supreme',
    name: 'ARIA SUPREME',
    tagline: 'The Complete Trading System',
    price: 2999,
    originalPrice: 5999,
    badge: 'FLAGSHIP',
    description:
      'Our most powerful indicator combining 7 professional modules into one. Get clear buy/sell signals, trend detection, smart money tracking, and regime identification — all calibrated for Indian markets.',
    features: [
      'Score-based signals (0-100) for clear decisions',
      'Multi-timeframe trend alignment',
      'Smart money flow detection',
      'Market regime identification (trending/ranging)',
      'India session awareness (9:15 AM - 3:30 PM)',
      'Support/Resistance auto-detection',
      'Works on NIFTY, BANKNIFTY, stocks, MCX',
    ],
    highlight: true,
  },
  {
    id: 'oi-pulse',
    name: 'OI Pulse',
    tagline: 'Open Interest Intelligence',
    price: 999,
    originalPrice: 1999,
    badge: 'POPULAR',
    description:
      'Track smart money through Open Interest changes. Know when institutions are building positions and in which direction.',
    features: [
      'Intraday OI change tracking',
      'Put-Call ratio analysis',
      'Max pain calculation',
      'Institutional position detection',
      'OI-based support/resistance',
    ],
    highlight: false,
  },
  {
    id: 'fear-greed',
    name: 'Fear & Greed Meter',
    tagline: 'Market Sentiment Gauge',
    price: 499,
    originalPrice: 999,
    badge: 'STARTER',
    description:
      'Visual fear and greed indicator for timing entries. Buy when others are fearful, sell when greedy.',
    features: [
      'Session sentiment scoring',
      'Historical sentiment overlay',
      'Extreme fear/greed alerts',
      'Works on any timeframe',
    ],
    highlight: false,
  },
  {
    id: 'smart-sr',
    name: 'Smart S/R',
    tagline: 'Intelligent Support & Resistance',
    price: 999,
    originalPrice: 1999,
    badge: 'ESSENTIAL',
    description:
      'Auto-detect key support and resistance levels that actually matter. No more guessing where to place stops and targets.',
    features: [
      'Auto-detected key levels',
      'Strength scoring for each level',
      'Dynamic updates as price moves',
      'Works on all instruments',
    ],
    highlight: false,
  },
];

const bundle = {
  id: 'complete-bundle',
  name: 'Complete Bundle',
  price: 3999,
  originalPrice: 8996,
  includes: ['ARIA SUPREME', 'OI Pulse', 'Fear & Greed Meter', 'Smart S/R'],
  savings: 4997,
};

const PENDING_PRODUCT_STORAGE_KEY = 'paperpe:pending-product';
const SUPPORT_EMAIL = 'hello@paperpe.in';

export default function IndicatorsPage() {
  const [showModal, setShowModal] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<{ id: string; name: string; price: number } | null>(null);
  const [formData, setFormData] = useState({ name: '', email: '', phone: '' });
  const [loading, setLoading] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [user, setUser] = useState<any>(null);
  const [authError, setAuthError] = useState('');
  const signingIn = useRef(false);
  const selectedProductRef = useRef(selectedProduct);
  selectedProductRef.current = selectedProduct;

  const syncCheckoutToUser = (nextUser: any, product: { id: string; name: string; price: number } | null) => {
    if (!nextUser || !product) return;

    setSelectedProduct(product);
    setShowAuthModal(false);
    setFormData((current) => ({
      ...current,
      name: nextUser.displayName || current.name,
      email: nextUser.email || current.email,
    }));
    setShowModal(true);
  };

  const restorePendingCheckout = (nextUser: any) => {
    if (!nextUser || typeof window === 'undefined') return false;

    const pendingProduct = window.sessionStorage.getItem(PENDING_PRODUCT_STORAGE_KEY);
    if (!pendingProduct) return false;

    try {
      const parsedProduct = JSON.parse(pendingProduct);
      window.sessionStorage.removeItem(PENDING_PRODUCT_STORAGE_KEY);
      syncCheckoutToUser(nextUser, parsedProduct);
      return true;
    } catch {
      window.sessionStorage.removeItem(PENDING_PRODUCT_STORAGE_KEY);
      return false;
    }
  };

  useEffect(() => {
    const unsub = subscribeAuthState(async (fbUser) => {
      // The popup handler syncs the session and restores checkout itself.
      if (signingIn.current) return;
      if (fbUser) {
        try {
          await syncFirebaseSession(fbUser);
        } catch (err) {
          setUser(null);
          setAuthError(formatFirebaseAuthError(err));
          if (window.sessionStorage.getItem(PENDING_PRODUCT_STORAGE_KEY)) setShowAuthModal(true);
          return;
        }
      }
      setUser(fbUser);
      if (restorePendingCheckout(fbUser)) return;
      if (fbUser && selectedProductRef.current) {
        syncCheckoutToUser(fbUser, selectedProductRef.current);
      }
    });
    return () => unsub();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadRazorpay = (): Promise<boolean> => {
    return new Promise((resolve) => {
      if (typeof window === 'undefined') {
        resolve(false);
        return;
      }
      if (window.Razorpay) {
        resolve(true);
        return;
      }
      const existing = document.querySelector<HTMLScriptElement>('script[data-razorpay-checkout="true"]');
      if (existing) existing.remove();

      let settled = false;
      const timer = window.setTimeout(() => {
        if (!settled) {
          settled = true;
          resolve(Boolean(window.Razorpay));
        }
      }, 10000);

      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      script.dataset.razorpayCheckout = 'true';
      script.onload = () => {
        window.clearTimeout(timer);
        if (!settled) {
          settled = true;
          resolve(Boolean(window.Razorpay));
        }
      };
      script.onerror = () => {
        window.clearTimeout(timer);
        script.remove();
        if (!settled) {
          settled = true;
          resolve(false);
        }
      };
      document.body.appendChild(script);
    });
  };

  const handleBuyClick = async (product: { id: string; name: string; price: number }) => {
    setSelectedProduct(product);
    const currentUser = user;
    if (!currentUser?.email?.trim()) {
      if (!getFirebaseAuth()?.currentUser) setAuthError('');
      if (typeof window !== 'undefined') {
        window.sessionStorage.setItem(PENDING_PRODUCT_STORAGE_KEY, JSON.stringify(product));
      }
      setShowAuthModal(true);
      return;
    }
    syncCheckoutToUser(currentUser, product);
  };

  const [oauthLoading, setOauthLoading] = useState<OAuthProviderType | null>(null);

  const handleOAuthLogin = async (provider: OAuthProviderType) => {
    setOauthLoading(provider);
    signingIn.current = true;
    setAuthError('');
    try {
      const fbUser = provider === 'facebook' ? await signInWithFacebook() : await signInWithGoogle();
      setUser(fbUser);
      if (!restorePendingCheckout(fbUser) && selectedProduct) {
        syncCheckoutToUser(fbUser, selectedProduct);
      }
    } catch (err: any) {
      const label = provider === 'facebook' ? 'Facebook' : 'Google';
      setAuthError(formatFirebaseAuthError(err, `${label} sign-in failed. Please try again.`));
    } finally {
      setOauthLoading(null);
      signingIn.current = false;
    }
  };

  const handlePayment = async () => {
    setCheckoutError(null);
    if (!formData.name.trim() || !formData.email.trim()) {
      setCheckoutError('Please enter your full name and email address.');
      return;
    }
    const cleanPhone = formData.phone.trim();
    if (cleanPhone && cleanPhone.replace(/\D/g, '').length < 10) {
      setCheckoutError('Please enter a valid 10-digit WhatsApp number or leave it blank.');
      return;
    }
    if (!selectedProduct) return;

    setLoading(true);

    const loaded = await loadRazorpay();
    if (!loaded) {
      setCheckoutError('Unable to load Razorpay Checkout (likely blocked by Brave Shields or an ad-blocker). Disable Shields for paperpe.in and click Pay again.');
      setLoading(false);
      return;
    }

    try {
      const res = await fetch('/api/payment/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: selectedProduct.id,
          email: formData.email.trim(),
          name: formData.name.trim(),
          phone: formData.phone.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not initiate order');

      const options = {
        key: data.keyId,
        amount: data.amount,
        currency: data.currency,
        name: 'PaperPe',
        description: data.productName,
        order_id: data.orderId,
        prefill: {
          name: formData.name.trim(),
          email: formData.email.trim(),
          ...(cleanPhone ? { contact: cleanPhone } : {}),
        },
        modal: {
          ondismiss: () => setLoading(false),
        },
        theme: { color: '#CCFF00' },
        handler: async (response: any) => {
          try {
            const idToken = await getFirebaseAuth()?.currentUser?.getIdToken().catch(() => undefined);
            const verifyRes = await fetch('/api/payment/verify', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                ...(idToken ? { Authorization: `Bearer ${idToken}` } : {}),
              },
              body: JSON.stringify(
                buildPaymentVerifyPayload({
                  response,
                  email: formData.email.trim(),
                  phone: formData.phone.trim(),
                  productId: data.productId || selectedProduct.id,
                  productName: data.productName,
                  userId: undefined,
                  amount: selectedProduct.price,
                })
              ),
            });

            const verifyData = await verifyRes.json();
            if (verifyData.success) {
              if (typeof window !== 'undefined') {
                window.sessionStorage.removeItem(PENDING_PRODUCT_STORAGE_KEY);
              }
              setShowModal(false);
              setFormData({ name: '', email: '', phone: '' });
              window.location.assign('/dashboard?payment=success');
            } else {
              setCheckoutError(
                `Payment captured (${response?.razorpay_payment_id || ''}), but verification returned an error. Contact ${SUPPORT_EMAIL} with your payment ID.`
              );
              setLoading(false);
            }
          } catch {
            setCheckoutError(`Network error verifying payment. Contact ${SUPPORT_EMAIL} if debited.`);
            setLoading(false);
          }
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', (resp: any) => {
        setCheckoutError(resp?.error?.description || 'Payment failed in Razorpay. Please retry or use UPI.');
        setLoading(false);
      });
      rzp.open();
    } catch (error: any) {
      console.error(error);
      setCheckoutError(error.message || 'Payment failed. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-theme-bg text-theme-ink">
      <section className="relative overflow-hidden bg-theme-bg px-6 py-20 md:py-24">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(0,158,4,0.06),transparent_55%)] dark:bg-[radial-gradient(ellipse_at_top,rgba(204,255,0,0.14),transparent_55%)]" />
        <div className="relative mx-auto max-w-4xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#0d0f0d] px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#CCFF00] dark:border dark:border-[#CCFF00]/30 dark:bg-[#CCFF00]/15 dark:text-[#CCFF00]">
            <Sparkles className="h-3.5 w-3.5" /> Built for Indian F&amp;O traders
          </div>
          <h1 className="rh-serif mt-6 text-4xl font-normal leading-[0.98] text-theme-ink sm:text-5xl lg:text-6xl">
            Stop guessing. Trade the Indian session with clarity.
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-[17px] leading-7 text-theme-muted">
            Professional TradingView Pine Script indicators calibrated for NIFTY, BANKNIFTY, Indian equities, and MCX. Pay once, keep the script. These purchases do not unlock Premium or AI Coach.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-6 text-sm text-theme-muted">
            <span className="flex items-center gap-2">
              <Check className="h-4 w-4 text-[#009E04] dark:text-[#CCFF00]" /> Works on free TradingView
            </span>
            <span className="flex items-center gap-2">
              <Check className="h-4 w-4 text-[#009E04] dark:text-[#CCFF00]" /> NIFTY &amp; BANKNIFTY tested
            </span>
            <span className="flex items-center gap-2">
              <Check className="h-4 w-4 text-[#009E04] dark:text-[#CCFF00]" /> Lifetime updates included
            </span>
          </div>
        </div>
      </section>

      <section className="bg-theme-bg px-6 pb-10 pt-2">
        <div className="mx-auto max-w-5xl rounded-[2rem] border border-theme-border bg-theme-card p-8 md:p-10">
          <p className="rh-kicker">Separate from this catalog</p>
          <div className="mt-3 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <h2 className="rh-serif text-3xl font-normal text-theme-ink md:text-4xl">PaperPe Premium · ₹399/month</h2>
              <p className="mt-2 max-w-xl text-sm leading-6 text-theme-muted">
                AI Coach diagnosis, weekly digest, and ₹10L refill after a wipeout. The Free terminal is already complete. Pine Scripts on this page stay one-time and do not include Premium.
              </p>
            </div>
            <div className="text-left md:text-right">
              <p className="rh-mono text-4xl font-semibold text-theme-ink">₹399</p>
              <a href="/pricing" className="rh-pill-dark mt-4 inline-flex">
                See Free vs Premium <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Bundle Card */}
      <section className="bg-theme-bg px-6 pb-20 pt-2">
        <div className="mx-auto max-w-5xl">
          <div className="relative overflow-hidden rounded-[2rem] border border-[#0d0f0d] bg-[#0d0f0d] p-8 text-white dark:border-[#CCFF00]/45 dark:bg-[#141714] md:p-10">
            <div className="relative flex flex-col justify-between gap-8 md:flex-row md:items-center">
              <div>
                <span className="inline-block rounded-full bg-[#CCFF00] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-black">
                  Best Value · Save ₹{bundle.savings.toLocaleString('en-IN')}
                </span>
                <h2 className="rh-serif mt-4 text-3xl font-normal text-white md:text-4xl">
                  Complete Bundle — All 4 Indicators
                </h2>
                <p className="mt-2 max-w-xl text-sm leading-6 text-neutral-300">
                  Unlock our entire TradingView stack in a single lifetime license. Built to work together across trend, OI, sentiment, and key levels.
                </p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {bundle.includes.map((name) => (
                    <span
                      key={name}
                      className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-neutral-200"
                    >
                      {name}
                    </span>
                  ))}
                </div>
              </div>
              <div className="shrink-0 text-left md:text-right">
                <p className="rh-mono text-sm text-neutral-400 line-through">
                  ₹{bundle.originalPrice.toLocaleString('en-IN')}
                </p>
                <p className="rh-mono text-4xl font-semibold text-[#CCFF00] md:text-5xl">
                  ₹{bundle.price.toLocaleString('en-IN')}
                </p>
                <p className="mt-1 text-xs text-neutral-400">One-time payment</p>
                <button
                  onClick={() => handleBuyClick({ id: bundle.id, name: bundle.name, price: bundle.price })}
                  className="rh-pill-neon mt-5 w-full md:w-auto"
                >
                  Get Complete Bundle <ArrowUpRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Individual Indicators */}
      <section className="border-y border-theme-border bg-theme-soft px-6 py-20 md:py-24">
        <div className="mx-auto max-w-6xl">
          <div className="mb-12 text-center">
            <p className="rh-kicker">Individual Modules</p>
            <h2 className="rh-serif mt-3 text-4xl font-normal text-theme-ink md:text-5xl">
              Or pick the exact signal you need
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {indicators.map((ind) => (
              <div
                key={ind.id}
                className={`flex flex-col justify-between rounded-3xl border p-8 transition-all duration-300 hover:-translate-y-0.5 ${
                  ind.highlight
                    ? 'border-[#0d0f0d] bg-[#0d0f0d] text-white dark:border-[#CCFF00]/45 dark:bg-[#141714]'
                    : 'border-theme-border bg-theme-card text-theme-ink'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span
                        className={`inline-block rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] ${
                          ind.highlight
                            ? 'bg-[#CCFF00] text-black'
                            : 'bg-theme-soft text-[#008f04] dark:text-[#CCFF00]'
                        }`}
                      >
                        {ind.badge}
                      </span>
                      <h3 className="rh-serif mt-4 text-3xl font-normal">{ind.name}</h3>
                      <p className={`mt-1 text-sm ${ind.highlight ? 'text-neutral-300' : 'text-theme-muted'}`}>
                        {ind.tagline}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className={`rh-mono text-xs line-through ${ind.highlight ? 'text-neutral-400' : 'text-theme-muted'}`}>
                        ₹{ind.originalPrice.toLocaleString('en-IN')}
                      </p>
                      <p className="rh-mono text-3xl font-semibold">₹{ind.price.toLocaleString('en-IN')}</p>
                    </div>
                  </div>

                  <p className={`mt-5 text-sm leading-6 ${ind.highlight ? 'text-neutral-300' : 'text-theme-muted'}`}>
                    {ind.description}
                  </p>

                  <ul className="mt-6 space-y-2.5">
                    {ind.features.map((f, j) => (
                      <li
                        key={j}
                        className={`flex items-start gap-2.5 text-sm ${
                          ind.highlight ? 'text-neutral-200' : 'text-theme-muted'
                        }`}
                      >
                        <Check
                          className={`mt-0.5 h-4 w-4 shrink-0 ${
                            ind.highlight ? 'text-[#CCFF00]' : 'text-[#009E04] dark:text-[#CCFF00]'
                          }`}
                        />
                        {f}
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  onClick={() => handleBuyClick({ id: ind.id, name: ind.name, price: ind.price })}
                  className={`mt-8 w-full rounded-full py-3.5 text-sm font-semibold transition-all ${
                    ind.highlight
                      ? 'bg-[#CCFF00] text-black hover:bg-[#d9ff33]'
                      : 'bg-[#0d0f0d] text-white hover:bg-neutral-800 dark:bg-[#CCFF00] dark:text-black dark:hover:bg-[#d9ff33]'
                  }`}
                >
                  Buy {ind.name} — ₹{ind.price.toLocaleString('en-IN')}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="bg-theme-bg px-6 py-20">
        <div className="mx-auto max-w-5xl">
          <h2 className="rh-serif text-center text-3xl font-normal text-theme-ink md:text-4xl">
            Why traders choose PaperPe indicators
          </h2>
          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {[
              { icon: Target, title: 'India-Focused', desc: 'Calibrated specifically for NSE, BANKNIFTY, and MCX timings and volatility regimes.' },
              { icon: Zap, title: 'Clear Signals', desc: 'Zero guesswork. Score-based entries and levels tell you what the chart is doing.' },
              { icon: Shield, title: 'One-Time Payment', desc: 'Pay once and keep it forever. No monthly SaaS subscription traps.' },
            ].map((item) => (
              <div key={item.title} className="rounded-3xl border border-theme-border bg-theme-soft p-7">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0d0f0d] text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black">
                  <item.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-5 text-lg font-semibold text-theme-ink">{item.title}</h3>
                <p className="mt-2 text-sm leading-6 text-theme-muted">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <JsonLd data={buildFaqSchema(indicatorFaqs)} />
      <section className="border-t border-theme-border bg-theme-soft px-6 py-20">
        <div className="mx-auto max-w-3xl">
          <h2 className="rh-serif text-center text-3xl font-normal text-theme-ink md:text-4xl">
            Frequently asked questions
          </h2>
          <div className="mt-10 divide-y divide-theme-border border-y border-theme-border">
            {indicatorFaqs.map((faq) => (
              <div key={faq.q} className="py-6">
                <h3 className="text-base font-semibold text-theme-ink">{faq.q}</h3>
                <p className="mt-2 text-sm leading-6 text-theme-muted">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Payment Modal */}
      {showModal && selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl border border-theme-border bg-theme-card p-7 text-theme-ink shadow-2xl">
            <div className="flex items-start justify-between">
              <div>
                <p className="rh-kicker">Checkout</p>
                <h3 className="rh-serif mt-1 text-2xl font-normal">Buy {selectedProduct.name}</h3>
              </div>
              <button onClick={() => setShowModal(false)} className="text-theme-muted hover:text-theme-ink">
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-2 text-sm text-theme-muted">
              Total payable:{' '}
              <span className="rh-mono font-semibold text-[#008f04] dark:text-[#CCFF00]">
                ₹{selectedProduct.price.toLocaleString('en-IN')}
              </span>
            </p>

            <div className="mt-6 space-y-3">
              <input
                type="text"
                placeholder="Your Full Name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="rh-input"
              />
              <input
                type="email"
                placeholder="Email Address"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="rh-input"
              />
              <input
                type="tel"
                placeholder="WhatsApp Number (optional)"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="rh-input"
              />
            </div>

            {checkoutError && (
              <div className="mt-4 rounded-xl border border-[#FF5000]/40 bg-[#FF5000]/10 px-3.5 py-2.5 text-xs font-medium text-[#e04400] dark:text-[#FF5000]">
                {checkoutError}
              </div>
            )}

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 rounded-full border border-theme-border py-3 text-sm font-medium text-theme-muted hover:text-theme-ink"
              >
                Cancel
              </button>
              <button
                onClick={handlePayment}
                disabled={loading}
                className="rh-pill-dark flex-1 py-3 disabled:opacity-50"
              >
                {loading ? 'Processing...' : `Pay ₹${selectedProduct.price.toLocaleString('en-IN')}`}
              </button>
            </div>

            <p className="mt-4 text-center text-xs text-theme-muted">
              Secured by Razorpay. Delivery is handled via WhatsApp, email, and your PaperPe dashboard.
            </p>
          </div>
        </div>
      )}

      {/* Auth Modal */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="mx-4 w-full max-w-sm rounded-3xl border border-theme-border bg-theme-card p-7 text-theme-ink shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h3 className="rh-serif text-2xl font-normal">Sign in to continue</h3>
                <p className="mt-1 text-sm text-theme-muted">Attach this purchase to your PaperPe account</p>
              </div>
              <button onClick={() => setShowAuthModal(false)} className="text-theme-muted hover:text-theme-ink">
                <X className="h-5 w-5" />
              </button>
            </div>

            {selectedProduct && (
              <div className="mb-6 rounded-2xl border border-theme-border bg-theme-soft p-4">
                <p className="text-xs text-theme-muted">Selected item</p>
                <p className="mt-0.5 font-semibold">{selectedProduct.name}</p>
                <p className="rh-mono mt-1 text-lg font-semibold text-[#008f04] dark:text-[#CCFF00]">
                  ₹{selectedProduct.price.toLocaleString('en-IN')}
                </p>
              </div>
            )}

            {authError && (
              <p role="alert" className="mb-3 text-sm text-[#FF5000]">
                {authError} <button onClick={() => window.location.reload()} className="underline">Retry</button>
              </p>
            )}
            <OAuthButtons
              loadingProvider={oauthLoading}
              onSelect={handleOAuthLogin}
              className="mb-3 space-y-2.5"
            />

            <div className="relative my-4">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-theme-border" />
              </div>
              <div className="relative flex justify-center text-xs text-theme-muted">
                <span className="bg-theme-card px-3">or</span>
              </div>
            </div>

            <div className="flex gap-3">
              <Link
                href="/login?redirect=/indicators"
                className="flex flex-1 items-center justify-center gap-2 rounded-full border border-theme-border py-2.5 text-sm font-medium text-theme-ink hover:bg-theme-soft"
              >
                <LogIn className="h-4 w-4" /> Log in
              </Link>
              <Link
                href="/signup?redirect=/indicators"
                className="rh-pill-dark flex-1 py-2.5 text-sm"
              >
                <UserPlus className="h-4 w-4" /> Sign up
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
