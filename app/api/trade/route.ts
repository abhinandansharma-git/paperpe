import { NextRequest, NextResponse } from 'next/server';
import {
  extractAuthToken,
  getSupabaseAdmin,
  resolveSupabaseProfile,
  verifyFirebaseToken,
} from '@/lib/firebase/server';
import {
  DEFAULT_VIRTUAL_CAPITAL,
  calculateRoundTripCharges,
  inferExchangeFromSymbol,
  type InstrumentType,
} from '@/lib/trading/instruments';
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

async function reconcileAccountAndFetchTrades(supabaseAdmin: any, userId: string) {
  const { data: trades, error } = await supabaseAdmin
    .from('paper_trades')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(120);

  if (error) {
    throw new Error(error.message);
  }

  const allTrades = trades || [];
  const closedTrades = allTrades.filter((t: any) => t.status === 'CLOSED');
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
      const symbol = String(body.symbol || '').trim().toUpperCase().slice(0, 48);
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
      if (!Number.isFinite(quantity) || quantity <= 0) {
        return NextResponse.json({ error: 'Quantity must be greater than 0' }, { status: 400 });
      }
      if (!Number.isFinite(entryPrice) || entryPrice <= 0) {
        return NextResponse.json({ error: 'Entry price must be positive' }, { status: 400 });
      }

      const encodedNotes = encodeTradeNotes({
        note: typeof body.notes === 'string' ? body.notes : '',
        setup: typeof body.setup === 'string' ? body.setup : undefined,
        emotion: typeof body.emotion === 'string' ? (body.emotion as TraderEmotion) : undefined,
        candlePattern: typeof body.candlePattern === 'string' ? body.candlePattern : undefined,
        mode: body.mode === 'REPLAY' ? 'REPLAY' : 'LIVE',
        replaySessionId: typeof body.replaySessionId === 'string' ? body.replaySessionId : undefined,
        challengeId: typeof body.challengeId === 'string' ? body.challengeId : undefined,
        simulatedTimeIst: typeof body.simulatedTimeIst === 'string' ? body.simulatedTimeIst : undefined,
        chargesText: typeof body.chargesText === 'string' ? body.chargesText.slice(0, 120) : undefined,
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
        return NextResponse.json({ error: error.message }, { status: 500 });
      }

      const synced = await reconcileAccountAndFetchTrades(supabaseAdmin, profile.id);
      const coach = coachSingleTrade(trade, synced.trades, Number(synced.account?.virtual_balance || DEFAULT_VIRTUAL_CAPITAL));
      return NextResponse.json({ success: true, trade, coach, ...synced });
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
      const existingMeta = decodeTradeNotes(openTrade.notes);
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
        .select('*')
        .single();

      if (updateErr) {
        return NextResponse.json({ error: updateErr.message }, { status: 500 });
      }

      const synced = await reconcileAccountAndFetchTrades(supabaseAdmin, profile.id);
      const coach = coachSingleTrade(closedTrade, synced.trades, Number(synced.account?.virtual_balance || DEFAULT_VIRTUAL_CAPITAL));
      return NextResponse.json({ success: true, trade: closedTrade, charges, coach, ...synced });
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
      await supabaseAdmin.from('paper_trades').delete().eq('user_id', profile.id);
      const synced = await reconcileAccountAndFetchTrades(supabaseAdmin, profile.id);
      return NextResponse.json({ success: true, ...synced });
    }

    return NextResponse.json({ error: `Unsupported action: ${action}` }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Trade operation failed' }, { status: 500 });
  }
}
