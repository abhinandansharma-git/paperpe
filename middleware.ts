import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const ADMIN_EMAIL = 'data.abhinandan73@gmail.com';

const ROOT_DOMAIN = (process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'paperpe.in').toLowerCase();

// Subdomain routing map (supports calculators.paperpe.in & dedicated subdomains per calculator)
const SUBDOMAIN_ROUTES: Record<string, string> = {
  calculators: '/tools',
  tools: '/tools',
  interest: '/tools/interest',
  sip: '/tools/sip',
  emi: '/tools/emi',
  fd: '/tools/fd-rd-ppf',
  rd: '/tools/fd-rd-ppf',
  ppf: '/tools/fd-rd-ppf',
  'fd-rd-ppf': '/tools/fd-rd-ppf',
  cagr: '/tools/cagr-xirr',
  xirr: '/tools/cagr-xirr',
  'cagr-xirr': '/tools/cagr-xirr',
  swp: '/tools/swp',
  fire: '/tools/swp',
  mtf: '/tools/mtf',
  margin: '/tools/margin',
  brokerage: '/tools/brokerage',
  'brokerage-calculator': '/tools/brokerage',
  'position-size': '/tools/position-size',
  'position-sizing': '/tools/position-size',
  sizing: '/tools/position-size',
  'fo-sizing': '/position-sizing-calculator',
  'position-sizing-calculator': '/position-sizing-calculator',
  vix: '/tools/vix-range',
  'vix-range': '/tools/vix-range',
  pivots: '/tools/pivots',
  fibonacci: '/tools/pivots',
  mcx: '/tools/mcx-tick',
  'mcx-tick': '/tools/mcx-tick',
  tax: '/tools/tax-turnover',
  turnover: '/tools/tax-turnover',
  'tax-turnover': '/tools/tax-turnover',
  drawdown: '/tools/drawdown-risk',
  'drawdown-risk': '/tools/drawdown-risk',
  expectancy: '/tools/expectancy',
  kelly: '/tools/expectancy',
  averaging: '/tools/averaging',
  greeks: '/calculator',
  bsm: '/calculator',
  calculator: '/calculator',
  maxpain: '/max-pain',
  'max-pain': '/max-pain',
  pcr: '/pcr',
  payoff: '/options-pl-calculator',
  'options-pl': '/options-pl-calculator',
};

function resolveSubdomainRewrite(req: NextRequest): string | null {
  const rawHost = (req.headers.get('x-forwarded-host') || req.headers.get('host') || '')
    .split(',')[0]
    .split(':')[0]
    .trim()
    .toLowerCase();
  const parts = rawHost.split('.');
  const isCustomRootSub = parts.length >= 3 && rawHost.endsWith(`.${ROOT_DOMAIN}`);
  const isLocalSub = parts.length === 2 && parts[1] === 'localhost';
  if (!isCustomRootSub && !isLocalSub) return null;

  const sub = parts[0];
  if (!sub || sub === 'www') return null;

  const { pathname } = req.nextUrl;
  if (pathname.startsWith('/_next') || pathname.startsWith('/api')) return null;

  if (sub === 'calculators' || sub === 'tools') {
    if (pathname === '/') return '/tools';
    const slug = pathname.replace(/^\//, '');
    if (SUBDOMAIN_ROUTES[slug]) return SUBDOMAIN_ROUTES[slug];
    return null;
  }

  if (pathname === '/' && SUBDOMAIN_ROUTES[sub]) {
    return SUBDOMAIN_ROUTES[sub];
  }

  return null;
}

// ── Rate limiting (in-memory, per Vercel instance) ──
const rateMap = new Map<string, { count: number; reset: number }>();

function isRateLimited(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  if (rateMap.size > 2000) {
    rateMap.forEach((v, k) => {
      if (now > v.reset) rateMap.delete(k);
    });
  }
  const entry = rateMap.get(key);
  if (!entry || now > entry.reset) {
    rateMap.set(key, { count: 1, reset: now + windowMs });
    return false;
  }
  entry.count++;
  return entry.count > limit;
}

// ── Sanitize: block suspicious payloads ──
function hasSuspiciousInput(url: string): boolean {
  const suspicious = [
    /(\.\.\/)/, // path traversal
    /<script/i, // XSS
    /javascript:/i, // XSS
    /on(error|load|click)=/i, // event handler injection
    /union\s+select/i, // SQL injection
    /;\s*(drop|delete|insert|update)\s/i, // SQL injection
    /';\s*--/, // SQL comment injection
    /\$\{.*\}/, // template injection
    /%00/, // null byte
  ];
  return suspicious.some(p => p.test(url));
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const rawHost = (req.headers.get('x-forwarded-host') || req.headers.get('host') || '')
    .split(',')[0]
    .split(':')[0]
    .trim()
    .toLowerCase();

  // Consolidate www.paperpe.in onto canonical apex paperpe.in so GSC clicks aren't split
  if (rawHost === `www.${ROOT_DOMAIN}` && !pathname.startsWith('/api/')) {
    const canonicalUrl = new URL(req.nextUrl.pathname + req.nextUrl.search, `https://${ROOT_DOMAIN}`);
    return NextResponse.redirect(canonicalUrl, 308);
  }

  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || req.headers.get('x-real-ip') || 'unknown';
  const url = req.nextUrl.toString();

  // ── Block suspicious requests ──
  if (hasSuspiciousInput(decodeURIComponent(url))) {
    return NextResponse.json({ error: 'Blocked' }, { status: 400 });
  }

  // ── Block common attack paths ──
  const blocked = [
    '/api/env', '/.env', '/wp-admin', '/wp-login', '/phpinfo',
    '/admin.php', '/.git', '/config', '/debug', '/trace',
    '/actuator', '/.well-known/security.txt',
  ];
  if (blocked.some(b => pathname.toLowerCase().startsWith(b))) {
    return new NextResponse(null, { status: 404 });
  }

  // ── Rate limiting per route type ──
  if (pathname.startsWith('/api/auth/forgot-password')) {
    if (isRateLimited(`auth-reset:${ip}`, 5, 60_000)) {
      return NextResponse.json({ error: 'Too many reset attempts. Please try again in a minute.' }, { status: 429 });
    }
  }

  if (pathname.startsWith('/api/auth/check-email')) {
    if (isRateLimited(`auth-check:${ip}`, 8, 60_000)) {
      return NextResponse.json({ error: 'Too many lookup requests. Please wait a minute.' }, { status: 429 });
    }
  }

  if (pathname.startsWith('/api/payment')) {
    if (isRateLimited(`pay:${ip}`, 10, 60_000)) {
      return NextResponse.json({ error: 'Too many payment requests. Try again later.' }, { status: 429 });
    }
  }

  if (pathname.startsWith('/api/email/inbound')) {
    if (isRateLimited(`email-inbound:${ip}`, 60, 60_000)) {
      return NextResponse.json({ error: 'Too many webhook requests.' }, { status: 429 });
    }
  } else if (pathname.startsWith('/api/email')) {
    if (isRateLimited(`email:${ip}`, 5, 60_000)) {
      return NextResponse.json({ error: 'Too many email requests.' }, { status: 429 });
    }
  }

  if (pathname.startsWith('/api/download')) {
    if (isRateLimited(`dl:${ip}`, 20, 60_000)) {
      return NextResponse.json({ error: 'Download limit reached.' }, { status: 429 });
    }
  }

  if (pathname.startsWith('/api/waitlist')) {
    if (isRateLimited(`wl:${ip}`, 3, 60_000)) {
      return NextResponse.json({ error: 'Too many requests.' }, { status: 429 });
    }
  }

  if (pathname.startsWith('/api/agents')) {
    if (isRateLimited(`agent:${ip}`, 5, 60_000)) {
      return NextResponse.json({ error: 'Too many requests.' }, { status: 429 });
    }
  }

  if (pathname.startsWith('/api/market')) {
    if (isRateLimited(`market:${ip}`, 30, 60_000)) {
      return NextResponse.json({ error: 'Too many requests.' }, { status: 429 });
    }
  }

  // ── Global rate limit — 100 requests/minute per IP ──
  if (pathname.startsWith('/api/')) {
    if (isRateLimited(`global:${ip}`, 100, 60_000)) {
      return NextResponse.json({ error: 'Rate limit exceeded.' }, { status: 429 });
    }
  }

  // /admin auth is enforced client-side (Supabase session in browser localStorage).

  // ── Block direct access to API internals ──
  if (pathname.startsWith('/api/admin')) {
    const authHeader = req.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
  }

  // ── Subdomain routing for calculators (e.g. calculators.paperpe.in, interest.paperpe.in) ──
  const rewriteTarget = resolveSubdomainRewrite(req);
  if (rewriteTarget) {
    const rewriteUrl = req.nextUrl.clone();
    rewriteUrl.pathname = rewriteTarget;
    const res = NextResponse.rewrite(rewriteUrl);
    res.headers.delete('Server');
    res.headers.delete('X-Powered-By');
    return res;
  }

  // ── Response with security headers ──
  const res = NextResponse.next();

  // Remove server info
  res.headers.delete('Server');
  res.headers.delete('X-Powered-By');

  return res;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|svg|webp|ico|css|js|map)).*)',
  ],
};
