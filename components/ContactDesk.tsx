'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Mail,
  Clock,
  Check,
  Copy,
  ArrowUpRight,
  Package,
  ShieldCheck,
  Building2,
  ChevronDown,
  Send,
  FileText,
  KeyRound,
  RefreshCw,
  Share2,
} from 'lucide-react';

type TopicId = 'delivery' | 'account' | 'partnerships';

const TOPICS: {
  id: TopicId;
  title: string;
  subtitle: string;
  recipient: string;
  sla: string;
  icon: typeof Package;
}[] = [
  {
    id: 'delivery',
    title: 'Orders & Indicator Delivery',
    subtitle: 'Pine Script files, Razorpay payment IDs, or WhatsApp delivery status.',
    recipient: 'support@paperpe.in',
    sla: 'Usually < 4 hrs (IST)',
    icon: Package,
  },
  {
    id: 'account',
    title: 'Account & Platform Help',
    subtitle: 'Login issues, paper trading desk feedback, calculators, or bug reports.',
    recipient: 'hello@paperpe.in',
    sla: 'Within 1 business day',
    icon: ShieldCheck,
  },
  {
    id: 'partnerships',
    title: 'Partnerships & Media',
    subtitle: 'Trading communities, educator cohorts, campus workshops, and licensing.',
    recipient: 'office@paperpe.in',
    sla: '1–2 business days',
    icon: Building2,
  },
];

const DIRECT_INBOXES = [
  { label: 'Support & Orders', email: 'support@paperpe.in', note: 'Payments, downloads & refunds' },
  { label: 'General & Accounts', email: 'hello@paperpe.in', note: 'Account access & feedback' },
  { label: 'Partnerships', email: 'office@paperpe.in', note: 'Educators & business inquiries' },
];

type SocialId = 'instagram' | 'telegram' | 'facebook' | 'x';

function SocialPlatformIcon({ id }: { id: SocialId }) {
  if (id === 'instagram') {
    return (
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] text-white shadow-sm">
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" />
        </svg>
      </span>
    );
  }
  if (id === 'telegram') {
    return (
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#229ED9] text-white shadow-sm">
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
          <path d="M21.2 4.6 2.9 11.7c-1.2.5-1.2 1.2-.2 1.5l4.7 1.5 10.9-6.9c.5-.3 1-.1.6.2l-8.8 8-.3 4.9c.5 0 .7-.2 1-.5l2.4-2.3 4.9 3.6c.9.5 1.5.2 1.8-.8l3.2-15.1c.3-1.3-.5-1.9-1.9-1.2Z" />
        </svg>
      </span>
    );
  }
  if (id === 'x') {
    return (
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0d0f0d] text-white shadow-sm dark:border dark:border-theme-border">
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      </span>
    );
  }
  return (
    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1877F2] text-white shadow-sm">
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
        <path d="M13.5 21v-8.2h2.8l.4-3.2h-3.2V7.6c0-.9.3-1.6 1.6-1.6h1.7V3.1c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.3H7.4v3.2h2.7V21h3.4Z" />
      </svg>
    </span>
  );
}

const SOCIAL_CHANNELS: {
  id: SocialId;
  platform: string;
  handle: string;
  href: string;
  note: string;
}[] = [
  {
    id: 'instagram',
    platform: 'Instagram',
    handle: '@paperpe.in',
    href: 'https://www.instagram.com/paperpe.in/',
    note: 'Daily 9 AM & 6 PM visual tools & carousels',
  },
  {
    id: 'telegram',
    platform: 'Telegram',
    handle: '@paperpe_in',
    href: 'https://t.me/paperpe_in',
    note: 'NIFTY, BankNifty & MCX daily channel updates',
  },
  {
    id: 'facebook',
    platform: 'Facebook',
    handle: 'PaperPe',
    href: 'https://www.facebook.com/1542569392265528',
    note: 'Official PaperPe Page updates & guides',
  },
  {
    id: 'x',
    platform: 'X (Twitter)',
    handle: '@paperpe_in',
    href: 'https://x.com/paperpe_in',
    note: 'Daily NIFTY, options & tool threads',
  },
];

const CONTACT_FAQS = [
  {
    q: 'How fast are purchased TradingView indicators delivered?',
    a: 'Products with attached files unlock immediately in your Dashboard right after Razorpay verification. Manual WhatsApp deliveries are fulfilled within 4 business hours (Mon–Sat, 10 AM–7 PM IST).',
  },
  {
    q: 'What should I include for a payment or refund request?',
    a: 'Include your registered email, Order ID or Razorpay Payment ID (starts with pay_), and the product name so our support desk can look up the transaction immediately.',
  },
  {
    q: 'How do I reset access if I signed up with email & password?',
    a: 'If you prefer instant sign-in, Google OAuth works with the same email. Otherwise, send a note from your registered email to hello@paperpe.in and we will assist.',
  },
];

export default function ContactDesk() {
  const [selectedTopic, setSelectedTopic] = useState<TopicId>('delivery');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [orderId, setOrderId] = useState('');
  const [message, setMessage] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [formNotice, setFormNotice] = useState('');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const activeTopic = TOPICS.find((t) => t.id === selectedTopic) || TOPICS[0];

  const copyText = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 2200);
    } catch {
      setFormNotice(`Please copy manually: ${value}`);
    }
  };

  const buildFormattedDetails = () => {
    const lines = [
      `Topic: ${activeTopic.title}`,
      `Name: ${name.trim() || 'Not provided'}`,
      `Registered Email: ${email.trim() || 'Not provided'}`,
      orderId.trim() ? `Order / Payment ID: ${orderId.trim()}` : null,
      '',
      'Message:',
      message.trim() || '(Describe your question or issue here)',
    ].filter((line) => line !== null);

    return lines.join('\n');
  };

  const handleOpenMailClient = (e: React.FormEvent) => {
    e.preventDefault();
    const subject = `[PaperPe · ${activeTopic.title}]${name.trim() ? ` ${name.trim()}` : ''}`;
    const body = buildFormattedDetails();
    const mailtoUrl = `mailto:${activeTopic.recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.location.href = mailtoUrl;
    setFormNotice(
      `Prepared an email draft to ${activeTopic.recipient}. If your browser uses webmail without a default app, use "Copy inquiry" below.`
    );
  };

  return (
    <div className="min-h-screen bg-theme-soft text-theme-ink transition-colors">
      {/* Editorial Header */}
      <section className="border-b border-theme-border bg-theme-bg px-6 py-16 md:py-20">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="rh-kicker">Contact PaperPe</p>
              <h1 className="rh-serif mt-3 text-4xl font-normal leading-[1.04] text-theme-ink md:text-6xl">
                Direct help from our India support desk.
              </h1>
              <p className="mt-5 text-[17px] leading-7 text-theme-muted">
                Reach the right team for order support, TradingView Pine Script delivery, account recovery, or partnerships — no bots or ticket runaround.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:flex sm:flex-wrap">
              <div className="rounded-2xl border border-theme-border bg-theme-soft px-4 py-3">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-theme-muted">Desk Hours</p>
                <p className="mt-1 text-sm font-semibold text-theme-ink">Mon – Sat · 10 AM – 7 PM IST</p>
              </div>
              <div className="rounded-2xl border border-theme-border bg-theme-soft px-4 py-3">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-theme-muted">Order SLA</p>
                <p className="mt-1 rh-mono text-sm font-semibold text-[#009E04] dark:text-[#CCFF00]">Under 4 hrs</p>
              </div>
            </div>
          </div>

          {/* Department Routing Cards */}
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {TOPICS.map((topic) => {
              const Icon = topic.icon;
              const isActive = topic.id === selectedTopic;
              return (
                <button
                  key={topic.id}
                  type="button"
                  onClick={() => setSelectedTopic(topic.id)}
                  className={`rounded-3xl border p-6 text-left transition-all ${
                    isActive
                      ? 'border-[#0d0f0d] bg-[#0d0f0d] text-white shadow-lg dark:border-[#CCFF00] dark:bg-[#141714]'
                      : 'border-theme-border bg-theme-soft text-theme-ink hover:border-[#0d0f0d]/40 dark:hover:border-[#CCFF00]/45'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                        isActive
                          ? 'bg-[#CCFF00] text-black'
                          : 'bg-theme-card text-[#009E04] border border-theme-border dark:text-[#CCFF00]'
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <span
                      className={`rh-mono text-[11px] font-semibold ${
                        isActive ? 'text-[#CCFF00]' : 'text-theme-muted'
                      }`}
                    >
                      {topic.sla}
                    </span>
                  </div>
                  <h2 className="mt-4 text-base font-semibold">{topic.title}</h2>
                  <p className={`mt-1.5 text-xs leading-5 ${isActive ? 'text-neutral-300' : 'text-theme-muted'}`}>
                    {topic.subtitle}
                  </p>
                  <p
                    className={`mt-4 rh-mono text-xs font-medium ${
                      isActive ? 'text-[#CCFF00]' : 'text-[#009E04] dark:text-[#CCFF00]'
                    }`}
                  >
                    {topic.recipient}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Main Two-Column Contact Desk */}
      <main className="mx-auto max-w-6xl px-6 py-12">
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Left: Structured Message Composer */}
          <div className="lg:col-span-7">
            <div className="rh-surface-panel p-7 md:p-9">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-theme-border pb-5">
                <div>
                  <p className="rh-kicker">Message Composer</p>
                  <h2 className="rh-serif mt-1 text-2xl font-normal text-theme-ink md:text-3xl">
                    Write to {activeTopic.title}
                  </h2>
                </div>
                <span className="rh-mono rounded-full border border-theme-border bg-theme-soft px-3 py-1 text-xs font-medium text-theme-ink">
                  To: {activeTopic.recipient}
                </span>
              </div>

              <form onSubmit={handleOpenMailClient} className="mt-6 space-y-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-theme-muted">
                      Your Name
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Aarav Sharma"
                      className="rh-input"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-theme-muted">
                      Registered Email
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="rh-input"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-theme-muted">
                    Order ID / Razorpay Payment ID <span className="font-normal normal-case text-theme-muted">(optional)</span>
                  </label>
                  <input
                    type="text"
                    value={orderId}
                    onChange={(e) => setOrderId(e.target.value)}
                    placeholder="e.g. pay_Q1abcXYZ123 or Order UUID"
                    className="rh-input rh-mono"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-theme-muted">
                    How can we help?
                  </label>
                  <textarea
                    required
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share a quick summary, screenshot context, or the phone number used at checkout..."
                    className="rh-input min-h-[140px] resize-y"
                  />
                </div>

                {formNotice && (
                  <div className="rounded-2xl border border-[#00C805]/30 bg-[#00C805]/10 px-4 py-3 text-xs leading-5 text-theme-ink">
                    {formNotice}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button type="submit" className="rh-pill-dark">
                    <Send className="h-4 w-4" />
                    Open in Email App
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      copyText(
                        'inquiry',
                        `To: ${activeTopic.recipient}\nSubject: [PaperPe · ${activeTopic.title}]\n\n${buildFormattedDetails()}`
                      )
                    }
                    className="rh-pill-outline-light"
                  >
                    {copiedKey === 'inquiry' ? (
                      <>
                        <Check className="h-4 w-4 text-[#009E04] dark:text-[#CCFF00]" /> Copied inquiry
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" /> Copy inquiry
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Right: Direct Inboxes, Quick Self-Service & FAQs */}
          <div className="space-y-6 lg:col-span-5">
            {/* Direct Inboxes */}
            <div className="rh-surface-panel p-6">
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-[#009E04] dark:text-[#CCFF00]" />
                <h3 className="text-sm font-semibold uppercase tracking-wider text-theme-ink">
                  Direct Email Desks
                </h3>
              </div>

              <div className="mt-4 divide-y divide-theme-border">
                {DIRECT_INBOXES.map((item) => (
                  <div key={item.email} className="flex items-center justify-between gap-3 py-3.5 first:pt-0 last:pb-0">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-theme-ink">{item.label}</p>
                      <a
                        href={`mailto:${item.email}`}
                        className="rh-mono mt-0.5 block truncate text-sm font-medium text-[#009E04] hover:underline dark:text-[#CCFF00]"
                      >
                        {item.email}
                      </a>
                      <p className="text-[11px] text-theme-muted">{item.note}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyText(item.email, item.email)}
                      aria-label={`Copy ${item.email}`}
                      className="inline-flex shrink-0 items-center gap-1 rounded-full border border-theme-border bg-theme-soft px-3 py-1.5 text-xs font-medium text-theme-ink transition-colors hover:border-theme-ink"
                    >
                      {copiedKey === item.email ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#009E04] dark:text-[#CCFF00]" /> Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" /> Copy
                        </>
                      )}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Official Social Channels */}
            <div className="rh-surface-panel p-6">
              <div className="flex items-center gap-2">
                <Share2 className="h-4 w-4 text-[#009E04] dark:text-[#CCFF00]" />
                <h3 className="text-sm font-semibold uppercase tracking-wider text-theme-ink">
                  Official Social Channels
                </h3>
              </div>

              <div className="mt-4 grid gap-2.5">
                {SOCIAL_CHANNELS.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between gap-3 rounded-2xl border border-theme-border bg-theme-soft px-4 py-3 transition-colors hover:border-[#0d0f0d] dark:hover:border-[#CCFF00]/50"
                  >
                    <div className="flex min-w-0 items-center gap-3.5">
                      <SocialPlatformIcon id={item.id} />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-theme-ink">{item.platform}</span>
                          <span className="rh-mono text-xs font-medium text-[#009E04] dark:text-[#CCFF00]">
                            {item.handle}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-theme-muted">{item.note}</p>
                      </div>
                    </div>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-theme-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-theme-ink" />
                  </a>
                ))}
              </div>
            </div>

            {/* Self-Service Shortcuts */}
            <div className="rh-surface-panel p-6">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-[#009E04] dark:text-[#CCFF00]" />
                <h3 className="text-sm font-semibold uppercase tracking-wider text-theme-ink">
                  Faster Self-Service
                </h3>
              </div>

              <div className="mt-4 grid gap-2.5">
                {[
                  {
                    href: '/dashboard',
                    title: 'Download purchased indicators',
                    desc: 'Access files & order receipts anytime',
                    icon: FileText,
                  },
                  {
                    href: '/forgot-password',
                    title: 'Account & login recovery',
                    desc: 'Google OAuth & email password steps',
                    icon: KeyRound,
                  },
                  {
                    href: '/legal/refund',
                    title: 'Refund eligibility & timeline',
                    desc: '5–7 business day processing details',
                    icon: RefreshCw,
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className="group flex items-center justify-between rounded-2xl border border-theme-border bg-theme-soft px-4 py-3 transition-colors hover:border-[#0d0f0d] dark:hover:border-[#CCFF00]/50"
                    >
                      <div className="flex items-center gap-3">
                        <Icon className="h-4 w-4 text-[#009E04] dark:text-[#CCFF00]" />
                        <div>
                          <p className="text-sm font-semibold text-theme-ink">{item.title}</p>
                          <p className="text-xs text-theme-muted">{item.desc}</p>
                        </div>
                      </div>
                      <ArrowUpRight className="h-4 w-4 text-theme-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-theme-ink" />
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* Compact FAQ */}
            <div className="rh-surface-panel p-6">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-theme-ink">
                Quick Answers
              </h3>
              <div className="mt-3 divide-y divide-theme-border">
                {CONTACT_FAQS.map((item, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div key={item.q} className="py-3 first:pt-1 last:pb-0">
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? null : idx)}
                        className="flex w-full items-center justify-between gap-3 text-left text-sm font-semibold text-theme-ink"
                      >
                        <span>{item.q}</span>
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 text-theme-muted transition-transform ${
                            isOpen ? 'rotate-180 text-[#009E04] dark:text-[#CCFF00]' : ''
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <p className="mt-2 text-xs leading-5 text-theme-muted">{item.a}</p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
