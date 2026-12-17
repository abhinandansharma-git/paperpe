'use client';

import OrganicVisibilityPanel from '@/components/OrganicVisibilityPanel';

import { useState, useEffect, useMemo, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  getFirebaseAuth,
  signOutFirebase,
  subscribeAuthState,
} from '@/lib/firebase/client';
import {
  buildOrderMailtoLink,
  buildOrderWhatsAppLink,
  buildOrdersCsv,
  filterOrdersForAdmin,
  getOrderDeliveryStatus,
  getOrderDeliveryType,
} from '@/lib/admin/fulfillment.js';
import {
  IndianRupee, Users, ShoppingBag, Package,
  TrendingUp, Download, Clock, CheckCircle,
  XCircle, Loader2, LogOut, RefreshCw,
  Plus, Edit2, Trash2, Upload, X, Save, AlertTriangle,
  Mail, MessageCircle, Search, Sun, Moon, Instagram, Send
} from 'lucide-react';
import { useTheme } from '@/components/ThemeProvider';
import BrandLogo from '@/components/BrandLogo';
import { ADMIN_FROM_OPTIONS, type AdminFromKey } from '@/lib/email/addresses';

const ADMIN_EMAIL = 'data.abhinandan73@gmail.com';

type Product = {
  id: string; name: string; slug: string; description: string;
  price: number; original_price: number | null; file_url: string | null;
  is_active: boolean; created_at: string;
};

export default function AdminPage() {
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [data, setData] = useState<any>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [statsError, setStatsError] = useState('');
  const [token, setToken] = useState('');
  const [orderQuery, setOrderQuery] = useState('');
  const [paymentFilter, setPaymentFilter] = useState('all');
  const [deliveryFilter, setDeliveryFilter] = useState('all');

  // Product modal
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productForm, setProductForm] = useState({ name: '', slug: '', description: '', price: '', original_price: '', is_active: true });
  const [saving, setSaving] = useState(false);

  // Upload modal
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadProduct, setUploadProduct] = useState<Product | null>(null);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Delete confirm
  const [deleteProduct, setDeleteProduct] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Manual email (Resend)
  const [emailTo, setEmailTo] = useState('');
  const [emailFrom, setEmailFrom] = useState<AdminFromKey>('support');
  const [emailTemplate, setEmailTemplate] = useState<'branded' | 'newsletter' | 'promo' | 'websiteUpdate'>('branded');
  const [emailSubject, setEmailSubject] = useState('');
  const [emailMessage, setEmailMessage] = useState('');
  const [emailSending, setEmailSending] = useState(false);

  // Instagram Studio
  const [igTemplates, setIgTemplates] = useState<any[]>([]);
  const [igSlug, setIgSlug] = useState('');
  const [igCaption, setIgCaption] = useState('');
  const [igSlideCount, setIgSlideCount] = useState(1);
  const [igConfigured, setIgConfigured] = useState(false);
  const [igLoading, setIgLoading] = useState(false);
  const [igPublishing, setIgPublishing] = useState(false);

  // Toast
  const [toast, setToast] = useState<{ msg: string; type: 'ok' | 'err' } | null>(null);

  const showToast = (msg: string, type: 'ok' | 'err' = 'ok') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4000);
  };

  useEffect(() => {
    const unsub = subscribeAuthState(async (fbUser) => {
      if (!fbUser || fbUser.email?.toLowerCase() !== ADMIN_EMAIL) {
        router.push('/dashboard');
        return;
      }
      await fetchData();
    });
    return () => unsub();
  }, [router]);

  const authHeaders = () => ({ Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' });

  const sendAdminEmail = async () => {
    if (!emailTo.trim()) {
      showToast('Recipient email is required', 'err');
      return;
    }
    if (emailTemplate !== 'websiteUpdate' && (!emailSubject.trim() || !emailMessage.trim())) {
      showToast('Subject and message are required for this template', 'err');
      return;
    }
    setEmailSending(true);
    try {
      const res = await fetch('/api/admin/send-email', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({
          to: emailTo.trim(),
          from: emailFrom,
          templateType: emailTemplate,
          subject: emailSubject.trim(),
          message: emailMessage.trim(),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        showToast(json.error || 'Send failed', 'err');
        return;
      }
      showToast(`Sent (Resend id ${json.id?.slice(0, 8)}…)`);
      setEmailSubject('');
      setEmailMessage('');
    } catch {
      showToast('Send failed', 'err');
    } finally {
      setEmailSending(false);
    }
  };

  const prefillEmailTo = (address: string) => {
    if (address) setEmailTo(address);
    setActiveTab('email');
  };

  const fetchData = async () => {
    setRefreshing(true);
    try {
      const activeToken = await getFirebaseAuth()?.currentUser?.getIdToken();
      if (!activeToken) throw new Error();
      setToken(activeToken);
      const res = await fetch('/api/admin/stats', {
        headers: { Authorization: `Bearer ${activeToken}` }, cache: 'no-store',
      });
      if (!res.ok) {
        setStatsError(res.status === 401 || res.status === 403
          ? 'Admin access could not be verified. Sign in again with your verified admin account.'
          : 'Could not refresh admin stats. Please retry.');
        return;
      }
      const result = await res.json();
      if (result?.stats?.totalUsers == null) throw new Error();
      setData(result);
      setStatsError('');
    } catch {
      setStatsError('Could not load admin stats. Check your connection and retry.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // ── Product CRUD ──
  const openAddProduct = () => {
    setEditingProduct(null);
    setProductForm({ name: '', slug: '', description: '', price: '', original_price: '', is_active: true });
    setShowProductModal(true);
  };

  const openEditProduct = (p: Product) => {
    setEditingProduct(p);
    setProductForm({
      name: p.name, slug: p.slug, description: p.description || '',
      price: String(p.price), original_price: p.original_price ? String(p.original_price) : '',
      is_active: p.is_active,
    });
    setShowProductModal(true);
  };

  const saveProduct = async () => {
    if (!productForm.name || !productForm.slug || !productForm.price) {
      showToast('Name, slug, and price are required', 'err'); return;
    }
    setSaving(true);
    const payload = {
      ...(editingProduct ? { id: editingProduct.id } : {}),
      name: productForm.name,
      slug: productForm.slug,
      description: productForm.description,
      price: Number(productForm.price),
      original_price: productForm.original_price ? Number(productForm.original_price) : null,
      is_active: productForm.is_active,
    };
    const res = await fetch('/api/admin/products', {
      method: editingProduct ? 'PUT' : 'POST',
      headers: authHeaders(),
      body: JSON.stringify(payload),
    });
    const result = await res.json();
    setSaving(false);
    if (res.ok) {
      showToast(editingProduct ? 'Product updated' : 'Product created');
      setShowProductModal(false);
      fetchData();
    } else {
      showToast(result.error || 'Failed', 'err');
    }
  };

  const confirmDelete = async () => {
    if (!deleteProduct) return;
    setDeleting(true);
    const res = await fetch(`/api/admin/products?id=${deleteProduct.id}`, {
      method: 'DELETE', headers: authHeaders(),
    });
    const result = await res.json();
    setDeleting(false);
    if (res.ok) {
      showToast('Product deleted');
      setDeleteProduct(null);
      fetchData();
    } else {
      showToast(result.error || 'Delete failed', 'err');
    }
  };

  // ── File Upload ──
  const openUpload = (p: Product) => {
    setUploadProduct(p);
    setUploadFile(null);
    setShowUploadModal(true);
  };

  const handleUpload = async () => {
    if (!uploadFile || !uploadProduct) return;
    setUploading(true);
    const fd = new FormData();
    fd.append('file', uploadFile);
    fd.append('productId', uploadProduct.id);
    const res = await fetch('/api/admin/upload', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: fd,
    });
    const result = await res.json();
    setUploading(false);
    if (res.ok) {
      showToast(`File uploaded for ${uploadProduct.name}`);
      setShowUploadModal(false);
      fetchData();
    } else {
      showToast(result.error || 'Upload failed', 'err');
    }
  };

  const loadIgPreview = async (targetSlug?: string) => {
    if (!token) return;
    setIgLoading(true);
    try {
      const res = await fetch('/api/instagram/post', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ action: 'preview', slug: targetSlug || undefined }),
      });
      const json = await res.json();
      if (res.ok) {
        setIgConfigured(Boolean(json.configured));
        setIgTemplates(json.templates || []);
        setIgSlug(json.activeSlug || '');
        setIgCaption(json.template?.caption || '');
        setIgSlideCount(json.template?.slides?.length || 1);
      } else {
        showToast(json.error || 'Could not load Instagram preview', 'err');
      }
    } catch {
      showToast('Failed to load Instagram preview', 'err');
    } finally {
      setIgLoading(false);
    }
  };

  const publishIgNow = async () => {
    if (!token || !igSlug) return;
    setIgPublishing(true);
    try {
      const res = await fetch('/api/instagram/post', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ action: 'publish', slug: igSlug, caption: igCaption }),
      });
      const json = await res.json();
      if (res.ok) {
        const fbMsg = json.facebook?.success
          ? ` + Facebook (${json.facebook.postId})`
          : json.facebook?.error
            ? ` (FB skipped: ${json.facebook.error})`
            : '';
        showToast(`Published to Instagram (${json.mediaId})${fbMsg}`);
      } else {
        showToast(json.error || 'Instagram publish failed', 'err');
      }
    } catch {
      showToast('Instagram publish error', 'err');
    } finally {
      setIgPublishing(false);
    }
  };

  const handleLogout = async () => { await signOutFirebase(); router.push('/'); };

  const updateOrderFulfillment = async (orderId: string, fulfillmentStatus: 'pending' | 'delivered') => {
    const res = await fetch('/api/admin/orders', {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify({
        id: orderId,
        fulfillment_status: fulfillmentStatus,
      }),
    });
    const result = await res.json();
    if (res.ok) {
      showToast(fulfillmentStatus === 'delivered' ? 'Order marked delivered' : 'Order moved back to pending');
      await fetchData();
      return;
    }

    showToast(result.error || 'Could not update order', 'err');
  };

  const { stats, orders, users, products } = data || {};
  const filteredOrders = useMemo(() => filterOrdersForAdmin(orders || [], {
    query: orderQuery,
    paymentStatus: paymentFilter,
    deliveryState: deliveryFilter,
  }), [orders, orderQuery, paymentFilter, deliveryFilter]);

  const filteredOrderSummary = useMemo(() => ({
    manualPending: filteredOrders.filter((order: any) => getOrderDeliveryType(order) === 'manual' && getOrderDeliveryStatus(order) === 'pending').length,
    manualDelivered: filteredOrders.filter((order: any) => getOrderDeliveryType(order) === 'manual' && getOrderDeliveryStatus(order) === 'delivered').length,
    autoDownload: filteredOrders.filter((order: any) => getOrderDeliveryType(order) === 'auto-download').length,
  }), [filteredOrders]);

  const exportOrdersCsv = () => {
    const csv = buildOrdersCsv(filteredOrders);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `paperpe-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(`Exported ${filteredOrders.length} orders`);
  };

  if (loading) return (
    <div className="min-h-screen bg-theme-bg flex items-center justify-center transition-colors">
      <Loader2 className="w-8 h-8 animate-spin text-[#009E04] dark:text-[#CCFF00]" />
    </div>
  );

  if (!data) return (
    <div role="alert" className="mx-auto my-16 max-w-md p-6 text-theme-ink">
      <p>{statsError || 'Admin stats are unavailable.'}</p>
      <button className="mt-4 underline" disabled={refreshing} onClick={() => fetchData()}>Retry</button>
      <button className="ml-4 underline" onClick={handleLogout}>Sign out</button>
    </div>
  );

  const statCards = [
    { label: 'Total Revenue', value: `₹${(stats?.totalRevenue || 0).toLocaleString('en-IN')}`, icon: IndianRupee, color: '#00C805', sub: `${stats?.totalOrders || 0} paid orders` },
    { label: 'Total Users', value: stats?.totalUsers || 0, icon: Users, color: '#3b82f6', sub: 'Registered accounts' },
    { label: 'Products', value: stats?.totalProducts || 0, icon: Package, color: '#8b5cf6', sub: 'Active listings' },
    { label: 'Pending Deliveries', value: stats?.pendingDeliveries || 0, icon: Clock, color: '#FF5000', sub: 'Manual fulfillment queue' },
  ];

  return (
    <div className="min-h-screen bg-theme-soft text-theme-ink transition-colors">
      {/* Toast */}
      {toast && (
        <div className={`fixed top-4 right-4 z-[100] px-4 py-3 rounded-xl text-sm font-medium shadow-lg border animate-fade-in-up ${
          toast.type === 'ok' ? 'bg-[#00C805]/15 border-[#00C805]/30 text-[#009E04] dark:text-[#00C805]' : 'bg-[#FF5000]/15 border-[#FF5000]/30 text-[#e04400] dark:text-[#FF5000]'
        }`}>
          {toast.msg}
        </div>
      )}

      {/* Header */}
      <header className="border-b border-theme-border bg-theme-bg sticky top-0 z-50 transition-colors">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="group flex items-center">
              <BrandLogo size="sm" />
            </Link>
            <span className="bg-[#FF5000]/15 text-[#e04400] dark:text-[#FF5000] text-xs px-2.5 py-0.5 rounded-full border border-[#FF5000]/25 font-semibold">Admin</span>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-theme-border bg-theme-soft px-3 text-xs font-semibold text-theme-ink transition-colors hover:border-theme-ink"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-[#CCFF00]" />
                  <span className="hidden sm:inline">Light</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Dark</span>
                </>
              )}
            </button>
            <button onClick={() => fetchData()} disabled={refreshing} className="flex items-center gap-2 bg-theme-soft border border-theme-border hover:border-theme-ink text-theme-ink px-3 py-1.5 rounded-lg text-sm transition-all">
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} /> Refresh
            </button>
            <button onClick={handleLogout} className="text-theme-muted hover:text-[#FF5000] transition-colors p-1.5" aria-label="Log out">
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 md:px-6 py-8">
        {statsError && <p role="alert" className="mb-4 text-amber-600">{statsError} Showing the last successful overview.</p>}
        {/* Tabs */}
        <div className="flex gap-1 bg-theme-bg border border-theme-border rounded-xl p-1 mb-8 w-fit overflow-x-auto">
          {['overview', 'visibility', 'orders', 'users', 'products', 'email', 'instagram'].map(tab => (
            <button key={tab} onClick={() => {
              setActiveTab(tab);
              if (tab === 'instagram' && igTemplates.length === 0) loadIgPreview();
            }}
              className={`px-5 py-2 rounded-lg text-sm font-medium capitalize transition-all whitespace-nowrap ${
                activeTab === tab ? 'bg-[#0d0f0d] text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black shadow' : 'text-theme-muted hover:text-theme-ink'
              }`}>{tab}</button>
          ))}
        </div>

        {/* Overview */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              {statCards.map(card => (
                <div key={card.label} className="rh-surface-panel p-5">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-theme-muted text-xs">{card.label}</span>
                    <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: `${card.color}20` }}>
                      <card.icon className="w-4 h-4" style={{ color: card.color }} />
                    </div>
                  </div>
                  <p className="rh-mono text-2xl font-bold text-theme-ink">{card.value}</p>
                  <p className="text-xs text-theme-muted mt-1">{card.sub}</p>
                </div>
              ))}
            </div>
            <div className="rh-surface-panel overflow-hidden">
              <div className="p-5 border-b border-theme-border flex items-center justify-between">
                <h2 className="font-semibold text-theme-ink">Recent Orders</h2>
                <button onClick={() => setActiveTab('orders')} className="text-[#009E04] dark:text-[#CCFF00] text-xs font-semibold hover:underline">View all</button>
              </div>
              <OrdersTable orders={(orders || []).slice(0, 10)} onUpdateFulfillment={updateOrderFulfillment} onPrefillEmail={prefillEmailTo} />
            </div>
          </div>
        )}

        {/* Orders */}
        {activeTab === 'orders' && (
          <div className="rh-surface-panel overflow-hidden">
            <div className="p-5 border-b border-theme-border space-y-4">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <h2 className="font-semibold text-theme-ink">All Orders ({filteredOrders.length})</h2>
                  <p className="text-xs text-theme-muted mt-1">
                    {(orders?.length || 0)} total orders • {filteredOrderSummary.manualPending} pending manual • {filteredOrderSummary.manualDelivered} delivered manual • {filteredOrderSummary.autoDownload} auto-download
                  </p>
                </div>
                <button
                  onClick={exportOrdersCsv}
                  className="flex items-center gap-2 bg-theme-soft border border-theme-border hover:border-theme-ink text-theme-ink px-4 py-2 rounded-xl text-sm transition-colors"
                >
                  <Download className="w-4 h-4" /> Export CSV
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1fr)_180px_220px]">
                <label className="relative block">
                  <Search className="w-4 h-4 text-theme-muted absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    value={orderQuery}
                    onChange={(event) => setOrderQuery(event.target.value)}
                    placeholder="Search order, email, phone, or product"
                    className="rh-input w-full rounded-xl pl-10 pr-4 py-2.5 text-sm"
                  />
                </label>

                <select
                  value={paymentFilter}
                  onChange={(event) => setPaymentFilter(event.target.value)}
                  className="rh-input rounded-xl px-4 py-2.5 text-sm"
                >
                  <option value="all">All payments</option>
                  <option value="paid">Paid</option>
                  <option value="created">Created</option>
                  <option value="failed">Failed</option>
                </select>

                <select
                  value={deliveryFilter}
                  onChange={(event) => setDeliveryFilter(event.target.value)}
                  className="rh-input rounded-xl px-4 py-2.5 text-sm"
                >
                  <option value="all">All delivery states</option>
                  <option value="manual-pending">Manual pending</option>
                  <option value="manual-delivered">Manual delivered</option>
                  <option value="auto-download">Auto download</option>
                </select>
              </div>
            </div>
            <OrdersTable
              orders={filteredOrders}
              onUpdateFulfillment={updateOrderFulfillment}
              onPrefillEmail={prefillEmailTo}
              emptyMessage={orders?.length ? 'No orders match the current filters' : 'No orders yet'}
            />
          </div>
        )}

        {/* Users */}
        {activeTab === 'users' && (
          <div className="rh-surface-panel overflow-hidden">
            <div className="p-5 border-b border-theme-border"><h2 className="font-semibold text-theme-ink">All Users ({users?.length || 0})</h2></div>
            {(users || []).length === 0 ? (
              <div className="p-16 text-center"><Users className="w-12 h-12 text-theme-muted mx-auto mb-3" /><p className="text-theme-muted">No users yet</p></div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead><tr className="border-b border-theme-border text-theme-muted text-xs">
                    <th className="text-left p-4 font-medium">User</th>
                    <th className="text-left p-4 font-medium">Joined</th>
                    <th className="text-left p-4 font-medium">Phone</th>
                  </tr></thead>
                  <tbody className="divide-y divide-theme-border">
                    {(users || []).map((u: any) => (
                      <tr key={u.id} className="hover:bg-theme-soft">
                        <td className="p-4"><div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-[#00C805]/15 rounded-full flex items-center justify-center text-[#009E04] dark:text-[#CCFF00] font-bold text-sm">{(u.full_name || 'U')[0].toUpperCase()}</div>
                          <div><p className="text-theme-ink font-medium">{u.full_name || 'Unknown'}</p><p className="text-theme-muted text-xs">{u.id?.slice(0, 16)}...</p></div>
                        </div></td>
                        <td className="p-4 text-theme-muted text-xs">{new Date(u.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</td>
                        <td className="p-4 text-theme-muted text-xs">{u.phone || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Send email */}
        {activeTab === 'email' && (
          <div className="rh-surface-panel p-6 max-w-2xl">
            <div className="flex items-center gap-2 mb-1">
              <Mail className="w-5 h-5 text-[#009E04] dark:text-[#CCFF00]" />
              <h2 className="font-semibold text-theme-ink text-lg">Send email (Resend)</h2>
            </div>
            <p className="text-theme-muted text-sm mb-6">
              Every outgoing email from any @paperpe.in address automatically carries the PaperPe Obsidian header, logo mark, and footer via Resend, with Reply-To matching your chosen role inbox.
            </p>
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs text-theme-muted block mb-1.5">From (@paperpe.in)</label>
                  <select
                    value={emailFrom}
                    onChange={(e) => setEmailFrom(e.target.value as AdminFromKey)}
                    className="rh-input w-full rounded-xl px-4 py-2.5 text-sm"
                  >
                    {(Object.entries(ADMIN_FROM_OPTIONS) as [AdminFromKey, string][]).map(([key, label]) => (
                      <option key={key} value={key}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-theme-muted block mb-1.5">Branded Template</label>
                  <select
                    value={emailTemplate}
                    onChange={(e) => setEmailTemplate(e.target.value as 'branded' | 'newsletter' | 'promo' | 'websiteUpdate')}
                    className="rh-input w-full rounded-xl px-4 py-2.5 text-sm"
                  >
                    <option value="branded">Direct Branded Message</option>
                    <option value="newsletter">Market Brief / Newsletter</option>
                    <option value="promo">Indicator Promo Offer</option>
                    <option value="websiteUpdate">New PaperPe Feature Update (Auto)</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="text-xs text-theme-muted block mb-1.5">To</label>
                <input
                  type="email"
                  value={emailTo}
                  onChange={(e) => setEmailTo(e.target.value)}
                  placeholder="customer@example.com"
                  className="rh-input w-full rounded-xl px-4 py-2.5 text-sm"
                />
              </div>
              {emailTemplate !== 'websiteUpdate' && (
                <>
                  <div>
                    <label className="text-xs text-theme-muted block mb-1.5">Subject</label>
                    <input
                      value={emailSubject}
                      onChange={(e) => setEmailSubject(e.target.value)}
                      className="rh-input w-full rounded-xl px-4 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-theme-muted block mb-1.5">Message</label>
                    <textarea
                      value={emailMessage}
                      onChange={(e) => setEmailMessage(e.target.value)}
                      rows={8}
                      className="rh-input w-full rounded-xl px-4 py-2.5 text-sm resize-y min-h-[120px]"
                    />
                  </div>
                </>
              )}
              <button
                type="button"
                onClick={sendAdminEmail}
                disabled={emailSending || !token}
                className="rh-pill-dark w-full sm:w-auto px-6 py-2.5 text-sm disabled:opacity-50"
              >
                {emailSending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mail className="w-4 h-4" />}
                {emailSending ? 'Sending…' : 'Send email'}
              </button>
            </div>
          </div>
        )}

        {/* Instagram Studio */}
        {activeTab === 'instagram' && (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="rh-surface-panel p-6 space-y-5 lg:col-span-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Instagram className="w-5 h-5 text-[#009E04] dark:text-[#CCFF00]" />
                  <h2 className="font-semibold text-theme-ink text-lg">Instagram Studio</h2>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  igConfigured
                    ? 'bg-[#00C805]/15 text-[#009E04] dark:text-[#00C805]'
                    : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                }`}>
                  {igConfigured ? 'Graph API Connected' : 'Add IG Env Vars in Vercel'}
                </span>
              </div>

              <p className="text-xs text-theme-muted leading-5">
                Auto-rotates daily across 4 editorial themes (`stone-rule`, `chart-stat`, `dark-brief`, `tool-spotlight`) with conversational captions and max 3–4 tags. You can preview, edit the caption, and publish manually here anytime.
              </p>

              <div>
                <label className="text-xs text-theme-muted block mb-1.5">Post Template</label>
                <select
                  value={igSlug}
                  onChange={(e) => {
                    const nextSlug = e.target.value;
                    setIgSlug(nextSlug);
                    const found = igTemplates.find((t) => t.slug === nextSlug);
                    if (found) {
                      setIgCaption(found.caption);
                      setIgSlideCount(found.slideCount || 1);
                    }
                  }}
                  className="rh-input w-full rounded-xl px-4 py-2.5 text-sm"
                >
                  {igTemplates.map((t) => (
                    <option key={t.slug} value={t.slug}>
                      [{t.theme}] {t.title} ({t.slideCount} {t.slideCount > 1 ? 'slides' : 'slide'})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs text-theme-muted block mb-1.5">Caption (Editable Before Publish)</label>
                <textarea
                  value={igCaption}
                  onChange={(e) => setIgCaption(e.target.value)}
                  rows={8}
                  className="rh-input w-full rounded-xl px-4 py-2.5 text-sm resize-y"
                />
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={publishIgNow}
                  disabled={igPublishing || !igConfigured || !igSlug}
                  className="rh-pill-dark px-6 py-2.5 text-sm disabled:opacity-50"
                >
                  {igPublishing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  {igPublishing ? 'Publishing...' : 'Publish to Instagram'}
                </button>
                <button
                  type="button"
                  onClick={() => loadIgPreview(igSlug)}
                  disabled={igLoading}
                  className="rh-pill-outline-light px-4 py-2.5 text-sm"
                >
                  <RefreshCw className={`w-4 h-4 ${igLoading ? 'animate-spin' : ''}`} /> Reload Preview
                </button>
              </div>
            </div>

            <div className="rh-surface-panel p-6 lg:col-span-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-theme-muted mb-4">
                1080×1350 JPEG Card Preview ({igSlideCount} {igSlideCount > 1 ? 'slides' : 'slide'})
              </p>
              {igSlug ? (
                <div className={`grid gap-4 ${igSlideCount > 1 ? 'sm:grid-cols-2' : 'max-w-sm'}`}>
                  {Array.from({ length: igSlideCount }, (_, idx) => (
                    <div key={`${igSlug}-${idx}`} className="overflow-hidden rounded-2xl border border-theme-border bg-theme-soft">
                      <img
                        src={`/api/instagram/card?slug=${encodeURIComponent(igSlug)}&slide=${idx + 1}`}
                        alt={`Slide ${idx + 1}`}
                        className="w-full h-auto block"
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex h-64 items-center justify-center rounded-2xl border border-dashed border-theme-border text-sm text-theme-muted">
                  Loading preview...
                </div>
              )}
            </div>
          </div>
        )}

        {/* Organic Visibility */}
        {activeTab === 'visibility' && (
          <OrganicVisibilityPanel />
        )}

        {/* Products */}
        {activeTab === 'products' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="font-semibold text-theme-ink text-lg">Products ({products?.length || 0})</h2>
              <button onClick={openAddProduct} className="rh-pill-dark px-4 py-2 text-sm">
                <Plus className="w-4 h-4" /> Add Product
              </button>
            </div>

            {(products || []).length === 0 ? (
              <div className="rh-surface-panel p-16 text-center">
                <Package className="w-12 h-12 text-theme-muted mx-auto mb-3" /><p className="text-theme-muted">No products yet</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(products || []).map((p: Product) => (
                  <div key={p.id} className="rh-card-light p-5">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-theme-ink">{p.name}</h3>
                          {!p.is_active && <span className="text-xs bg-[#FF5000]/15 text-[#e04400] dark:text-[#FF5000] px-2 py-0.5 rounded-full">Inactive</span>}
                        </div>
                        <p className="text-theme-muted text-xs mt-0.5">{p.slug}</p>
                      </div>
                      <div className="text-right">
                        <p className="rh-mono text-[#009E04] dark:text-[#CCFF00] font-bold text-lg">₹{p.price}</p>
                        {p.original_price && <p className="text-theme-muted text-xs line-through">₹{p.original_price}</p>}
                      </div>
                    </div>
                    {p.description && <p className="text-theme-muted text-xs mb-4 line-clamp-2">{p.description}</p>}

                    {/* File status */}
                    <div className="flex items-center justify-between mb-4">
                      {p.file_url ? (
                        <span className="flex items-center gap-1.5 text-[#009E04] dark:text-[#00C805] text-xs bg-[#00C805]/15 px-2.5 py-1 rounded-full">
                          <CheckCircle className="w-3.5 h-3.5" /> File uploaded
                        </span>
                      ) : (
                        <span className="flex items-center gap-1.5 text-amber-600 dark:text-amber-400 text-xs bg-amber-500/15 px-2.5 py-1 rounded-full">
                          <AlertTriangle className="w-3.5 h-3.5" /> Manual delivery only
                        </span>
                      )}
                      <button onClick={() => openUpload(p)} className="flex items-center gap-1.5 text-xs text-[#009E04] dark:text-[#CCFF00] hover:underline transition-colors">
                        <Upload className="w-3.5 h-3.5" /> {p.file_url ? 'Replace' : 'Upload'} file
                      </button>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2 pt-3 border-t border-theme-border">
                      <button onClick={() => openEditProduct(p)} className="flex items-center gap-1.5 bg-theme-soft hover:bg-theme-elevated text-theme-ink border border-theme-border px-3 py-1.5 rounded-lg text-xs transition-colors flex-1 justify-center">
                        <Edit2 className="w-3 h-3" /> Edit
                      </button>
                      <button onClick={() => setDeleteProduct(p)} className="flex items-center gap-1.5 bg-[#FF5000]/10 hover:bg-[#FF5000]/20 text-[#e04400] dark:text-[#FF5000] px-3 py-1.5 rounded-lg text-xs transition-colors flex-1 justify-center">
                        <Trash2 className="w-3 h-3" /> Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── Product Modal ── */}
      {showProductModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[60] flex items-center justify-center p-4" onClick={() => setShowProductModal(false)}>
          <div className="rh-surface-panel w-full max-w-lg shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between p-5 border-b border-theme-border">
              <h3 className="font-semibold text-theme-ink">{editingProduct ? 'Edit Product' : 'Add Product'}</h3>
              <button onClick={() => setShowProductModal(false)} className="text-theme-muted hover:text-theme-ink"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="text-xs text-theme-muted mb-1 block">Name *</label>
                <input value={productForm.name} onChange={e => setProductForm({ ...productForm, name: e.target.value })}
                  className="rh-input w-full rounded-xl px-4 py-2.5 text-sm" placeholder="ARIA SUPREME" />
              </div>
              <div>
                <label className="text-xs text-theme-muted mb-1 block">Slug * <span className="text-theme-muted">(URL-friendly, no spaces)</span></label>
                <input value={productForm.slug} onChange={e => setProductForm({ ...productForm, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-') })}
                  className="rh-input w-full rounded-xl px-4 py-2.5 text-sm" placeholder="aria-supreme" />
              </div>
              <div>
                <label className="text-xs text-theme-muted mb-1 block">Description</label>
                <textarea value={productForm.description} onChange={e => setProductForm({ ...productForm, description: e.target.value })} rows={3}
                  className="rh-input w-full rounded-xl px-4 py-2.5 text-sm resize-none" placeholder="Product description..." />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-theme-muted mb-1 block">Price (₹) *</label>
                  <input type="number" value={productForm.price} onChange={e => setProductForm({ ...productForm, price: e.target.value })}
                    className="rh-input w-full rounded-xl px-4 py-2.5 text-sm" placeholder="2999" />
                </div>
                <div>
                  <label className="text-xs text-theme-muted mb-1 block">Original Price (₹)</label>
                  <input type="number" value={productForm.original_price} onChange={e => setProductForm({ ...productForm, original_price: e.target.value })}
                    className="rh-input w-full rounded-xl px-4 py-2.5 text-sm" placeholder="5999" />
                </div>
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={productForm.is_active} onChange={e => setProductForm({ ...productForm, is_active: e.target.checked })}
                  className="w-4 h-4 rounded accent-[#00C805]" />
                <span className="text-sm text-theme-muted">Active (visible on store)</span>
              </label>
            </div>
            <div className="flex justify-end gap-3 p-5 border-t border-theme-border">
              <button onClick={() => setShowProductModal(false)} className="px-4 py-2 text-sm text-theme-muted hover:text-theme-ink transition-colors">Cancel</button>
              <button onClick={saveProduct} disabled={saving}
                className="rh-pill-dark px-5 py-2 text-sm disabled:opacity-50">
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                {editingProduct ? 'Update' : 'Create'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Upload Modal ── */}
      {showUploadModal && uploadProduct && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[60] flex items-center justify-center p-4" onClick={() => setShowUploadModal(false)}>
          <div className="rh-surface-panel w-full max-w-md shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between p-5 border-b border-theme-border">
              <h3 className="font-semibold text-theme-ink">Upload File — {uploadProduct.name}</h3>
              <button onClick={() => setShowUploadModal(false)} className="text-theme-muted hover:text-theme-ink"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-5 space-y-4">
              {uploadProduct.file_url && (
                <div className="flex items-center gap-2 text-xs text-amber-600 dark:text-amber-400 bg-amber-500/15 px-3 py-2 rounded-lg">
                  <AlertTriangle className="w-3.5 h-3.5" /> This will replace the existing file
                </div>
              )}
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-theme-border hover:border-[#009E04] dark:hover:border-[#CCFF00] rounded-xl p-8 text-center cursor-pointer transition-colors"
              >
                <Upload className="w-8 h-8 text-theme-muted mx-auto mb-2" />
                {uploadFile ? (
                  <p className="text-theme-ink text-sm font-medium">{uploadFile.name} <span className="text-theme-muted">({(uploadFile.size / 1024).toFixed(1)} KB)</span></p>
                ) : (
                  <>
                    <p className="text-theme-muted text-sm">Click to select file</p>
                    <p className="text-theme-muted text-xs mt-1">.pine, .txt, or .zip — max 5MB</p>
                  </>
                )}
              </div>
              <input ref={fileInputRef} type="file" accept=".pine,.txt,.zip" className="hidden"
                onChange={e => setUploadFile(e.target.files?.[0] || null)} />
            </div>
            <div className="flex justify-end gap-3 p-5 border-t border-theme-border">
              <button onClick={() => setShowUploadModal(false)} className="px-4 py-2 text-sm text-theme-muted hover:text-theme-ink">Cancel</button>
              <button onClick={handleUpload} disabled={!uploadFile || uploading}
                className="rh-pill-dark px-5 py-2 text-sm disabled:opacity-50">
                {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />} Upload
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Delete Confirm ── */}
      {deleteProduct && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[60] flex items-center justify-center p-4" onClick={() => setDeleteProduct(null)}>
          <div className="rh-surface-panel w-full max-w-sm shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="p-6 text-center">
              <div className="w-12 h-12 bg-[#FF5000]/15 rounded-full flex items-center justify-center mx-auto mb-4">
                <Trash2 className="w-6 h-6 text-[#e04400] dark:text-[#FF5000]" />
              </div>
              <h3 className="font-semibold text-theme-ink mb-2">Delete {deleteProduct.name}?</h3>
              <p className="text-theme-muted text-sm">This cannot be undone. Products with paid orders cannot be deleted.</p>
            </div>
            <div className="flex gap-3 p-5 border-t border-theme-border">
              <button onClick={() => setDeleteProduct(null)} className="flex-1 py-2 text-sm text-theme-ink bg-theme-soft border border-theme-border hover:bg-theme-elevated rounded-xl transition-colors">Cancel</button>
              <button onClick={confirmDelete} disabled={deleting}
                className="flex-1 flex items-center justify-center gap-2 bg-[#FF5000] hover:bg-[#e04400] text-white font-semibold py-2 rounded-xl text-sm transition-colors disabled:opacity-50">
                {deleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />} Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function OrdersTable({
  orders,
  onUpdateFulfillment,
  onPrefillEmail,
  emptyMessage = 'No orders yet',
}: {
  orders: any[];
  onUpdateFulfillment: (orderId: string, fulfillmentStatus: 'pending' | 'delivered') => Promise<void>;
  onPrefillEmail?: (email: string) => void;
  emptyMessage?: string;
}) {
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);

  const handleUpdate = async (orderId: string, fulfillmentStatus: 'pending' | 'delivered') => {
    setUpdatingOrderId(orderId);
    await onUpdateFulfillment(orderId, fulfillmentStatus);
    setUpdatingOrderId(null);
  };

  if (orders.length === 0) return (
    <div className="p-16 text-center"><ShoppingBag className="w-12 h-12 text-theme-muted mx-auto mb-3" /><p className="text-theme-muted">{emptyMessage}</p></div>
  );
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead><tr className="border-b border-theme-border text-theme-muted text-xs">
          <th className="text-left p-4 font-medium">Order ID</th>
          <th className="text-left p-4 font-medium">Buyer</th>
          <th className="text-left p-4 font-medium">Product</th>
          <th className="text-left p-4 font-medium">Amount</th>
          <th className="text-left p-4 font-medium">Payment</th>
          <th className="text-left p-4 font-medium">Delivery</th>
          <th className="text-left p-4 font-medium">Date</th>
          <th className="text-left p-4 font-medium">Action</th>
        </tr></thead>
        <tbody className="divide-y divide-theme-border">
          {orders.map((order: any) => {
            const deliveryType = getOrderDeliveryType(order);
            const deliveryStatus = getOrderDeliveryStatus(order);
            const whatsAppLink = buildOrderWhatsAppLink(order);
            const mailtoLink = buildOrderMailtoLink(order);
            const buyerEmail = order.customer_email || order.user?.email || '';
            const buyerLabel = order.user?.full_name || buyerEmail || 'Unknown buyer';

            return (
              <tr key={order.id} className="hover:bg-theme-soft">
                <td className="p-4 text-theme-muted text-xs font-mono">{order.id?.slice(0, 12)}...</td>
                <td className="p-4">
                  <div className="space-y-1">
                    <p className="text-theme-ink font-medium text-xs">{buyerLabel}</p>
                    <p className="text-theme-muted text-xs">{order.customer_email || order.user?.email || 'No email saved'}</p>
                    <p className="text-theme-muted text-xs">{order.customer_phone || order.user?.phone || 'No WhatsApp number saved'}</p>
                  </div>
                </td>
                <td className="p-4 text-theme-ink font-medium">{order.product?.name || '—'}</td>
                <td className="p-4 rh-mono text-[#009E04] dark:text-[#CCFF00] font-semibold">₹{order.amount}</td>
                <td className="p-4">
                  {order.status === 'paid' ? (
                    <span className="flex items-center gap-1 text-[#009E04] dark:text-[#00C805] text-xs bg-[#00C805]/15 px-2 py-1 rounded-full w-fit"><CheckCircle className="w-3 h-3" /> Paid</span>
                  ) : order.status === 'created' ? (
                    <span className="flex items-center gap-1 text-amber-600 dark:text-amber-400 text-xs bg-amber-500/15 px-2 py-1 rounded-full w-fit"><Clock className="w-3 h-3" /> Pending</span>
                  ) : (
                    <span className="flex items-center gap-1 text-[#e04400] dark:text-[#FF5000] text-xs bg-[#FF5000]/15 px-2 py-1 rounded-full w-fit"><XCircle className="w-3 h-3" /> {order.status}</span>
                  )}
                </td>
                <td className="p-4">
                  {order.status !== 'paid' ? (
                    <span className="text-theme-muted text-xs">Awaiting payment</span>
                  ) : deliveryType === 'auto-download' ? (
                    <div className="space-y-1">
                      <span className="flex items-center gap-1 text-[#009E04] dark:text-[#00C805] text-xs bg-[#00C805]/15 px-2 py-1 rounded-full w-fit">
                        <Download className="w-3 h-3" /> Auto download
                      </span>
                      <p className="text-theme-muted text-xs">File available in dashboard</p>
                    </div>
                  ) : deliveryStatus === 'delivered' ? (
                    <div className="space-y-1">
                      <span className="flex items-center gap-1 text-blue-600 dark:text-blue-400 text-xs bg-blue-500/15 px-2 py-1 rounded-full w-fit"><CheckCircle className="w-3 h-3" /> Delivered manually</span>
                      {order.fulfilled_at && (
                        <p className="text-theme-muted text-xs">
                          {new Date(order.fulfilled_at).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}
                        </p>
                      )}
                    </div>
                  ) : (
                    <span className="flex items-center gap-1 text-amber-600 dark:text-amber-400 text-xs bg-amber-500/15 px-2 py-1 rounded-full w-fit"><Clock className="w-3 h-3" /> Pending manual delivery</span>
                  )}
                </td>
                <td className="p-4 text-theme-muted text-xs">{new Date(order.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</td>
                <td className="p-4">
                  <div className="flex flex-col gap-2 items-start">
                    {order.status === 'paid' ? (
                      deliveryType === 'auto-download' ? (
                        <a href={`/api/download/${order.id}`} className="flex items-center gap-1 text-[#009E04] dark:text-[#CCFF00] hover:underline text-xs"><Download className="w-3.5 h-3.5" /> Download</a>
                      ) : (
                        <button
                          onClick={() => handleUpdate(order.id, order.fulfillment_status === 'delivered' ? 'pending' : 'delivered')}
                          disabled={updatingOrderId === order.id}
                          className="flex items-center gap-1.5 bg-theme-soft border border-theme-border hover:bg-theme-elevated disabled:opacity-50 text-theme-ink px-3 py-1.5 rounded-lg text-xs transition-colors"
                        >
                          {updatingOrderId === order.id ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : order.fulfillment_status === 'delivered' ? (
                            <Clock className="w-3.5 h-3.5" />
                          ) : (
                            <CheckCircle className="w-3.5 h-3.5" />
                          )}
                          {order.fulfillment_status === 'delivered' ? 'Mark pending' : 'Mark delivered'}
                        </button>
                      )
                    ) : (
                      <span className="text-theme-muted text-xs">—</span>
                    )}

                    {(whatsAppLink || mailtoLink) && (
                      <div className="flex flex-wrap gap-2">
                        {whatsAppLink && (
                          <a
                            href={whatsAppLink}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center gap-1 text-xs text-[#009E04] dark:text-[#00C805] hover:text-theme-ink transition-colors"
                          >
                            <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                          </a>
                        )}
                        {mailtoLink && (
                          <a
                            href={mailtoLink}
                            className="flex items-center gap-1 text-xs text-blue-600 dark:text-blue-400 hover:text-theme-ink transition-colors"
                          >
                            <Mail className="w-3.5 h-3.5" /> Email
                          </a>
                        )}
                        {buyerEmail && onPrefillEmail && (
                          <button
                            type="button"
                            onClick={() => onPrefillEmail(buyerEmail)}
                            className="flex items-center gap-1 text-xs text-[#009E04] dark:text-[#CCFF00] hover:text-theme-ink transition-colors"
                          >
                            <Mail className="w-3.5 h-3.5" /> PaperPe mail
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
