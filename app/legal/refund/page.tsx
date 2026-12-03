export const metadata = {
  title: 'Refund Policy | PaperPe',
  description: 'Refund and Cancellation Policy for PaperPe',
};

export default function RefundPage() {
  return (
    <div className="min-h-screen bg-theme-bg text-theme-ink transition-colors">
      <section className="border-b border-theme-border bg-theme-soft px-6 py-14 text-theme-ink">
        <div className="mx-auto max-w-4xl">
          <p className="rh-kicker">Legal</p>
          <h1 className="rh-serif mt-3 text-4xl font-normal text-theme-ink">Refund &amp; Cancellation Policy</h1>
          <p className="mt-2 text-sm text-theme-muted">Last updated: March 2025</p>
        </div>
      </section>

      <div className="mx-auto max-w-4xl px-6 py-12">
        <div className="space-y-8 text-[15px] leading-7 text-theme-muted">
          <section>
            <h2 className="rh-serif mb-3 text-2xl font-normal text-theme-ink">1. Digital Products Policy</h2>
            <p>PaperPe sells digital products including Pine Script indicators, trading tools, and educational resources. Because digital goods cannot be returned once accessed, <strong className="text-theme-ink">all sales are final by default</strong>.</p>
          </section>

          <section>
            <h2 className="rh-serif mb-3 text-2xl font-normal text-theme-ink">2. Eligible Refund Cases</h2>
            <ul className="ml-5 mt-2 list-disc space-y-2">
              <li><strong className="text-theme-ink">Duplicate Payment:</strong> Charged more than once for the same product</li>
              <li><strong className="text-theme-ink">Payment Deducted on Failed Order:</strong> Amount debited without confirmed order</li>
              <li><strong className="text-theme-ink">Product Not Delivered:</strong> Access not delivered within 24 hours of verified payment</li>
              <li><strong className="text-theme-ink">Verified Technical Defect:</strong> Product fails to operate as documented due to a defect on our end</li>
            </ul>
          </section>

          <section>
            <h2 className="rh-serif mb-3 text-2xl font-normal text-theme-ink">3. How to Request a Refund</h2>
            <p>
              Email{' '}
              <a href="mailto:hello@paperpe.in" className="font-semibold text-[#009E04] hover:underline dark:text-[#CCFF00]">
                hello@paperpe.in
              </a>{' '}
              within <strong className="text-theme-ink">7 days</strong> of purchase with your registered email, Order ID / Payment ID, and reason.
            </p>
          </section>

          <section>
            <h2 className="rh-serif mb-3 text-2xl font-normal text-theme-ink">4. Refund Processing</h2>
            <p>Approved refunds are processed within <strong className="text-theme-ink">5–7 business days</strong> to your original payment method (UPI/Net Banking: 2–3 days, Cards: 5–7 days, Wallets: 1–2 days).</p>
          </section>
        </div>
      </div>
    </div>
  );
}
