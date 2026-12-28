import { NextRequest, NextResponse } from 'next/server';
import {
  extractAuthToken,
  getSupabaseAdmin,
  resolveSupabaseProfile,
  verifyAdminUser,
  verifyFirebaseToken,
} from '@/lib/firebase/server';
import { EMAIL } from '@/lib/email/addresses';
import { sendTransactionalEmail } from '@/lib/email/resend';
import { weeklyCoachDigestEmail } from '@/lib/email/weekly-digest';
import { analyzeTraderBehavior, type PaperTradeLike } from '@/lib/trading/coach';
import { DEFAULT_VIRTUAL_CAPITAL } from '@/lib/trading/instruments';
import {
  callTelegramApi,
  escapeTelegramHtml,
  getTelegramConfig,
  isAuthorizedBearer,
  logTelegramSocialPost,
} from '@/lib/social/telegram';

export const dynamic = 'force-dynamic';

async function isCronOrAdmin(req: NextRequest): Promise<boolean> {
  if (isAuthorizedBearer(req.headers.get('authorization'), ['CRON_SECRET', 'AGENT_SECRET'])) {
    return true;
  }
  return Boolean(await verifyAdminUser(req));
}

async function postWeeklyBattleToTelegram(
  leaders: { name: string; score: number; dd: number; ret: number }[]
): Promise<{ sent: boolean; messageId?: string; reason?: string }> {
  if (!getTelegramConfig() || leaders.length === 0) {
    return { sent: false, reason: 'No active weekly contenders or Telegram not configured' };
  }

  const lines = [
    '🏆 <b>PaperPe Weekly Community Battle Update</b>',
    '',
    'Equal ₹10,00,000 capital · Ranked by Risk-Adjusted Score &amp; Lowest Drawdown:',
    '',
    ...leaders.slice(0, 5).map(
      (l, i) =>
        `${i + 1}. <b>${escapeTelegramHtml(l.name)}</b> — Score <code>${l.score}</code> · DD <code>${l.dd}%</code> · Return <code>${l.ret >= 0 ? '+' : ''}${l.ret}%</code>`
    ),
    '',
    '🎯 Join free next week &amp; practice with AI Coach at <a href="https://paperpe.in/contests">paperpe.in/contests</a>',
  ];

  const text = lines.join('\n');
  const result = await callTelegramApi('sendMessage', {
    text,
    parse_mode: 'HTML',
    disable_web_page_preview: true,
  });

  if (!result.ok) {
    const reason = result.error || 'Telegram sendMessage failed';
    await logTelegramSocialPost({
      type: 'tg-weekly-error:battle',
      text: reason,
      success: false,
    });
    return { sent: false, reason };
  }

  await logTelegramSocialPost({
    type: 'tg-weekly:battle',
    text,
    messageId: result.messageId ?? null,
    success: true,
  });

  return { sent: true, messageId: result.messageId };
}

async function runWeeklyDigestBatch(dryRun = false) {
  const sb = getSupabaseAdmin();
  const sinceIso = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();

  const [{ data: users }, { data: recentTrades }] = await Promise.all([
    sb.from('users').select('id, email, display_name, total_pnl, total_trades').gt('total_trades', 0),
    sb.from('paper_trades').select('*').gte('created_at', sinceIso).order('created_at', { ascending: false }),
  ]);

  const byUser = new Map<string, PaperTradeLike[]>();
  for (const row of recentTrades || []) {
    const uid = String(row.user_id || '');
    if (!uid) continue;
    const list = byUser.get(uid) || [];
    list.push(row as PaperTradeLike);
    byUser.set(uid, list);
  }

  let emailed = 0;
  const leaders: { name: string; score: number; dd: number; ret: number }[] = [];

  const { userHasPremium } = await import('@/lib/commerce/premium');

  for (const u of users || []) {
    const userTrades = byUser.get(String(u.id)) || [];
    if (userTrades.length === 0 || !u.email) continue;
    const premium = await userHasPremium(String(u.id), String(u.email));
    const report = analyzeTraderBehavior(userTrades, DEFAULT_VIRTUAL_CAPITAL);
    const returnPct = Number(((report.totalPnl / DEFAULT_VIRTUAL_CAPITAL) * 100).toFixed(2));
    const ddFloor = Math.max(0.5, report.maxDrawdownPct);
    const riskScore = Number((((returnPct / ddFloor) * 10) + report.disciplineScore * 0.4).toFixed(1));

    leaders.push({
      name: String(u.display_name || 'PaperPe Trader').slice(0, 22),
      score: riskScore,
      dd: report.maxDrawdownPct,
      ret: returnPct,
    });

    if (!dryRun && premium && process.env.RESEND_API_KEY) {
      const { subject, html } = weeklyCoachDigestEmail({
        name: String(u.display_name || 'Trader').split(/\s+/)[0],
        report,
      });
      await sendTransactionalEmail({
        from: `PaperPe <${EMAIL.hello}>`,
        replyTo: EMAIL.hello,
        to: String(u.email),
        subject,
        html,
      });
      emailed++;
    }
  }

  leaders.sort((a, b) => b.score - a.score);
  const telegram = dryRun ? { sent: false, reason: 'dryRun' } : await postWeeklyBattleToTelegram(leaders);

  return { activeUsers: leaders.length, emailed, telegram };
}

export async function GET(req: NextRequest) {
  if (!(await isCronOrAdmin(req))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const result = await runWeeklyDigestBatch(false);
  return NextResponse.json({ success: true, ...result });
}

export async function POST(req: NextRequest) {
  const url = new URL(req.url);
  if (url.searchParams.get('self') === '1') {
    const token = extractAuthToken(req);
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const fbUser = await verifyFirebaseToken(token);
    if (!fbUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const profile = await resolveSupabaseProfile({
      uid: fbUser.uid,
      email: fbUser.email,
      fullName: fbUser.name,
    });
    const { userHasPremium } = await import('@/lib/commerce/premium');
    if (!(await userHasPremium(profile.id, fbUser.email))) {
      return NextResponse.json(
        { error: 'Weekly AI Coach digest is a Premium ₹399/month feature.' },
        { status: 402 }
      );
    }
    const sb = getSupabaseAdmin();
    const { data: trades } = await sb
      .from('paper_trades')
      .select('*')
      .eq('user_id', profile.id)
      .order('created_at', { ascending: false })
      .limit(100);

    const report = analyzeTraderBehavior((trades || []) as PaperTradeLike[], DEFAULT_VIRTUAL_CAPITAL);
    const { subject, html } = weeklyCoachDigestEmail({
      name: (profile.full_name || fbUser.name || 'Trader').split(/\s+/)[0],
      report,
    });
    const sentRes = await sendTransactionalEmail({
      from: `PaperPe <${EMAIL.hello}>`,
      replyTo: EMAIL.hello,
      to: fbUser.email,
      subject,
      html,
    });
    if (!sentRes?.data?.id) {
      return NextResponse.json({ error: 'Could not dispatch digest email' }, { status: 502 });
    }
    return NextResponse.json({ success: true, id: sentRes.data.id });
  }

  if (!(await isCronOrAdmin(req))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const body = await req.json().catch(() => ({}));
  const result = await runWeeklyDigestBatch(Boolean(body.dryRun));
  return NextResponse.json({ success: true, ...result });
}
