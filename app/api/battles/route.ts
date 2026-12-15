import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/firebase/server';
import { analyzeTraderBehavior, decodeTradeNotes, type PaperTradeLike } from '@/lib/trading/coach';
import { DEFAULT_VIRTUAL_CAPITAL } from '@/lib/trading/instruments';

export const dynamic = 'force-dynamic';

export interface BattleContender {
  id: string;
  name: string;
  isRealUser: boolean;
  trades: number;
  winRate: number;
  returnPct: number;
  totalPnl: number;
  maxDrawdownPct: number;
  disciplineScore: number;
  streakDays: number;
  riskAdjustedScore: number;
}

function normalizeRoomCode(raw?: string | null): string {
  if (!raw) return '';
  return raw
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, '')
    .slice(0, 24);
}

export async function GET(req: NextRequest) {
  const roomCode = normalizeRoomCode(req.nextUrl.searchParams.get('room'));

  try {
    const supabaseAdmin = getSupabaseAdmin();
    const [{ data: users }, { data: allTrades }] = await Promise.all([
      supabaseAdmin
        .from('users')
        .select('id, display_name, virtual_balance, total_pnl, total_trades, winning_trades')
        .gt('total_trades', 0)
        .limit(50),
      supabaseAdmin
        .from('paper_trades')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(500),
    ]);

    const tradesByUser = new Map<string, PaperTradeLike[]>();
    for (const row of allTrades || []) {
      const uid = String(row.user_id || '');
      if (!uid) continue;
      if (roomCode) {
        const meta = decodeTradeNotes(row.notes);
        if (meta.challengeId !== `room:${roomCode}`) continue;
      }
      const list = tradesByUser.get(uid) || [];
      list.push(row as PaperTradeLike);
      tradesByUser.set(uid, list);
    }

    const realContenders: BattleContender[] = (users || [])
      .filter((u: any) => !roomCode || (tradesByUser.get(String(u.id))?.length || 0) > 0)
      .map((u: any) => {
        const userTrades = tradesByUser.get(String(u.id)) || [];
        const report = analyzeTraderBehavior(userTrades, DEFAULT_VIRTUAL_CAPITAL);
        const totalPnl = roomCode
          ? Number(report.totalPnl || 0)
          : Number(u.total_pnl || report.totalPnl || 0);
        const returnPct = Number(((totalPnl / DEFAULT_VIRTUAL_CAPITAL) * 100).toFixed(2));
        const ddFloor = Math.max(0.5, report.maxDrawdownPct);
        const riskAdjustedScore = Number(
          (((returnPct / ddFloor) * 10) + report.disciplineScore * 0.4).toFixed(1)
        );

        return {
          id: String(u.id),
          name: String(u.display_name || 'PaperPe Trader').slice(0, 24),
          isRealUser: true,
          trades: roomCode ? report.closedTrades : Number(u.total_trades || report.closedTrades),
          winRate: report.winRate,
          returnPct,
          totalPnl: Math.round(totalPnl),
          maxDrawdownPct: report.maxDrawdownPct,
          disciplineScore: report.disciplineScore,
          streakDays: report.consistencyStreakDays,
          riskAdjustedScore,
        };
      });

    realContenders.sort((a, b) => b.riskAdjustedScore - a.riskAdjustedScore);

    return NextResponse.json({
      contenders: realContenders,
      realParticipantCount: realContenders.length,
      roomCode: roomCode || null,
      startingCapital: DEFAULT_VIRTUAL_CAPITAL,
      updatedAt: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json({
      contenders: [],
      realParticipantCount: 0,
      roomCode: roomCode || null,
      startingCapital: DEFAULT_VIRTUAL_CAPITAL,
      updatedAt: new Date().toISOString(),
    });
  }
}
