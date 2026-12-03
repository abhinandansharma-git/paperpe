# CLAUDE.md - PaperPe Project

## FIRST: Start dev server
```bash
npm run dev
```
Then open http://localhost:3001 to see changes.

## What is PaperPe?
India\'s first paper trading platform for MCX & F&O. Practice trading with ₹10 lakh virtual capital, test strategies, learn without losing real money.

**Domains:** paperpe.in, mocktrade.in
**Twitter:** @paperpe_in
**Reddit:** u/Paperpe_in

## Current Progress: Site-Wide Robinhood Redesign & Light/Dark Theme

All public pages, tools, calculators, auth flows, blog/learning routes, and navigation have been redesigned using a Robinhood-inspired editorial design system with full Light & Dark mode support.

### Completed:
- [x] **Design system & tokens** — `Newsreader` editorial serif + `GeistSans` + `JetBrains Mono`, neon volt (`#CCFF00`) & market accents (`#00C805` / `#FF5000`), high-contrast Light (`#ffffff` / `#f4f6f1` / `#0d0f0d`) and Dark (`#000000` / `#0b0d0b` / `#121512` / `#f7f8f5`) CSS variables in `app/globals.css` and `tailwind.config.ts`
- [x] **Light / Dark theme switcher** — `components/ThemeProvider.tsx` (`paperpe-theme` `localStorage`, defaults to dark), anti-flash script in `app/layout.tsx`, and `Sun`/`Moon` toggle buttons in `components/SiteNav.tsx` (desktop + mobile drawer)
- [x] **Navigation & Footer** — Updated `components/SiteNav.tsx` (dropdown menus, theme toggle, responsive mobile menu, fixed `dark:bg-[#000000]/95` dark header + light/dark dropdown/drawer contrast) and `components/SiteFooter.tsx`
- [x] **Resilient local dev & build without `.env.local`** — Safe placeholder client fallback + `isSupabaseConfigured` flag in `lib/supabase.ts`, with config guards in `app/login/page.tsx` and `app/signup/page.tsx` so all 42 routes render HTTP 200 locally and `npm run build` (63/63 routes) succeeds even before `.env.local` is created
- [x] **Homepage (`app/page.tsx`)** — Ticker strip, hero, metrics bar, sticky 3D phone showcase, markets grid, TradingView indicators showcase, calculators/tools grid, 3-step onboarding (`Sign up → Practice → Master`), FAQ accordion, and CTA manifesto
- [x] **Commerce, Account & Admin** — `app/indicators/page.tsx` (Razorpay + Supabase checkout preserved), `app/dashboard/page.tsx`, `app/trade/page.tsx`, and `app/admin/page.tsx` (Light/Dark theme tokens + header theme switcher)
- [x] **Legacy cleanup** — Removed unused `components/Header.tsx` and `components/Navigation.tsx` (zero active imports)
- [x] **Market Views, Tools & Calculators** — `charts`, `options`, `screener`, `today`, `mood`, `news`, `events`, `insider`, `leaderboard`, `contests`, `journal`, `analytics`, `alerts`, `brokers`, `tools/*`, `calculator`, `brokerage-calculator`, `options-pl-calculator`, `position-sizing-calculator`, `max-pain`, `pcr`
- [x] **Education, Auth, Info & Legal** — `learn`, `blog`, `blog/[slug]`, `login`, `signup`, `forgot-password`, `auth/callback`, `about`, `contact`, `support`, `legal/privacy`, `legal/terms`, `legal/refund`
- [x] **Security headers** — CSP, HSTS, X-Frame-Options configured in `next.config.js`

### Remaining / Next:
1. Configure local `.env.local` (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, Razorpay keys) when testing live authentication and Razorpay checkout flows
2. Live browser QA across routes in both Light and Dark themes via `npm run dev` (`http://localhost:3001`)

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
- **Database & Auth:** Supabase (PostgreSQL + Google OAuth / Email)
- **Payments:** Razorpay (`app/api/payment/*`)

## Key Files
```
tailwind.config.ts        # Theme color tokens & darkMode: 'class'
app/
├── layout.tsx            # Root layout, anti-flash theme script, ThemeProvider, SiteNav/Footer
├── globals.css           # Light (:root) & Dark (html.dark) CSS vars + .rh-* utilities
├── page.tsx              # Redesigned landing page
├── indicators/page.tsx   # Pine Script catalog & Razorpay checkout
├── dashboard/page.tsx    # User portfolio, purchases & profile
├── trade/page.tsx        # Paper trading sandbox preview
├── blog/ & learn/        # Guides, markdown renderer, courses
├── login/ signup/ auth/  # Supabase auth & PKCE callback
├── tools/ & *-calculator/# Brokerage, margin, position size, options P&L, Max Pain, PCR
└── api/                  # NSE, market quotes, Razorpay payment & admin APIs

components/
├── ThemeProvider.tsx     # Light/Dark context & localStorage persistence
├── SiteNav.tsx           # Active navbar + Light/Dark toggle
└── SiteFooter.tsx        # Active theme-aware footer

lib/
└── supabase.ts           # Supabase client + isSupabaseConfigured safe fallback

tests/
└── run-commerce-tests.mjs # Commerce & admin fulfillment tests
```

## Commands
Run commands from inside the nested project root (`D:\Antigravity\paperpe-master\paperpe-master`):
```bash
npm run dev       # Dev server (http://localhost:3001) — 42/42 routes HTTP 200
npm test          # Commerce unit tests (10/10 passing)
npx tsc --noEmit  # TypeScript check (passing)
npm run build     # Production build (63/63 routes passing)
```

## Owner
Abhi (Abhinandan) — @paperpe_in
