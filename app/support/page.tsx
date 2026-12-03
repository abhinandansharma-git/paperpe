import Link from 'next/link';

export const metadata = {
  title: 'Support | PaperPe',
  description: 'Account and purchase support for PaperPe users.',
};

export default function SupportPage() {
  return (
    <div className="min-h-screen bg-theme-soft text-theme-ink transition-colors">
      <section className="border-b border-theme-border bg-theme-bg px-6 py-16 text-theme-ink">
        <div className="mx-auto max-w-3xl">
          <p className="rh-kicker">Support</p>
          <h1 className="rh-serif mt-3 text-4xl font-normal text-theme-ink md:text-5xl">
            Need help with your account or order?
          </h1>
          <p className="mt-4 text-base leading-7 text-theme-muted">
            Email your order ID and registered address to our support desk. For manual WhatsApp deliveries, include the phone number used at checkout.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-3xl px-6 py-12">
        <div className="rh-surface-panel p-7">
          <p className="text-xs font-semibold uppercase tracking-wider text-theme-muted">Support Inbox</p>
          <a href="mailto:hello@paperpe.in" className="mt-2 inline-block text-2xl font-semibold text-theme-ink hover:text-[#009E04] dark:hover:text-[#CCFF00]">
            hello@paperpe.in
          </a>
          <p className="mt-3 text-sm text-theme-muted">
            Include your order ID, Razorpay payment ID, and a short note so we can resolve it quickly.
          </p>
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/dashboard" className="rh-pill-dark">
            Back to Dashboard
          </Link>
          <Link href="/contact" className="rh-pill-outline-light">
            Contact Page
          </Link>
        </div>
      </div>
    </div>
  );
}
