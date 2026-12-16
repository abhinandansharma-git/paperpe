/**
 * Canonical @paperpe.in addresses.
 * Resend Inbound (`app/api/email/inbound`) receives all non-noreply @paperpe.in aliases
 * and forwards them to the founder inbox; all outgoing mail renders with PaperPe branding.
 */
export const EMAIL = {
  /** Public contact on site, legal, footer */
  hello: 'hello@paperpe.in',
  /** User problems, downloads, “reply to this email” */
  support: 'support@paperpe.in',
  /** Daily business ops */
  office: 'office@paperpe.in',
  /** Razorpay invoices, billing & checkout recovery */
  billing: 'billing@paperpe.in',
  /** Platform & vendor registrations */
  admin: 'admin@paperpe.in',
  /** Founder direct & outreach */
  founder: 'founder@paperpe.in',
  /** Partnerships, creators & campus rooms */
  partners: 'partners@paperpe.in',
  /** Media & press requests */
  press: 'press@paperpe.in',
  /** Vulnerability & security reports */
  security: 'security@paperpe.in',
  /** Terms, privacy & compliance */
  legal: 'legal@paperpe.in',
  privacy: 'privacy@paperpe.in',
  abuse: 'abuse@paperpe.in',
  postmaster: 'postmaster@paperpe.in',
  /** App automated transactional sends */
  noreply: 'noreply@paperpe.in',
} as const;

export const PUBLIC_CONTACT_EMAIL = EMAIL.hello;
export const REPLY_TO_SUPPORT = EMAIL.support;

/** Admin manual & automated send — Resend From headers */
export const ADMIN_FROM_OPTIONS = {
  hello: `PaperPe <${EMAIL.hello}>`,
  support: `PaperPe Support <${EMAIL.support}>`,
  office: `PaperPe Office <${EMAIL.office}>`,
  billing: `PaperPe Billing <${EMAIL.billing}>`,
  founder: `Abhinandan · PaperPe <${EMAIL.founder}>`,
  partners: `PaperPe Partnerships <${EMAIL.partners}>`,
  admin: `PaperPe Operations <${EMAIL.admin}>`,
  security: `PaperPe Security <${EMAIL.security}>`,
  legal: `PaperPe Legal <${EMAIL.legal}>`,
  press: `PaperPe Press <${EMAIL.press}>`,
  noreply: `PaperPe <${EMAIL.noreply}>`,
} as const;

export type AdminFromKey = keyof typeof ADMIN_FROM_OPTIONS;
