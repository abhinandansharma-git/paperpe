export const metadata = {
  title: 'Terms of Service | PaperPe',
  description: 'Terms of Service for PaperPe - Indian Stock Market Tools',
};

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-theme-bg text-theme-ink transition-colors">
      <section className="border-b border-theme-border bg-theme-soft px-6 py-14 text-theme-ink">
        <div className="mx-auto max-w-4xl">
          <p className="rh-kicker">Legal</p>
          <h1 className="rh-serif mt-3 text-4xl font-normal text-theme-ink">Terms of Service</h1>
          <p className="mt-2 text-sm text-theme-muted">Last updated: March 2025</p>
        </div>
      </section>

      <div className="mx-auto max-w-4xl px-6 py-12">
        <div className="space-y-8 text-[15px] leading-7 text-theme-muted">
          <section>
            <h2 className="rh-serif mb-3 text-2xl font-normal text-theme-ink">1. Acceptance of Terms</h2>
            <p>By accessing or using PaperPe (&quot;the Platform&quot;), you agree to be bound by these Terms of Service. PaperPe is operated by PaperPe Technologies and is intended for users in India.</p>
          </section>

          <section>
            <h2 className="rh-serif mb-3 text-2xl font-normal text-theme-ink">2. Description of Services</h2>
            <p>PaperPe provides educational tools, indicators, and resources for Indian stock market participants including:</p>
            <ul className="ml-5 mt-2 list-disc space-y-1">
              <li>Technical analysis indicators (Pine Script files)</li>
              <li>Paper trading simulators</li>
              <li>Market learning resources and calculators</li>
              <li>Portfolio tracking tools</li>
            </ul>
            <p className="mt-3">All content is for <strong className="text-theme-ink">educational and informational purposes only</strong>. Nothing on PaperPe constitutes financial advice, investment advice, or a recommendation to buy or sell any security.</p>
          </section>

          <section>
            <h2 className="rh-serif mb-3 text-2xl font-normal text-theme-ink">3. User Accounts</h2>
            <p>You must provide accurate information when creating an account. You are responsible for maintaining the security of your account credentials and may not share your account with third parties.</p>
          </section>

          <section>
            <h2 className="rh-serif mb-3 text-2xl font-normal text-theme-ink">4. Purchases and Payments</h2>
            <p>All purchases on PaperPe are processed securely via Razorpay in Indian Rupees (INR). Digital products (Pine Script indicators and tools) are delivered electronically and are non-transferable.</p>
          </section>

          <section className="rounded-3xl border border-[#FF5000]/30 bg-[#FF5000]/[0.06] p-6">
            <h2 className="rh-serif mb-3 text-2xl font-normal text-[#FF5000]">
              5. Intellectual Property &amp; Anti-Sharing Policy
            </h2>
            <p className="mb-3 font-semibold text-theme-ink">
              Violation of license restrictions may result in account termination and legal action.
            </p>
            <p>
              All Pine Script indicators, tools, scripts, and materials purchased from PaperPe are the exclusive intellectual property of PaperPe Technologies, protected under the Copyright Act, 1957 (India) and applicable international copyright laws.
            </p>
            <div className="mt-4">
              <p className="font-semibold text-theme-ink">Strictly prohibited:</p>
              <ul className="ml-5 mt-2 list-disc space-y-1 text-theme-muted">
                <li>Sharing, distributing, or forwarding purchased Pine Scripts to third parties</li>
                <li>Uploading scripts to public repositories (GitHub, TradingView public library, etc.)</li>
                <li>Reselling or sublicensing scripts under any arrangement</li>
                <li>Sharing account credentials or publishing script source code publicly</li>
              </ul>
            </div>
            <p className="mt-4 text-sm text-theme-muted">
              Each script purchase is tied to your registered account and email address. Unauthorized distribution may result in permanent termination without refund and civil remedies under the Indian Copyright Act, 1957.
            </p>
          </section>

          <section>
            <h2 className="rh-serif mb-3 text-2xl font-normal text-theme-ink">6. Disclaimer of Liability</h2>
            <p>PaperPe provides tools for educational purposes only and is not registered with SEBI as an investment advisor. Trading in equities and derivatives involves substantial risk of loss.</p>
          </section>

          <section>
            <h2 className="rh-serif mb-3 text-2xl font-normal text-theme-ink">7. Prohibited Activities &amp; Termination</h2>
            <p>Using the platform for unlawful activity, reverse engineering proprietary tools, or creating duplicate accounts to bypass limits may result in immediate account suspension. These terms are governed by the laws of India.</p>
          </section>

          <section>
            <h2 className="rh-serif mb-3 text-2xl font-normal text-theme-ink">8. Contact</h2>
            <p>
              Questions regarding these terms:{' '}
              <a href="mailto:hello@paperpe.in" className="font-semibold text-[#009E04] hover:underline dark:text-[#CCFF00]">
                hello@paperpe.in
              </a>
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
