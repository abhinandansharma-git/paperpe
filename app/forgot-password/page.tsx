import Link from 'next/link';

export const metadata = {
  title: 'Reset Password | PaperPe',
  description: 'Password reset guidance for PaperPe accounts.',
};

export default function ForgotPasswordPage() {
  return (
    <div className="min-h-screen bg-theme-soft text-theme-ink transition-colors">
      <section className="border-b border-theme-border bg-theme-bg px-6 py-16 text-theme-ink">
        <div className="mx-auto max-w-3xl">
          <p className="rh-kicker">Password Help</p>
          <h1 className="rh-serif mt-3 text-4xl font-normal text-theme-ink md:text-5xl">
            Need to recover your account?
          </h1>
          <p className="mt-4 text-base leading-7 text-theme-muted">
            PaperPe sign-in works fastest with Google. If you created an email-password account and lost access, write from your registered email and we will help recover it.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-3xl px-6 py-12">
        <div className="rh-surface-panel p-7">
          <p className="text-xs font-semibold uppercase tracking-wider text-theme-muted">Recovery Desk</p>
          <a
            href="mailto:hello@paperpe.in?subject=PaperPe%20password%20reset"
            className="mt-2 inline-block text-2xl font-semibold text-theme-ink hover:text-[#009E04] dark:hover:text-[#CCFF00]"
          >
            hello@paperpe.in
          </a>
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/login" className="rh-pill-dark">
            Back to Login
          </Link>
          <Link href="/contact" className="rh-pill-outline-light">
            Contact Support
          </Link>
        </div>
      </div>
    </div>
  );
}
