# PaperPe process log

Last updated: 19 December 2026, 7:05 PM IST

This file records the PaperPe product, trading-desk, pricing, and deploy work completed through 19 December 2026. It is the working history for the local `paperpe_next` tree and GitHub `master`.

## Current product

PaperPe is a paper-trading platform for Indian markets. Users practice with ₹10,00,000 virtual capital. No real money is deposited, withdrawn, or routed to a broker.

| Plan | Price | What it includes |
| --- | --- | --- |
| Free | ₹0 | Full paper terminal, one ₹10L book, NSE/MCX practice |
| Premium | ₹399/month | AI Coach diagnosis, weekly digest, ₹10L refill after a wipeout |
| Pine Scripts | One-time catalog | Separate from Premium. Buying an indicator does not unlock Coach or refill |

Wipeout means virtual balance ≤ 0, or available margin ≤ 0 with balance ≤ ₹1,000. Free accounts cannot reset a wiped book. Premium can refill.

## Local run

```bash
npm run dev
```

Open [http://localhost:3001/trade](http://localhost:3001/trade).

## 19 December 2026 work

### 1. Sync with GitHub

- Local tree was 107 commits behind `origin/master`.
- Fast-forwarded to `c85d164`.
- Conflicting local edits were stashed, then the GitHub tree was restored.
- Leftover untracked files kept out of later commits: screenshot, `components/SocialAuthButtons.tsx`, `public/email-logo.png`, `public/meta-app-icon-1024.png`.

### 2. Real-like paper desk

Request: paper trading only, but with broker-like lots, expiry, and order types.

Shipped on `/trade`:

- NSE Tuesday expiries
- Dated contracts such as `NIFTY 29 DEC FUT` and `NIFTY 22 DEC 25900 CE`
- Lot × quantity
- MIS / NRML / CNC
- MARKET / LIMIT, later SL / SL-M
- Freeze quantity
- Session clock
- Auto MIS square-off and expiry settlement

### 3. Stock options and website copy

- Added monthly NSE stock options, starting with large-cap names.
- Option chain chips and `/api/nse?symbol=` equity allowlist.
- Homepage, FAQ, about, signup, SEO, and options sample pages updated.

### 4. First paid-desk attempt, then stuck-user fixes

An intermediate Pro desk locked NIFTY-only free trading. That blocked new users.

Fixes:

- Login/signup honor `next` and `redirect`, defaulting to `/trade`
- Homepage CTA goes to `/trade`
- `/api/nse` returns a Yahoo-spot fallback chain instead of hanging on NSE 503
- First-trade helper and Square off all

Live stuck-user snapshot from that check:

- 78 profiles, 11 traders, 13 paper trades, 0 paid orders
- Last 7 days: 49 signups, 38 never traded
- 9 of 11 traders placed only 1 trade

### 5. AI Coach and desk tools restored

- AI Coach, Replay, LIMIT, Mistake Detector, and Rule Lockout put back on the desk
- Coach panel visible with starter insights
- Production deploy of that desk: [https://paperpe.in](https://paperpe.in)

### 6. Payments check

- Live Razorpay create-order worked for the catalog then in use
- Checkout.js loaded
- Verify rejected bad signatures
- Webhook secret was configured
- No live card/UPI capture was completed in that check
- Live DB still had 0 paid orders at that time

### 7. Premium ₹399/month

Request: stop selling Lifetime ₹499. Sell a clear monthly plan.

Shipped in commit `6564665` and pushed to `origin/master`:

- Free = full paper terminal + one ₹10L book
- Premium ₹399/month = AI Coach, weekly digest, refill
- Early Bird retired from checkout
- Pine Scripts remain a separate one-time catalog
- Razorpay Subscriptions for `premium-monthly`
- `/pricing`, upgrade modal, Coach lock on `/trade`, `/journal`, `/analytics`
- Wipeout + Premium RESET on `/api/trade`
- `/api/account/me` returns `premium`, `wipedOut`, `canReset`

Production Premium deploy was verified on paperpe.in. A captured Premium payment and signed-in wipeout/reset were not completed in that check.

### 8. Terminal coverage audit

After Premium shipped, `/trade` was still not a full Groww/Dhan-style universe:

- 3 indices
- 30 of 218 NSE F&O stocks
- GOLDM and CRUDEOILM only
- Modelled option chains
- Session-only pending orders
- Stock futures watchlist expiry labelled as NIFTY

### 9. Full F&O and MCX expansion

Request: build the missing universe.

Local desk now includes:

- All 218 NSE F&O stocks from NSE `fo_mktlots.csv`, with Dec-26 / Jan-27 lots
- Cash + futures for those stocks
- Index futures/options: NIFTY, BANKNIFTY, FINNIFTY, MIDCPNIFTY, NIFTYNXT50
- MCX futures: GOLD, GOLDM, SILVER, SILVERM, CRUDEOIL, CRUDEOILM, NATURALGAS, NATGASMINI
- Searchable watchlist tabs: F&O, Cash, MCX, Index, All
- Searchable option chain for the 218 stocks plus MCX underlyings
- 17-strike modelled chains
- Pending LIMIT/SL orders persisted in `localStorage`
- Stock futures expiry labels use the stock’s own expiry, for example `RELIANCE FUT · Lot 500 · 29 DEC`

Lot examples verified on local `/trade`:

- RELIANCE 500
- BAJFINANCE 750
- KOTAKBANK 2000
- BAJAJ-AUTO 75
- TMPV 1600
- IDEA 71475
- MIDCPNIFTY 120
- NIFTYNXT50 25

TATAMOTORS is no longer in the NSE F&O lot file. The listed Tata Motors passenger-vehicle name is `TMPV`.

Quote check: `/api/trade/quotes` returned 449/449 delayed live quotes.

## Key files

| Area | Files |
| --- | --- |
| F&O universe | `lib/trading/fo-universe.ts`, `scripts/fo_mktlots.csv`, `scripts/generate-fo-universe.mjs` |
| Contracts, lots, expiry, parse | `lib/trading/contracts.ts` |
| Instruments, MCX FX parity | `lib/trading/instruments.ts` |
| Desk UI | `app/trade/page.tsx`, `components/trading/OptionChainPanel.tsx` |
| Quotes / chain / orders | `app/api/trade/quotes/route.ts`, `app/api/nse/route.ts`, `app/api/trade/route.ts` |
| Premium | `lib/commerce/entitlements.ts`, `lib/commerce/premium.ts`, `lib/commerce/catalog.js`, `lib/commerce/razorpay-subscriptions.ts`, `app/pricing/page.tsx` |

Regenerate the stock universe after a new NSE lot file:

```bash
node scripts/generate-fo-universe.mjs scripts/fo_mktlots.csv
```

## Honest limits

- This is paper trading only. No broker order routing.
- Quotes are Yahoo delayed. MCX prices are COMEX/NYMEX to INR parity, not a licensed MCX feed.
- NSE option-chain fetch is blocked from this machine, so chains fall back to modelled spot-anchored strikes.
- MCX option chains are modelled the same way.
- Browser click-through of every watchlist tab was not done in this session. Local HTTP/API/HTML checks were done.
- `components/SocialAuthButtons.tsx` is leftover and still fails TypeScript because `signInWithApple` is missing. It is not part of the desk expansion.
- The full 218-stock + MCX expansion is live on [https://paperpe.in/trade](https://paperpe.in/trade).

## Production deploy — 19 December 2026, 7:05 PM IST

- Local `next build` passed: 116 pages. Leftover `components/SocialAuthButtons.tsx` was held aside because `signInWithApple` is missing.
- Deployed with Vercel CLI to production. Inspect: `https://vercel.com/abhinandans-projects-3c54f589/paperpe/5t2mYhru3tDX6QBU5TUmBFQrR6dC`
- Alias: [https://paperpe.in](https://paperpe.in)
- Live checks: `/`, `/trade`, `/trade?panel=options`, `/pricing`, `/about`, `/signup` returned HTTP 200.
- Live `/trade` shows `RELIANCE FUT` lot 500, `BAJAJ-AUTO FUT` lot 75, `TMPV FUT` lot 1600, `BAJFINANCE FUT` lot 750, `MIDCPNIFTY FUT` lot 120, `NIFTYNXT50 FUT` lot 25, and the searchable watchlist.
- Live `/api/nse` returned 17-strike fallback chains for NIFTY, RELIANCE, BAJAJ-AUTO, TMPV, MIDCPNIFTY, GOLDM, SILVERM, NATURALGAS, CRUDEOIL.
- Live `/api/trade/quotes` returned 449 quotes, including TMPV, BAJAJ-AUTO, GOLD, SILVERM, NATURALGAS, NATGASMINI, IDEA.
- Browser click-through was not done. Signed-in order placement on production was not re-tested in this deploy.

## Deploy status

| Item | Status |
| --- | --- |
| Premium ₹399 desk | Live on paperpe.in and on GitHub `6564665` |
| Full 218-stock + MCX desk | Live on paperpe.in. GitHub `415fc01` / `bc11192` |
| Next production deploy | Done 19 December 2026 |
