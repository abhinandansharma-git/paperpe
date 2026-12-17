import { buildRouteMetadata } from '@/lib/seo/catalog';
export const metadata = buildRouteMetadata('/legal/privacy');

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-theme-bg text-theme-ink transition-colors">
      <section className="border-b border-theme-border bg-theme-soft px-6 py-14 text-theme-ink">
        <div className="mx-auto max-w-4xl">
          <p className="rh-kicker">Legal</p>
          <h1 className="rh-serif mt-3 text-4xl font-normal text-theme-ink">Privacy Policy</h1>
          <p className="mt-2 text-sm text-theme-muted">Last updated: December 2026</p>
        </div>
      </section>

      <div className="mx-auto max-w-4xl px-6 py-12">
        <div className="space-y-8 text-[15px] leading-7 text-theme-muted">
          <section>
            <h2 className="rh-serif mb-3 text-2xl font-normal text-theme-ink">1. Information We Collect</h2>
            <p>When you use PaperPe, we collect the following information:</p>
            <ul className="ml-5 mt-2 list-disc space-y-1">
              <li><strong className="text-theme-ink">Account information</strong> includes your name, email address and account identifier. If you sign in with Google or Facebook, we receive your account information through Firebase Authentication.</li>
              <li><strong className="text-theme-ink">Virtual Trading &amp; Journal Data:</strong> Simulated paper orders, emotion/setup tags, challenge progress, and optional AI Coach digest preferences</li>
              <li><strong className="text-theme-ink">Payment Information:</strong> Order ID, payment status (processed by Razorpay — we do not store card details)</li>
              <li><strong className="text-theme-ink">Usage data</strong> includes pages visited, features used and article button clicks. We use a random click ID in browser session storage to measure whether a new profile is created within 30 minutes of a click. Click records contain no account name or email address.</li>
              <li><strong className="text-theme-ink">Device Information:</strong> Browser type, IP address, operating system</li>
            </ul>
          </section>

          <section>
            <h2 className="rh-serif mb-3 text-2xl font-normal text-theme-ink">2. How We Use Your Information</h2>
            <ul className="ml-5 list-disc space-y-1">
              <li>To provide and maintain our services</li>
              <li>To process payments and deliver purchased products</li>
              <li>To send transactional emails (purchase confirmations, welcome emails)</li>
              <li>To improve our platform and user experience</li>
              <li>To send occasional product updates (you can unsubscribe anytime)</li>
            </ul>
          </section>

          <section>
            <h2 className="rh-serif mb-3 text-2xl font-normal text-theme-ink">3. Data Storage and Security</h2>
            <p>Your data is stored securely on Supabase with encryption in transit (HTTPS) and at rest. We do not store payment card information — all payment processing is handled by Razorpay, a PCI-DSS compliant payment gateway.</p>
          </section>

          <section>
            <h2 className="rh-serif mb-3 text-2xl font-normal text-theme-ink">4. Third-Party Services</h2>
            <ul className="ml-5 mt-2 list-disc space-y-1">
              <li><strong className="text-theme-ink">Firebase Authentication</strong> supports email and password, Google Sign-In and Facebook Login.</li>
              <li><strong className="text-theme-ink">Supabase</strong> — for database, virtual trade ledger, and private indicator delivery storage</li>
              <li><strong className="text-theme-ink">Razorpay</strong> — for PCI-DSS compliant indicator checkout and webhook verification</li>
              <li><strong className="text-theme-ink">Resend</strong> — for transactional emails and optional weekly AI Coach digests</li>
              <li><strong className="text-theme-ink">Vercel</strong> — for application hosting</li>
            </ul>
          </section>

          <section>
            <h2 className="rh-serif mb-3 text-2xl font-normal text-theme-ink">5. Cookies</h2>
            <p>We use essential cookies for authentication sessions. We do not use advertising or tracking cookies.</p>
          </section>

          <section id="data-deletion">
            <h2 className="rh-serif mb-3 text-2xl font-normal text-theme-ink">6. Your Rights</h2>
            <ul className="ml-5 mt-2 list-disc space-y-1">
              <li>Access the personal data we hold about you</li>
              <li>Request correction of inaccurate data</li>
              <li>Request deletion of your account and associated data</li>
              <li>Unsubscribe from marketing emails at any time</li>
            </ul>
            <p className="mt-2">
              To exercise these rights, email{' '}
              <a href="mailto:hello@paperpe.in" className="font-semibold text-[#009E04] hover:underline dark:text-[#CCFF00]">
                hello@paperpe.in
              </a>. To request deletion of your PaperPe account and data received through Facebook Login, send the request from the email address associated with your PaperPe account. The retention terms below apply to purchase records.
            </p>
          </section>

          <section>
            <h2 className="rh-serif mb-3 text-2xl font-normal text-theme-ink">7. Data Retention &amp; Eligibility</h2>
            <p>We retain your account data while your account is active and purchase records for 7 years as required by Indian tax law. PaperPe is not intended for users under 18 years of age.</p>
          </section>
        </div>
      </div>
    </div>
  );
}
