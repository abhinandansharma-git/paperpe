'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  getFirebaseAuth,
  signOutFirebase,
  subscribeAuthState,
  syncFirebaseSession,
} from '@/lib/firebase/client';
import type { User as FirebaseUser } from 'firebase/auth';
import {
  User,
  Package,
  Download,
  HelpCircle,
  LogOut,
  TrendingUp,
  BarChart2,
  IndianRupee,
  ChevronRight,
  Loader2,
  Star,
  Activity,
  ShoppingBag,
  Trophy,
  Zap,
  ArrowUpRight,
} from 'lucide-react';

const SUPPORT_EMAIL = 'hello@paperpe.in';

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<any>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [loadError, setLoadError] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [profileForm, setProfileForm] = useState({ fullName: '', phone: '' });
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileNotice, setProfileNotice] = useState('');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setPaymentSuccess(new URLSearchParams(window.location.search).get('payment') === 'success');
    }

    const unsub = subscribeAuthState(async (fbUser) => {
      if (!fbUser) {
        router.push('/login');
        return;
      }
      setUser(fbUser);
      try {
        const token = await syncFirebaseSession(fbUser);
        const res = await fetch('/api/account/me', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error();
        const data = await res.json();
        setProfile(data.profile || null);
        setProfileForm({
          fullName: data.profile?.full_name || fbUser.displayName || '',
          phone: data.profile?.phone || '',
        });
        setOrders(data.orders || []);
        setLoadError(false);
      } catch {
        setLoadError(true);
      }
      setLoading(false);
    });

    return () => unsub();
  }, [router]);

  const handleLogout = async () => {
    await signOutFirebase();
    router.push('/');
  };

  const handleProfileSave = async () => {
    const auth = getFirebaseAuth();
    const currentUser = auth?.currentUser || user;
    if (!currentUser) return;
    setProfileSaving(true);
    setProfileNotice('');

    try {
      const token = await currentUser.getIdToken();
      const res = await fetch('/api/account/me', {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          full_name: profileForm.fullName.trim() || null,
          phone: profileForm.phone.trim() || null,
        }),
      });
      if (!res.ok) {
        setProfileNotice('Could not save your profile right now.');
      } else {
        const data = await res.json();
        setProfile(data.profile);
        setProfileNotice('Profile updated successfully.');
      }
    } catch {
      setProfileNotice('Could not save your profile right now.');
    }

    setProfileSaving(false);
  };

  const paidOrders = orders.filter((o) => o.status === 'paid');
  const memberSince = user?.metadata?.creationTime
    ? new Date(user.metadata.creationTime).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })
    : '';
  const hasDownload = (order: any) => Boolean(order.product?.file_url);

  if (loadError) return (
    <div role="alert" className="mx-auto my-16 max-w-md p-6 text-theme-ink">
      <p>Your account data is unavailable. Please try again.</p>
      <button className="mt-4 underline" onClick={() => window.location.reload()}>Retry</button>
      <button className="ml-4 underline" onClick={handleLogout}>Sign out</button>
    </div>
  );

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-theme-bg text-theme-ink">
        <Loader2 className="h-8 w-8 animate-spin text-[#009E04] dark:text-[#CCFF00]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-theme-soft text-theme-ink">
      <section className="border-b border-theme-border bg-theme-bg px-6 py-10">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="rh-kicker">Account Workspace</p>
            <h1 className="rh-serif mt-2 text-3xl font-normal text-theme-ink md:text-4xl">
              Welcome back, {profile?.full_name || user?.email?.split('@')[0] || 'Trader'}.
            </h1>
            <p className="mt-1 text-sm text-theme-muted">
              {user?.email} · Member since {memberSince}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {user?.email?.trim().toLowerCase() === 'data.abhinandan73@gmail.com' && (
              <Link href="/admin" className="rh-pill-outline-light inline-flex items-center gap-2 text-xs">
                Admin Dashboard <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            )}
            <Link href="/trade" className="rh-pill-dark">
              Launch Paper Trade <ArrowUpRight className="h-4 w-4" />
            </Link>
            <button onClick={handleLogout} className="rh-pill-outline-light inline-flex items-center gap-2 text-xs">
              <LogOut className="h-3.5 w-3.5" /> Sign out
            </button>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-6 py-10">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="md:col-span-3">
            <div className="rh-surface-panel p-6">
              <div className="flex flex-col items-center text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#0d0f0d] text-2xl font-semibold text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black">
                  {(profile?.full_name || user?.email || 'U')[0].toUpperCase()}
                </div>
                <h3 className="mt-3 font-semibold">{profile?.full_name || 'Trader'}</h3>
                <p className="mt-0.5 text-xs text-theme-muted">{user?.email}</p>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-theme-soft p-3 text-center">
                  <p className="rh-mono text-lg font-semibold">{paidOrders.length}</p>
                  <p className="text-[11px] text-theme-muted">Purchases</p>
                </div>
                <div className="rounded-2xl bg-theme-soft p-3 text-center">
                  <p className="rh-mono text-lg font-semibold text-[#009E04] dark:text-[#00C805]">₹10L</p>
                  <p className="text-[11px] text-theme-muted">Virtual Book</p>
                </div>
              </div>
            </div>

            <nav className="mt-4 space-y-1.5">
              {[
                { id: 'overview', icon: BarChart2, label: 'Overview' },
                { id: 'purchases', icon: ShoppingBag, label: 'My Purchases' },
                { id: 'portfolio', icon: TrendingUp, label: 'Portfolio' },
                { id: 'profile', icon: User, label: 'Profile Settings' },
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition-all ${
                    activeTab === item.id
                      ? 'bg-[#0d0f0d] text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black'
                      : 'border border-theme-border bg-theme-card text-theme-muted hover:text-theme-ink'
                  }`}
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </button>
              ))}
              <Link
                href="/support"
                className="flex w-full items-center gap-3 rounded-2xl border border-theme-border bg-theme-card px-4 py-3 text-sm font-medium text-theme-muted hover:text-theme-ink"
              >
                <HelpCircle className="h-4 w-4" />
                Support
              </Link>
            </nav>
          </div>

          <div className="space-y-6 md:col-span-9">
            {paymentSuccess && (
              <div className="rounded-3xl border border-[#00C805]/40 bg-theme-card p-6">
                <p className="text-sm font-semibold text-[#009E04] dark:text-[#CCFF00]">Payment received successfully.</p>
                <p className="mt-1 text-sm text-theme-muted">
                  Your order is in our delivery queue right now. We will share your indicator by email/WhatsApp, and you can track status below. Contact {SUPPORT_EMAIL} anytime.
                </p>
              </div>
            )}

            {activeTab === 'overview' && (
              <>
                <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                  {[
                    { label: 'Virtual Balance', value: '₹10,00,000', icon: IndianRupee, sub: 'Starting capital', accent: 'text-[#009E04] dark:text-[#00C805]' },
                    { label: "Today's P&L", value: '+₹0', icon: TrendingUp, sub: 'No trades today', accent: 'text-[#009E04] dark:text-[#00C805]' },
                    { label: 'Total Trades', value: '0', icon: Activity, sub: 'Start trading', accent: 'text-theme-ink' },
                    { label: 'Win Rate', value: '0%', icon: Trophy, sub: 'Log your first trade', accent: 'text-theme-ink' },
                  ].map((stat) => (
                    <div key={stat.label} className="rh-surface-panel p-5">
                      <div className="mb-3 flex items-center justify-between">
                        <span className="text-xs font-medium text-theme-muted">{stat.label}</span>
                        <stat.icon className="h-4 w-4 text-[#009E04] dark:text-[#CCFF00]" />
                      </div>
                      <p className={`rh-mono text-2xl font-semibold ${stat.accent}`}>{stat.value}</p>
                      <p className="mt-1 text-xs text-theme-muted">{stat.sub}</p>
                    </div>
                  ))}
                </div>

                <div className="rh-surface-panel p-6">
                  <h2 className="flex items-center gap-2 text-base font-semibold">
                    <Zap className="h-4 w-4 text-[#009E04] dark:text-[#CCFF00]" /> Quick Actions
                  </h2>
                  <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
                    {[
                      { label: 'Paper Trading', href: '/trade' },
                      { label: 'Indicators', href: '/indicators' },
                      { label: 'Calculators', href: '/tools' },
                      { label: 'Leaderboard', href: '/leaderboard' },
                    ].map((action) => (
                      <Link
                        key={action.label}
                        href={action.href}
                        className="group flex items-center justify-between rounded-2xl border border-theme-border bg-theme-soft px-4 py-3 text-sm font-medium text-theme-ink transition-all hover:border-theme-ink"
                      >
                        {action.label}
                        <ChevronRight className="h-4 w-4 text-theme-muted group-hover:text-theme-ink" />
                      </Link>
                    ))}
                  </div>
                </div>

                <div className="rh-surface-panel overflow-hidden">
                  <div className="flex items-center justify-between border-b border-theme-border px-6 py-4">
                    <h2 className="font-semibold">Recent Purchases</h2>
                    <button
                      onClick={() => setActiveTab('purchases')}
                      className="text-xs font-semibold text-[#008f04] hover:underline dark:text-[#CCFF00]"
                    >
                      View all
                    </button>
                  </div>
                  {paidOrders.length === 0 ? (
                    <div className="p-12 text-center">
                      <ShoppingBag className="mx-auto mb-3 h-9 w-9 text-theme-muted" />
                      <p className="text-sm text-theme-muted">No indicator purchases yet.</p>
                      <Link href="/indicators" className="mt-3 inline-block text-sm font-semibold text-[#008f04] hover:underline dark:text-[#CCFF00]">
                        Browse TradingView indicators →
                      </Link>
                    </div>
                  ) : (
                    <div className="divide-y divide-theme-border">
                      {paidOrders.slice(0, 3).map((order) => (
                        <div key={order.id} className="flex flex-wrap items-center justify-between gap-4 px-6 py-4">
                          <div>
                            <p className="font-medium">{order.product?.name}</p>
                            <p className="text-xs text-theme-muted">
                              {new Date(order.created_at).toLocaleDateString('en-IN')}
                              {order.fulfillment_status === 'delivered'
                                ? ' • Delivered manually'
                                : hasDownload(order)
                                  ? ' • Ready to download'
                                  : ' • Manual delivery pending'}
                            </p>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="rh-mono text-sm font-semibold text-[#009E04] dark:text-[#00C805]">₹{order.amount}</span>
                            {hasDownload(order) ? (
                              <Link href={`/api/download/${order.id}`} className="rh-pill-dark px-4 py-1.5 text-xs">
                                <Download className="h-3.5 w-3.5" /> Download
                              </Link>
                            ) : (
                              <Link href="/support" className="rh-pill-outline-light px-4 py-1.5 text-xs">
                                <HelpCircle className="h-3.5 w-3.5" /> Delivery status
                              </Link>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}

            {activeTab === 'purchases' && (
              <div className="rh-surface-panel overflow-hidden">
                <div className="border-b border-theme-border px-6 py-4">
                  <h2 className="font-semibold">All Purchases ({paidOrders.length})</h2>
                </div>
                {paidOrders.length === 0 ? (
                  <div className="p-16 text-center">
                    <Package className="mx-auto mb-4 h-11 w-11 text-theme-muted" />
                    <h3 className="font-semibold">No purchases yet</h3>
                    <p className="mt-1 text-sm text-theme-muted">Your purchased TradingView indicators will appear here.</p>
                    <Link href="/indicators" className="rh-pill-dark mt-6">
                      Browse Indicators
                    </Link>
                  </div>
                ) : (
                  <div className="divide-y divide-theme-border">
                    {paidOrders.map((order) => (
                      <div key={order.id} className="flex flex-wrap items-center justify-between gap-4 p-6">
                        <div className="flex items-start gap-4">
                          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#0d0f0d] text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black">
                            <Star className="h-4 w-4" />
                          </div>
                          <div>
                            <p className="font-semibold">{order.product?.name}</p>
                            <p className="mt-0.5 text-sm text-theme-muted">
                              {order.product?.description?.slice(0, 72)}...
                            </p>
                            <p className="mt-1 text-xs text-theme-muted">
                              Purchased{' '}
                              {new Date(order.created_at).toLocaleDateString('en-IN', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric',
                              })}
                            </p>
                            <p className="mt-1 text-xs text-theme-muted">
                              {hasDownload(order)
                                ? 'File ready for download'
                                : order.fulfillment_status === 'delivered'
                                  ? `Delivered manually. Contact ${SUPPORT_EMAIL} if you need help.`
                                  : `Manual delivery pending to ${order.customer_phone || 'your registered contact'} via WhatsApp/email.`}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="text-right">
                            <p className="rh-mono font-semibold text-[#009E04] dark:text-[#00C805]">₹{order.amount}</p>
                            <span className="mt-1 inline-block rounded-full bg-[#00C805]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#009E04] dark:text-[#00C805]">
                              Paid
                            </span>
                          </div>
                          {hasDownload(order) ? (
                            <Link href={`/api/download/${order.id}`} className="rh-pill-dark px-4 py-2 text-xs">
                              <Download className="h-3.5 w-3.5" /> Download
                            </Link>
                          ) : (
                            <Link href="/support" className="rh-pill-outline-light px-4 py-2 text-xs">
                              <HelpCircle className="h-3.5 w-3.5" /> Get support
                            </Link>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'portfolio' && (
              <div className="space-y-6">
                <div className="rh-surface-panel p-8">
                  <p className="rh-kicker">Virtual Portfolio</p>
                  <p className="rh-mono mt-2 text-4xl font-semibold">₹10,00,000</p>
                  <p className="rh-mono mt-1 text-sm text-[#009E04] dark:text-[#00C805]">+₹0.00 (0.00%) today</p>

                  <div className="mt-6 grid grid-cols-3 gap-4">
                    {[
                      { label: 'Invested', value: '₹0' },
                      { label: 'Available', value: '₹10,00,000' },
                      { label: 'Total P&L', value: '₹0' },
                    ].map((item) => (
                      <div key={item.label} className="rounded-2xl border border-theme-border bg-theme-soft p-4">
                        <p className="text-xs text-theme-muted">{item.label}</p>
                        <p className="rh-mono mt-1 font-semibold">{item.value}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rh-surface-panel p-12 text-center">
                  <TrendingUp className="mx-auto mb-4 h-10 w-10 text-[#009E04] dark:text-[#CCFF00]" />
                  <h3 className="text-lg font-semibold">No active paper trades</h3>
                  <p className="mt-1 text-sm text-theme-muted">Launch the practice simulator or charts to start logging setups.</p>
                  <Link href="/trade" className="rh-pill-dark mt-6">
                    Open Paper Trading
                  </Link>
                </div>
              </div>
            )}

            {activeTab === 'profile' && (
              <div className="rh-surface-panel p-8">
                <h2 className="rh-serif text-2xl font-normal">Profile Settings</h2>
                <div className="mt-6 max-w-lg space-y-4">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-theme-muted">
                      Full Name
                    </label>
                    <input
                      value={profileForm.fullName}
                      onChange={(e) => setProfileForm((current) => ({ ...current, fullName: e.target.value }))}
                      className="rh-input"
                      placeholder="Your full name"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-theme-muted">
                      Email
                    </label>
                    <input value={user?.email || ''} readOnly className="rh-input opacity-75" />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-theme-muted">
                      WhatsApp / Phone
                    </label>
                    <input
                      value={profileForm.phone}
                      onChange={(e) => setProfileForm((current) => ({ ...current, phone: e.target.value }))}
                      className="rh-input"
                      placeholder="Your phone number"
                    />
                  </div>
                  {profileNotice && (
                    <p
                      className={`text-sm font-medium ${
                        profileNotice.includes('successfully') ? 'text-[#009E04] dark:text-[#00C805]' : 'text-[#e04400] dark:text-[#FF5000]'
                      }`}
                    >
                      {profileNotice}
                    </p>
                  )}
                  <button onClick={handleProfileSave} disabled={profileSaving} className="rh-pill-dark disabled:opacity-50">
                    {profileSaving ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
