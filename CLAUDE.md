# CLAUDE.md - PaperPe Project

## FIRST: Start dev server
```bash
npm run dev
```
Then open http://localhost:3001 to see changes.

## What is PaperPe?
India\'s first paper trading platform for MCX & F&O. Practice trading with ₹10 lakh virtual capital, test strategies, learn without losing real money.

**Domains:** paperpe.in, *.paperpe.in (23 Vercel-managed calculator subdomains), mocktrade.in
**Twitter:** @paperpe_in
**Reddit:** u/Paperpe_in

## Current Progress: Robinhood Redesign, Brand Logo, Multi-Domain SEO & Production Deploy

All public pages, 22 trading & wealth calculators, auth flows, contact desk, blog/learning routes, and admin dashboard use the Robinhood-inspired editorial design system with Light & Dark themes, PaperPe logo branding, dynamic host-aware sitemaps/SEO across all 23 calculator subdomains, Firebase Auth (`paperpe-in`) synced to Supabase Postgres (`zsxubslaqamfsovkbxhi`), and Instagram Studio automation — deployed live on Vercel (`https://paperpe.in`, latest commit `ffba043`) and backed by `abhinandansharma-git/paperpe` (`master`).

### Completed:
- [x] **Design system & tokens** — `Newsreader` editorial serif + `GeistSans` + `JetBrains Mono`, neon volt (`#CCFF00`) & market accents (`#00C805` / `#FF5000`), Light (`#ffffff` / `#f4f6f1` / `#0d0f0d`) and Dark (`#000000` / `#0b0d0b` / `#121512` / `#f7f8f5`) CSS variables in `app/globals.css` and `tailwind.config.ts`
- [x] **Light / Dark theme contrast & Tailwind config fix (`ec3dc24`)** — Removed legacy `tailwind.config.js` that shadowed `tailwind.config.ts` (`darkMode: 'class'` and `theme.*` tokens), preventing OS dark-mode leaks on white surfaces; fixed neon `#CCFF00` / green Light-mode contrast across homepage metrics/chart dots, hero pills, SVG gauges, table highlights, and `app/leaderboard/page.tsx`
- [x] **Light / Dark theme switcher** — `components/ThemeProvider.tsx` (`paperpe-theme` `localStorage`, defaults to dark), anti-flash script in `app/layout.tsx`, and `Sun`/`Moon` toggle buttons in `components/SiteNav.tsx` and `app/admin/page.tsx`
- [x] **Brand Logo Rollout (`ec3dc24`)** — Built cropped Light & Dark emblem/lockup assets (`public/brand/logo-mark*.png`, `logo-full*.png`, `1200x630` `og-card.png`) plus favicons & PWA icons (`favicon.ico`, `16x16`, `32x32`, `apple-touch-icon`, `icon-192`, `icon-512`) from `logo/logo-transparent.png`; added `components/BrandLogo.tsx` across `SiteNav`, `SiteFooter`, `/admin`, `/login`, `/signup`, sub-layouts, `manifest.json`, and `app/api/instagram/card/route.ts`
- [x] **22 Free Calculators (`app/tools/` + `components/CalculatorShell.tsx`)** — Added 14 new calculators (`interest`, `sip`, `fd-rd-ppf`, `cagr-xirr`, `emi`, `swp`, `mtf`, `drawdown-risk`, `expectancy`, `averaging`, `vix-range`, `pivots`, `mcx-tick`, `tax-turnover`) alongside existing 8 F&O/live NSE tools (`calculator`, `position-size`, `brokerage`, `margin`, `max-pain`, `pcr`, `options-pl-calculator`, `position-sizing-calculator`), plus searchable `/tools` hub
- [x] **Vercel Subdomain Management & Routing** — Connected Vercel CLI (`abhinandans-projects-3c54f589/paperpe`), attached `*.paperpe.in` wildcard + all 23 individual subdomains (`calculators`, `interest`, `sip`, `fd`, `cagr`, `emi`, `swp`, `mtf`, `margin`, `brokerage`, `position-size`, `fo-sizing`, `vix`, `pivots`, `mcx`, `tax`, `drawdown`, `expectancy`, `averaging`, `greeks`, `maxpain`, `pcr`, `payoff`) with `middleware.ts` edge host rewriting (all 23 verified `HTTP 200` on HTTPS)
- [x] **Multi-Domain SEO, Sitemaps & Google Search Console Readiness (`3340ae5`)** — Added `lib/seo/subdomains.ts`, `lib/seo/catalog.ts`, `components/JsonLd.tsx`, and `components/RouteSeoShell.tsx`; replaced static `robots.txt`/`sitemap.xml` with dynamic host-aware `app/robots.txt/route.ts`, `app/sitemap.xml/route.ts` (75 URLs on `paperpe.in`, host-scoped URLs per subdomain), and `app/sitemap-index.xml/route.ts` (24 sitemaps all returning `HTTP 200` as Googlebot); added 42 route `layout.tsx` metadata wrappers + `app/blog/[slug]/layout.tsx` (`Article` JSON-LD), `Organization`/`WebSite`/`WebApplication` structured data, host-aware self-canonicals, internal subdomain links in `SiteFooter.tsx` & `/tools`, updated `public/llms.txt`, and `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` support
- [x] **Supabase CLI Link, Schema Recovery & Production Switchover (`0684afb`)** — Linked Supabase CLI to active project `zsxubslaqamfsovkbxhi` (*PaperPe Backup*, keeping failed `kxwwinlmihtqtnscdiph` intact for Support), added `supabase/.temp/` to `.gitignore`, applied missing SQL tables (`users`, `paper_trades`, `leaderboard` view, `update_user_stats` trigger, `social_posts`, `waitlist.source/referrer`) via `supabase db query --remote`, verified all 11 tables + private `products` Storage bucket, updated `.env.local` & Vercel (`Production`/`Preview`/`Development`) env vars, and verified live client JS connects to `zsxubslaqamfsovkbxhi.supabase.co`
- [x] **Firebase Auth Migration & Env BOM Fix (`d19357c`, `ffba043`)** — Added `data.abhinandan73@gmail.com` to Firebase CLI (`--account`), created Firebase project `paperpe-in` (`790471565622`) + `PaperPe Web` app, and replaced Supabase Auth across UI & backend routes (`lib/firebase/client.ts`, `lib/firebase/server.ts` with `jose` RS256 JWKS verification + `resolveSupabaseProfile` UUID mapping, `/api/auth/sync`, `/api/account/me`, `/login`, `/signup`, `/dashboard`, `/admin`, `/indicators`, `BuyButton`, `/api/admin/*`, `/api/download/[orderId]`, `/api/payment/verify`, `/api/email/send`, `/api/instagram/post`); updated `next.config.js` CSP for Firebase/Google Auth, stripped PowerShell UTF-8 BOM (`\uFEFF`) from Vercel env vars with defensive `cleanEnv` parsing, and verified live `/login` bundle (`paperpe-m5indbzuh`)
- [x] **Instagram Automation & Studio** — Built `lib/instagram/content.ts` (7 editorial templates across 4 distinct visual styles, weekend/weekday awareness, conversational captions & max 3–4 tags), `app/api/instagram/card/route.ts` (1080×1350 SVG+logo->JPEG via `sharp` for Meta Graph API compliance), `app/api/instagram/post/route.ts` (single & multi-slide carousel publishing with 18h spacing guard), **Instagram Studio** preview/publish tab in `app/admin/page.tsx`, and daily cron (`17 13 * * *`) in `vercel.json`
- [x] **Per-Project Git Auth, Contributor Cleanup & Production Deployment** — Scoped repo-local Git author & credential isolation (`credential.https://github.com.useHttpPath = true`) to `abhinandansharma-git <data.abhinandan73@gmail.com>` while keeping global `poojasriram09` unchanged; rewrote history from `5dcd1e9..HEAD` (`0364125`, `ec3dc24`, `3340ae5`, `9e4cc9b`, `0684afb`) and force-pushed `master` so `poojasriram09` is removed from commit history & GitHub Contributors API; verified live Vercel production build (`● Ready`)
- [x] **Professional Contact Desk** — Redesigned `app/contact/page.tsx` + `components/ContactDesk.tsx` with department routing (`support@`, `hello@`, `office@`), mailto/copy composer, self-service links, and FAQ accordion
- [x] **Resilient local dev & build** — Safe Supabase fallback + `isSupabaseConfigured` guard in `lib/supabase.ts`, `app/login/page.tsx`, and `app/signup/page.tsx`
- [x] **Homepage, Commerce, Account & Admin** — `app/page.tsx`, `app/indicators/page.tsx` (Razorpay + Supabase), `app/dashboard/page.tsx`, `app/trade/page.tsx`, and `app/admin/page.tsx`
- [x] **Legacy cleanup** — Removed unused `components/Header.tsx`, `components/Navigation.tsx`, shadowing `tailwind.config.js`, and outdated static `public/robots.txt` & `public/sitemap.xml`
- [x] **Education, Market Views, Auth & Legal** — `charts`, `options`, `screener`, `today`, `mood`, `news`, `events`, `insider`, `leaderboard`, `contests`, `journal`, `analytics`, `alerts`, `brokers`, `learn`, `blog`, `blog/[slug]`, `login`, `signup`, `forgot-password`, `auth/callback`, `about`, `support`, `legal/*`

### Remaining / Next:
1. Confirm **Google** + **Email/Password** providers and **Authorized domains** (`paperpe.in`, `www.paperpe.in`) in Firebase Console (`paperpe-in`), test end-to-end login on `/login`, and upload indicator `.pine`/`.zip` files via `/admin` to Supabase `products` bucket
2. Add `INSTAGRAM_USER_ID`, `INSTAGRAM_ACCESS_TOKEN`, and `CRON_SECRET` to `.env.local` & Vercel Environment Variables when ready to activate live automated IG publishing
3. Monitor Google Search Console (`paperpe.in` Domain property) as `sitemap-index.xml`, refreshed `sitemap.xml` (75 URLs), and individual subdomain sitemaps finish crawling & indexing
4. Live browser visual QA across Light/Dark modes and mobile breakpoints
5. Product roadmap (next high-leverage simulator upgrades):
   - Persistent Supabase virtual order book, positions, SL/Target triggers & net-of-brokerage MTM P&L engine
   - Live multi-leg options strategy builder & payoff chart wired to `/api/nse`
   - TradingView Pine Script webhook -> PaperPe auto-paper-trading bridge
   - Market Replay "Time Machine" & MCX evening practice desk

### Design Philosophy
**Robinhood-inspired Editorial Finance + High-Contrast Clarity**

- Editorial serif display (`Newsreader`) paired with clean sans (`GeistSans`) and tabular figures (`JetBrains Mono`)
- Theme-aware surfaces (`theme-bg`, `theme-soft`, `theme-card`, `theme-elevated`, `theme-ink`, `theme-muted`, `theme-border`)
- Market-native accents (`#CCFF00` neon volt in dark mode, `#009E04` / `#00C805` bullish green, `#FF5000` bearish orange)
- Mobile-first responsive layouts across calculators, option chain tools, and blog guides

## Stack
- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS (`darkMode: 'class'`) + CSS custom properties
- **Database:** Supabase PostgreSQL (`zsxubslaqamfsovkbxhi`)
- **Authentication:** Firebase Auth (`paperpe-in` — Google OAuth & Email/Password) synced to Supabase `profiles`
- **Payments:** Razorpay (`app/api/payment/*`)

## Key Files
```
tailwind.config.ts        # Theme color tokens & darkMode: 'class'
middleware.ts             # Rate limits, auth checks, & 23 calculator subdomain rewrites
app/
├── layout.tsx            # Root layout, anti-flash theme script, Organization/WebSite JSON-LD, GSC meta support
├── robots.txt/           # Dynamic host-aware robots.txt route handler
├── sitemap.xml/          # Dynamic host-aware sitemap (75 URLs on main domain, scoped per subdomain)
├── sitemap-index.xml/    # Master sitemap index covering paperpe.in + all 23 subdomains
├── globals.css           # Light (:root) & Dark (html.dark) CSS vars + .rh-* utilities
├── page.tsx              # Redesigned landing page
├── indicators/page.tsx   # Pine Script catalog & Razorpay checkout
├── dashboard/page.tsx    # User portfolio, purchases & profile
├── admin/page.tsx        # Light/Dark admin dashboard (orders, users, products, email, Instagram Studio)
├── trade/page.tsx        # Paper trading sandbox preview
├── contact/page.tsx      # Interactive support & inquiry desk
├── blog/ & learn/        # Guides, markdown renderer, courses + blog/[slug] Article JSON-LD metadata
├── login/ signup/ auth/  # Firebase Auth (Google + Email) & session sync callback
├── tools/ & *-calculator/# 22 calculators + host-aware SEO layouts & WebApplication JSON-LD
└── api/                  # NSE, market quotes, Razorpay payment, Firebase/account sync, Instagram card/post & admin APIs

components/
├── BrandLogo.tsx         # Theme-aware PaperPe logo mark component (Light/Dark PNG derivatives)
├── JsonLd.tsx            # Reusable Schema.org JSON-LD injector
├── RouteSeoShell.tsx     # Calculator WebApplication structured data wrapper
├── ThemeProvider.tsx     # Light/Dark context & localStorage persistence
├── CalculatorShell.tsx   # Shared layout & INR formatting across calculators
├── ContactDesk.tsx       # Department-routed message composer & FAQs
├── SiteNav.tsx           # Active navbar + BrandLogo + Light/Dark toggle
└── SiteFooter.tsx        # Active theme-aware footer + all 23 subdomain crawl links

lib/
├── firebase/client.ts    # Firebase Auth client helpers + /api/auth/sync session cookie bridge
├── firebase/server.ts    # RS256 Firebase ID token verification (jose JWKS) & Supabase profile resolution
├── instagram/content.ts  # Editorial Instagram templates & anti-bot rotation engine
├── seo/subdomains.ts     # Client-safe registry of all 23 calculator subdomains
├── seo/catalog.ts        # Host-aware metadata, self-canonical URLs & Schema.org builders
└── supabase.ts           # Supabase client + cleanEnv + isSupabaseConfigured safe fallback

tests/
└── run-commerce-tests.mjs # Commerce & admin fulfillment tests
```

## Commands
Run commands from inside the nested project root (`D:\Antigravity\paperpe-master\paperpe-master`):
```bash
npm run dev       # Dev server (http://localhost:3001)
npm test          # Commerce unit tests (10/10 passing)
npx tsc --noEmit  # TypeScript check (passing)
npm run build     # Production build (77/77 routes passing)
```

## Owner
Abhi (Abhinandan) — @paperpe_in
