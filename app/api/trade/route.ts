import { NextRequest, NextResponse } from 'next/server';
import {
  extractAuthToken,
  getSupabaseAdmin,
  resolveSupabaseProfile,
  verifyFirebaseToken,
} from '@/lib/firebase/server';
import {
  DEFAULT_VIRTUAL_CAPITAL,
  TRADE_INSTRUMENTS,
  applyFxAdjustment,
  calculateRoundTripCharges,
  estimateMarginRequired,
  findInstrumentSpec,
  inferExchangeFromSymbol,
  type InstrumentType,
} from '@/lib/trading/instruments';
import { freezeQtyForSymbol, parseContractSymbol } from '@/lib/trading/contracts';
import {
  canResetCapital,
  isAccountWipedOut,
} from '@/lib/commerce/entitlements';
import { userHasPremium } from '@/lib/commerce/premium';
import { REPLAY_SESSIONS } from '@/lib/trading/replay-sessions';
import {
  coachSingleTrade,
  decodeTradeNotes,
  encodeTradeNotes,
  type TraderEmotion,
} from '@/lib/trading/coach';

export const dynamic = 'force-dynamic';

async function authenticateTradeUser(req: NextRequest) {
  const token = extractAuthToken(req);
  if (!token) return null;

  const fbUser = await verifyFirebaseToken(token);
  if (!fbUser) return null;

  const profile = await resolveSupabaseProfile({
    uid: fbUser.uid,
    email: fbUser.email,
    fullName: fbUser.name,
  });

  const supabaseAdmin = getSupabaseAdmin();
  const displayName = profile.full_name || fbUser.name || fbUser.email.split('@')[0];

  const { data: existingAccount } = await supabaseAdmin
    .from('users')
    .select('*')
    .eq('id', profile.id)
    .maybeSingle();

  let account = existingAccount;
  if (!account) {
    const { data: created, error } = await supabaseAdmin
      .from('users')
      .upsert(
        {
          id: profile.id,
          email: fbUser.email,
          display_name: displayName,
          virtual_balance: DEFAULT_VIRTUAL_CAPITAL,
          total_pnl: 0,
          total_trades: 0,
          winning_trades: 0,
        },
        { onConflict: 'id', ignoreDuplicates: true }
      )
      .select('*')
      .single();

    if (error && !created) {
      const { data: retry } = await supabaseAdmin
        .from('users')
        .select('*')
        .eq('id', profile.id)
        .maybeSingle();
      account = retry;
    } else {
      account = created;
    }
  }

  return { supabaseAdmin, fbUser, profile, account };
}

async function validateTradeExecutionPrice(params: {
  symbol: string;
  instrumentType: InstrumentType;
  price: number;
  mode?: string;
  replaySessionId?: string;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  const { symbol, instrumentType, price, mode, replaySessionId } = params;
  if (!Number.isFinite(price) || price <= 0 || price > 500_000) {
    return { ok: false, error: 'Price out of valid trading bounds' };
  }

  if (mode === 'REPLAY') {
    const session =
      (replaySessionId && REPLAY_SESSIONS.find((s) => s.id === replaySessionId)) ||
      REPLAY_SESSIONS.find((s) => s.symbol.toUpperCase() === symbol.toUpperCase());
    if (!session || session.candles.length === 0) {
      return { ok: false, error: 'Unknown replay session for symbol' };
    }
    const lows = session.candles.map((c) => c.low);
    const highs = session.candles.map((c) => c.high);
    const minBand = Math.min(...lows) * 0.85;
    const maxBand = Math.max(...highs) * 1.15;
    if (price < minBand || price > maxBand) {
      return { ok: false, error: 'Execution price outside replay session range' };
    }
    return { ok: true };
  }

  if (instrumentType === 'OPTIONS') {
    const parsedOption = parseContractSymbol(symbol);
    const underlying = findInstrumentSpec(parsedOption.underlying) || TRADE_INSTRUMENTS[0];
    const maxOptionPrice = Math.max(5_000, underlying.fallbackPrice * 1.05);
    if (price < 0.05 || price > maxOptionPrice) {
      return { ok: false, error: 'Option premium outside allowed range' };
    }
    return { ok: true };
  }

  const inst = findInstrumentSpec(symbol);
  if (inst) {
    let refPrice = inst.fallbackPrice;
    try {
      const [chartRes, fxRes] = await Promise.all([
        fetch(
          `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(inst.yahooSymbol)}?interval=1d&range=1d`,
          { headers: { 'User-Agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(2000), cache: 'no-store' }
        ),
        inst.fxAdjusted
          ? fetch('https://query1.finance.yahoo.com/v8/finance/chart/USDINR=X?interval=1d&range=1d', {
              headers: { 'User-Agent': 'Mozilla/5.0' },
              signal: AbortSignal.timeout(2000),
              cache: 'no-store',
            })
          : Promise.resolve(null),
      ]);
      if (chartRes.ok) {
        const json = await chartRes.json();
        const live = Number(json?.chart?.result?.[0]?.meta?.regularMarketPrice || 0);
        if (Number.isFinite(live) && live > 0) {
          if (!inst.fxAdjusted) refPrice = live;
          else {
            let fx = 84.5;
            if (fxRes?.ok) {
              const fxJson = await fxRes.json();
              fx = Number(fxJson?.chart?.result?.[0]?.meta?.regularMarketPrice || 84.5);
            }
            refPrice = applyFxAdjustment(inst.fxAdjusted, live, fx);
          }
        }
      }
    } catch {
      // Fall back to instrument catalog reference if Yahoo is unavailable
    }
    const minRef = Math.min(refPrice, inst.fallbackPrice) * 0.7;
    const maxRef = Math.max(refPrice, inst.fallbackPrice) * 1.35;
    if (price < minRef || price > maxRef) {
      return { ok: false, error: `Execution price outside allowed market band for ${inst.symbol}` };
    }
    return { ok: true };
  }

  if (instrumentType === 'EQUITY' && /^[A-Z0-9._&-]{1,24}$/.test(symbol.toUpperCase()) && price >= 1 && price <= 100_000) {
    return { ok: true };
  }

  return { ok: false, error: `Unsupported instrument symbol: ${symbol}` };
}

async function computeServerAvailableMargin(supabaseAdmin: any, userId: string): Promise<number> {
  const { data: rows, error } = await supabaseAdmin
    .from('paper_trades')
    .select('status, pnl, symbol, instrument_type, direction, quantity, lot_size, entry_price')
    .eq('user_id', userId);

  if (error) {
    throw new Error('Could not compute margin');
  }

  const all = rows || [];
  const closedPnl = all
    .filter((t: any) => t.status === 'CLOSED')
    .reduce((sum: number, t: any) => sum + Number(t.pnl || 0), 0);
  const virtualBalance = DEFAULT_VIRTUAL_CAPITAL + closedPnl;

  const usedMargin = all
    .filter((t: any) => t.status === 'OPEN')
    .reduce((sum: number, t: any) => {
      const margin = estimateMarginRequired({
        instrumentType: (t.instrument_type || 'FUTURES') as InstrumentType,
        symbol: String(t.symbol || ''),
        price: Number(t.entry_price || 0),
        totalUnits: Number(t.quantity || 0),
        direction: (t.direction === 'SHORT' ? 'SHORT' : 'LONG'),
        lotSize: Number(t.lot_size || 1),
      });
      return sum + margin;
    }, 0);

  return Math.max(0, Number((virtualBalance - usedMargin).toFixed(2)));
}

async function reconcileAccountAndFetchTrades(supabaseAdmin: any, userId: string) {
  const [{ data: summaryRows, error: sumError }, { data: trades, error }] = await Promise.all([
    supabaseAdmin
      .from('paper_trades')
      .select('status, pnl')
      .eq('user_id', userId),
    supabaseAdmin
      .from('paper_trades')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(120),
  ]);

  if (sumError || error) {
    throw new Error((sumError || error).message);
  }

  const allTrades = trades || [];
  const closedTrades = (summaryRows || []).filter((t: any) => t.status === 'CLOSED');
  const totalPnl = Number(
    closedTrades.reduce((sum: number, t: any) => sum + Number(t.pnl || 0), 0).toFixed(2)
  );
  const totalTrades = closedTrades.length;
  const winningTrades = closedTrades.filter((t: any) => Number(t.pnl || 0) > 0).length;
  const virtualBalance = Number((DEFAULT_VIRTUAL_CAPITAL + totalPnl).toFixed(2));

  const { data: updatedAccount } = await supabaseAdmin
    .from('users')
    .update({
      virtual_balance: virtualBalance,
      total_pnl: totalPnl,
      total_trades: totalTrades,
      winning_trades: winningTrades,
      updated_at: new Date().toISOString(),
    })
    .eq('id', userId)
    .select('*')
    .single();

  return { account: updatedAccount, trades: allTrades };
}

export async function GET(req: NextRequest) {
  const ctx = await authenticateTradeUser(req);
  if (!ctx) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { supabaseAdmin, profile } = ctx;
    const { data: trades, error } = await supabaseAdmin
      .from('paper_trades')
      .select('*')
      .eq('user_id', profile.id)
      .order('created_at', { ascending: false })
      .limit(120);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      account: ctx.account,
      trades: trades || [],
    });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Failed to load paper trades' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const ctx = await authenticateTradeUser(req);
  if (!ctx) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { supabaseAdmin, profile } = ctx;

  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const action = String(body.action || 'OPEN').toUpperCase();

  try {
    if (action === 'OPEN') {
      const symbol = String(body.symbol || '').trim().toUpperCase().slice(0, 64);
      const rawType = String(body.instrument_type || 'FUTURES').toUpperCase();
      const instrumentType: InstrumentType =
        rawType === 'OPTIONS' || rawType === 'EQUITY' ? rawType : 'FUTURES';
      const direction = String(body.direction || 'LONG').toUpperCase();
      const quantity = Math.floor(Number(body.quantity || 0));
      const lotSize = Math.max(1, Math.floor(Number(body.lot_size || 1)));
      const entryPrice = Number(body.entry_price || 0);
      const stopLoss = body.stop_loss ? Number(body.stop_loss) : null;
      const target = body.target ? Number(body.target) : null;

      if (!symbol) return NextResponse.json({ error: 'Symbol is required' }, { status: 400 });
      if (direction !== 'LONG' && direction !== 'SHORT') {
        return NextResponse.json({ error: 'Direction must be LONG or SHORT' }, { status: 400 });
      }
      if (!Number.isFinite(quantity) || quantity <= 0 || quantity > 500_000) {
        return NextResponse.json({ error: 'Quantity must be between 1 and 500,000' }, { status: 400 });
      }
      if (instrumentType !== 'EQUITY' && quantity % lotSize !== 0) {
        return NextResponse.json(
          { error: `F&O quantity must be a multiple of lot size ${lotSize}` },
          { status: 400 }
        );
      }
      const freezeQty = freezeQtyForSymbol(symbol);
      if (freezeQty && quantity > freezeQty) {
        return NextResponse.json(
          { error: `Freeze quantity breach: max ${freezeQty} qty for ${symbol}` },
          { status: 400 }
        );
      }
      if (!Number.isFinite(entryPrice) || entryPrice <= 0) {
        return NextResponse.json({ error: 'Entry price must be positive' }, { status: 400 });
      }

      const premium = await userHasPremium(profile.id, profile.email);
      const mode = body.mode === 'REPLAY' ? 'REPLAY' : 'LIVE';
      const availableBefore = await computeServerAvailableMargin(supabaseAdmin, profile.id);
      const balanceBefore = Number(ctx.account?.virtual_balance ?? DEFAULT_VIRTUAL_CAPITAL);
      if (isAccountWipedOut(balanceBefore, availableBefore)) {
        return NextResponse.json(
          {
            error: premium
              ? 'This ₹10L book is wiped out. Refill capital to keep trading.'
              : 'This ₹10L book is wiped out. Buy Premium ₹399/month to refill and continue.',
            wipedOut: true,
            canReset: canResetCapital(premium),
          },
          { status: 402 }
        );
      }
      const replaySessionId = typeof body.replaySessionId === 'string' ? body.replaySessionId : undefined;
      const priceCheck = await validateTradeExecutionPrice({
        symbol,
        instrumentType,
        price: entryPrice,
        mode,
        replaySessionId,
      });
      if (!priceCheck.ok) {
        return NextResponse.json({ error: priceCheck.error }, { status: 400 });
      }

      const availableMargin = availableBefore;
      const requiredMargin = estimateMarginRequired({
        instrumentType,
        symbol,
        price: entryPrice,
        totalUnits: quantity,
        direction,
        lotSize,
      });
      if (requiredMargin > availableMargin) {
        return NextResponse.json(
          { error: `Insufficient free virtual margin (₹${availableMargin.toLocaleString('en-IN')} available vs ₹${requiredMargin.toLocaleString('en-IN')} required)` },
          { status: 400 }
        );
      }

      const encodedNotes = encodeTradeNotes({
        note: typeof body.notes === 'string' ? body.notes : '',
        setup: typeof body.setup === 'string' ? body.setup : undefined,
        emotion: typeof body.emotion === 'string' ? (body.emotion as TraderEmotion) : undefined,
        candlePattern: typeof body.candlePattern === 'string' ? body.candlePattern : undefined,
        mode,
        replaySessionId,
        challengeId: typeof body.challengeId === 'string' ? body.challengeId : undefined,
        simulatedTimeIst: typeof body.simulatedTimeIst === 'string' ? body.simulatedTimeIst : undefined,
        chargesText: typeof body.chargesText === 'string' ? body.chargesText.slice(0, 120) : undefined,
        product: typeof body.product === 'string' ? body.product.slice(0, 8) : undefined,
        orderType: typeof body.orderType === 'string' ? body.orderType.slice(0, 12) : undefined,
        expiry: typeof body.expiry === 'string' ? body.expiry.slice(0, 16) : undefined,
      });

      const { data: trade, error } = await supabaseAdmin
        .from('paper_trades')
        .insert({
          user_id: profile.id,
          symbol,
          instrument_type: instrumentType,
          direction,
          quantity,
          lot_size: lotSize,
          entry_price: Number(entryPrice.toFixed(2)),
          stop_loss: stopLoss && Number.isFinite(stopLoss) ? Number(stopLoss.toFixed(2)) : null,
          target: target && Number.isFinite(target) ? Number(target.toFixed(2)) : null,
          status: 'OPEN',
          notes: encodedNotes || null,
        })
        .select('*')
        .single();

      if (error) {
        console.error('Paper trade insert failed:', error.message);
        return NextResponse.json({ error: 'Could not open paper trade' }, { status: 500 });
      }

      const synced = await reconcileAccountAndFetchTrades(supabaseAdmin, profile.id);
      const coach = premium
        ? coachSingleTrade(trade, synced.trades, Number(synced.account?.virtual_balance || DEFAULT_VIRTUAL_CAPITAL))
        : null;
      return NextResponse.json({ success: true, trade, coach, premium, ...synced });
    }

    if (action === 'CLOSE') {
      const tradeId = String(body.tradeId || '').trim();
      const exitPrice = Number(body.exit_price || 0);
      const closeReason = typeof body.closeReason === 'string' ? body.closeReason.trim().slice(0, 40) : 'MANUAL';
      const postEmotion = typeof body.emotion === 'string' ? (body.emotion as TraderEmotion) : undefined;

      if (!tradeId || !Number.isFinite(exitPrice) || exitPrice <= 0) {
        return NextResponse.json({ error: 'Valid tradeId and positive exit_price required' }, { status: 400 });
      }

      const { data: openTrade, error: fetchErr } = await supabaseAdmin
        .from('paper_trades')
        .select('*')
        .eq('id', tradeId)
        .eq('user_id', profile.id)
        .single();

      if (fetchErr || !openTrade) {
        return NextResponse.json({ error: 'Open trade not found' }, { status: 404 });
      }
      if (openTrade.status !== 'OPEN') {
        return NextResponse.json({ error: 'Trade is already closed' }, { status: 400 });
      }

      const existingMeta = decodeTradeNotes(openTrade.notes);
      const exitCheck = await validateTradeExecutionPrice({
        symbol: String(openTrade.symbol || ''),
        instrumentType: (openTrade.instrument_type || 'FUTURES') as InstrumentType,
        price: exitPrice,
        mode: existingMeta.mode,
        replaySessionId: existingMeta.replaySessionId,
      });
      if (!exitCheck.ok) {
        return NextResponse.json({ error: exitCheck.error }, { status: 400 });
      }

      const qty = Number(openTrade.quantity);
      const entry = Number(openTrade.entry_price);
      const priceDiff = openTrade.direction === 'LONG' ? exitPrice - entry : entry - exitPrice;
      const grossPnl = priceDiff * qty;

      const charges = calculateRoundTripCharges({
        notionalEntry: entry * qty,
        notionalExit: exitPrice * qty,
        exchange: inferExchangeFromSymbol(String(openTrade.symbol)),
        instrumentType: (openTrade.instrument_type || 'FUTURES') as InstrumentType,
      });

      const netPnl = Number((grossPnl - charges.total).toFixed(2));
      const updatedNotes = encodeTradeNotes({
        ...existingMeta,
        emotion: postEmotion || existingMeta.emotion,
        chargesText: `Closed (${closeReason}) · Gross ₹${grossPnl.toFixed(0)} · Charges ₹${charges.total.toFixed(2)}`,
      });

      const { data: closedTrade, error: updateErr } = await supabaseAdmin
        .from('paper_trades')
        .update({
          status: 'CLOSED',
          exit_price: Number(exitPrice.toFixed(2)),
          pnl: netPnl,
          notes: updatedNotes,
          closed_at: new Date().toISOString(),
        })
        .eq('id', tradeId)
        .eq('user_id', profile.id)
        .eq('status', 'OPEN')
        .select('*')
        .maybeSingle();

      if (updateErr) {
        console.error('Paper trade close failed:', updateErr.message);
        return NextResponse.json({ error: 'Could not close paper trade' }, { status: 500 });
      }
      if (!closedTrade) {
        return NextResponse.json({ error: 'Trade is already closed' }, { status: 409 });
      }

      const synced = await reconcileAccountAndFetchTrades(supabaseAdmin, profile.id);
      const premium = await userHasPremium(profile.id, profile.email);
      const coach = premium
        ? coachSingleTrade(closedTrade, synced.trades, Number(synced.account?.virtual_balance || DEFAULT_VIRTUAL_CAPITAL))
        : null;
      return NextResponse.json({ success: true, trade: closedTrade, charges, coach, premium, ...synced });
    }

    if (action === 'UPDATE_EMOTION') {
      const tradeId = String(body.tradeId || '').trim();
      const emotion = String(body.emotion || '').trim() as TraderEmotion;
      if (!tradeId || !emotion) {
        return NextResponse.json({ error: 'tradeId and emotion required' }, { status: 400 });
      }

      const { data: tradeRow, error: fetchErr } = await supabaseAdmin
        .from('paper_trades')
        .select('*')
        .eq('id', tradeId)
        .eq('user_id', profile.id)
        .single();

      if (fetchErr || !tradeRow) {
        return NextResponse.json({ error: 'Trade not found' }, { status: 404 });
      }

      const existingMeta = decodeTradeNotes(tradeRow.notes);
      const nextNotes = encodeTradeNotes({
        ...existingMeta,
        emotion,
        note: typeof body.note === 'string' ? body.note : existingMeta.note,
      });

      const { data: updated, error: updateErr } = await supabaseAdmin
        .from('paper_trades')
        .update({ notes: nextNotes })
        .eq('id', tradeId)
        .eq('user_id', profile.id)
        .select('*')
        .single();

      if (updateErr) {
        return NextResponse.json({ error: updateErr.message }, { status: 500 });
      }

      const synced = await reconcileAccountAndFetchTrades(supabaseAdmin, profile.id);
      return NextResponse.json({ success: true, trade: updated, ...synced });
    }

    if (action === 'RESET') {
      const premium = await userHasPremium(profile.id, profile.email);
      if (!canResetCapital(premium)) {
        return NextResponse.json(
          {
            error: 'Free accounts cannot reset the ₹10L book. Buy Premium ₹399/month to refill capital.',
            canReset: false,
          },
          { status: 402 }
        );
      }
      await supabaseAdmin.from('paper_trades').delete().eq('user_id', profile.id);
      const synced = await reconcileAccountAndFetchTrades(supabaseAdmin, profile.id);
      return NextResponse.json({ success: true, premium, canReset: true, ...synced });
    }

    return NextResponse.json({ error: `Unsupported action: ${action}` }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Trade operation failed' }, { status: 500 });
  }
}
