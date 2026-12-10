import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { verifyAdminUser } from '@/lib/firebase/server';
import {
  SCHEDULED_REELS,
  getReelPublicUrl,
  resolveReelForDate,
  type ScheduledReel,
} from '@/lib/instagram/reels';
import { isYouTubeConfigured, uploadYouTubeShortFromUrl } from '@/agents/social/youtube';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const GRAPH_BASE = 'https://graph.facebook.com/v21.0';

async function verifyAuthorized(req: NextRequest): Promise<boolean> {
  const authHeader = req.headers.get('authorization') || '';
  if (process.env.CRON_SECRET && authHeader === `Bearer ${process.env.CRON_SECRET}`) {
    return true;
  }
  if (process.env.AGENT_SECRET && authHeader === `Bearer ${process.env.AGENT_SECRET}`) {
    return true;
  }
  const adminUser = await verifyAdminUser(req);
  return Boolean(adminUser);
}

function getSupabaseAdmin() {
  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').replace(/[\uFEFF\r\n]/g, '').trim();
  const key = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').replace(/[\uFEFF\r\n]/g, '').trim();
  if (!url || !key) return null;
  return createClient(url, key);
}

async function graphPost(path: string, params: Record<string, string>) {
  const res = await fetch(`${GRAPH_BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(params).toString(),
  });
  const json = await res.json();
  if (!res.ok || json.error) {
    throw new Error(json?.error?.message || `Meta Graph API error (${res.status})`);
  }
  return json;
}

async function waitForVideoContainer(containerId: string, accessToken: string) {
  for (let i = 0; i < 26; i++) {
    const res = await fetch(
      `${GRAPH_BASE}/${encodeURIComponent(containerId)}?fields=status_code,status&access_token=${encodeURIComponent(accessToken)}`
    );
    const json = await res.json();
    if (json.status_code === 'FINISHED') return;
    if (json.status_code === 'ERROR' || json.status_code === 'EXPIRED') {
      throw new Error(`Video container ${json.status_code}: ${JSON.stringify(json.status || json)}`);
    }
    await new Promise((r) => setTimeout(r, 2000));
  }
  throw new Error('Timed out waiting for Instagram Reel processing');
}

async function publishIgVideo(
  igUserId: string,
  accessToken: string,
  mediaType: 'REELS' | 'STORIES',
  videoUrl: string,
  caption?: string
): Promise<{ mediaId: string; permalink?: string }> {
  const params: Record<string, string> = {
    media_type: mediaType,
    video_url: videoUrl,
    access_token: accessToken,
  };
  if (mediaType === 'REELS') {
    params.caption = caption || '';
    params.share_to_feed = 'true';
  }
  const created = await graphPost(`/${igUserId}/media`, params);
  await waitForVideoContainer(created.id, accessToken);
  const published = await graphPost(`/${igUserId}/media_publish`, {
    creation_id: created.id,
    access_token: accessToken,
  });

  let permalink: string | undefined;
  if (mediaType === 'REELS') {
    try {
      const pRes = await fetch(
        `${GRAPH_BASE}/${encodeURIComponent(published.id)}?fields=permalink&access_token=${encodeURIComponent(accessToken)}`
      );
      const pJson = await pRes.json();
      if (typeof pJson?.permalink === 'string') permalink = pJson.permalink;
    } catch {}
  }

  return { mediaId: published.id, permalink };
}

async function publishFbVideo(
  igUserId: string,
  accessToken: string,
  videoUrl: string,
  reel: ScheduledReel
): Promise<{ success: boolean; pageId?: string; videoId?: string; permalink?: string; error?: string }> {
  try {
    const accountsRes = await fetch(
      `${GRAPH_BASE}/me/accounts?fields=id,name,access_token,instagram_business_account&access_token=${encodeURIComponent(accessToken)}`
    );
    const accountsJson = await accountsRes.json();
    const pages: any[] = accountsJson.data || [];
    const explicitPageId = (process.env.FACEBOOK_PAGE_ID || '').trim();
    const page =
      (explicitPageId && pages.find((p) => p.id === explicitPageId)) ||
      (igUserId && pages.find((p) => p.instagram_business_account?.id === igUserId)) ||
      pages[0];

    if (!page?.id || !page?.access_token) {
      return { success: false, error: 'No linked Facebook Page with access_token found' };
    }

    const fbRes = await fetch(`https://graph-video.facebook.com/v21.0/${page.id}/videos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        file_url: videoUrl,
        title: reel.title,
        description: reel.caption,
        published: 'true',
        access_token: page.access_token,
      }).toString(),
    });
    const fbJson = await fbRes.json();
    if (!fbRes.ok || fbJson.error) {
      return { success: false, error: fbJson?.error?.message || `Facebook video error (${fbRes.status})` };
    }

    return {
      success: true,
      pageId: page.id,
      videoId: fbJson.id,
      permalink: `https://www.facebook.com/reel/${fbJson.id}/`,
    };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Facebook video publish failed' };
  }
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

async function publishTgVideo(
  videoUrl: string,
  reel: ScheduledReel,
  igPermalink?: string,
  fbPermalink?: string,
  ytPermalink?: string
): Promise<{ success: boolean; messageId?: string; error?: string }> {
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const channelId = process.env.TELEGRAM_CHANNEL_ID;
  if (!botToken || !channelId) {
    return { success: false, error: 'Missing TELEGRAM_BOT_TOKEN or TELEGRAM_CHANNEL_ID' };
  }

  const body = reel.caption.replace(/\n—\n[\s\S]*$/, '').trim().slice(0, 620);
  const lines = [
    `🎬 <b>${escapeHtml(reel.headline)}</b>`,
    '',
    escapeHtml(body),
    '',
    `🌐 Try free: <a href="https://paperpe.in">paperpe.in</a>`,
  ];
  if (igPermalink) {
    lines.push(`📸 Instagram Reel: <a href="${igPermalink}">Watch &amp; Save</a>`);
  }
  if (ytPermalink) {
    lines.push(`▶️ YouTube Shorts: <a href="${ytPermalink}">Watch</a>`);
  }

  const rowButtons: Array<{ text: string; url: string }> = [
    { text: '🚀 Open PaperPe (Free)', url: 'https://paperpe.in' },
  ];
  if (igPermalink) rowButtons.push({ text: '📸 Instagram', url: igPermalink });
  if (fbPermalink) rowButtons.push({ text: '📘 Facebook', url: fbPermalink });
  if (ytPermalink) rowButtons.push({ text: '▶️ YouTube', url: ytPermalink });

  const tgRes = await fetch(`https://api.telegram.org/bot${botToken}/sendVideo`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: channelId,
      video: videoUrl,
      caption: lines.join('\n').slice(0, 1020),
      parse_mode: 'HTML',
      supports_streaming: true,
      reply_markup: { inline_keyboard: [rowButtons] },
    }),
  });
  const tgJson = await tgRes.json();
  if (!tgRes.ok || !tgJson.ok) {
    return { success: false, error: tgJson?.description || `Telegram sendVideo error (${tgRes.status})` };
  }
  return { success: true, messageId: String(tgJson.result.message_id) };
}

async function publishScheduledReel(reel: ScheduledReel) {
  const igUserId = (process.env.INSTAGRAM_USER_ID || '').trim();
  const accessToken = (process.env.INSTAGRAM_ACCESS_TOKEN || '').trim();
  if (!igUserId || !accessToken) {
    throw new Error('Missing INSTAGRAM_USER_ID or INSTAGRAM_ACCESS_TOKEN');
  }

  const videoUrl = getReelPublicUrl(reel.storageKey);

  // Run Instagram Reel, Instagram Story, Facebook Video, and YouTube Shorts concurrently
  const [igSettled, storySettled, fbResult, ytResult] = await Promise.all([
    publishIgVideo(igUserId, accessToken, 'REELS', videoUrl, reel.caption).then(
      (r) => ({ success: true as const, ...r }),
      (e: any) => ({ success: false as const, error: e?.message || 'Instagram Reel publish failed' })
    ),
    publishIgVideo(igUserId, accessToken, 'STORIES', videoUrl).then(
      (r) => ({ success: true as const, ...r }),
      (e: any) => ({ success: false as const, error: e?.message || 'Story publish failed' })
    ),
    publishFbVideo(igUserId, accessToken, videoUrl, reel),
    uploadYouTubeShortFromUrl({
      videoUrl,
      title: reel.title,
      description: reel.caption,
    }),
  ]);

  const tgResult = await publishTgVideo(
    videoUrl,
    reel,
    igSettled.success ? igSettled.permalink : undefined,
    fbResult.permalink,
    ytResult.permalink
  );

  const sb = getSupabaseAdmin();
  if (sb) {
    const nowIso = new Date().toISOString();
    if (igSettled.success) {
      await sb.from('social_posts').insert({
        tweet_text: reel.caption,
        tweet_type: `ig-reel:${reel.slug}`,
        tweet_id: igSettled.mediaId,
        success: true,
        posted_at: nowIso,
      });
    } else {
      await sb.from('social_posts').insert({
        tweet_text: igSettled.error.slice(0, 1000),
        tweet_type: `ig-reel-error:${reel.slug}`,
        tweet_id: null,
        success: false,
        posted_at: nowIso,
      });
    }
    if (storySettled.success) {
      await sb.from('social_posts').insert({
        tweet_text: reel.caption,
        tweet_type: `ig-reel-story:${reel.slug}`,
        tweet_id: storySettled.mediaId,
        success: true,
        posted_at: nowIso,
      });
    }
    if (fbResult.success && fbResult.videoId) {
      await sb.from('social_posts').insert({
        tweet_text: reel.caption,
        tweet_type: `fb-reel:${reel.slug}`,
        tweet_id: fbResult.videoId,
        success: true,
        posted_at: nowIso,
      });
    }
    if (ytResult.success && ytResult.videoId) {
      await sb.from('social_posts').insert({
        tweet_text: reel.caption,
        tweet_type: `yt-short:${reel.slug}`,
        tweet_id: ytResult.videoId,
        success: true,
        posted_at: nowIso,
      });
    } else if (isYouTubeConfigured() && ytResult.error) {
      await sb.from('social_posts').insert({
        tweet_text: ytResult.error.slice(0, 1000),
        tweet_type: `yt-short-error:${reel.slug}`,
        tweet_id: null,
        success: false,
        posted_at: nowIso,
      });
    }
    if (tgResult.success && tgResult.messageId) {
      await sb.from('social_posts').insert({
        tweet_text: reel.caption,
        tweet_type: `tg-reel:${reel.slug}`,
        tweet_id: tgResult.messageId,
        success: true,
        posted_at: nowIso,
      });
    }
  }

  return {
    day: reel.day,
    slug: reel.slug,
    videoUrl,
    instagram: igSettled,
    story: storySettled,
    facebook: fbResult,
    youtube: ytResult,
    telegram: tgResult,
  };
}

export async function GET(req: NextRequest) {
  if (!(await verifyAuthorized(req))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const explicitDay = searchParams.get('day');
  const sb = getSupabaseAdmin();

  let postedSlugs: string[] = [];
  if (sb) {
    const { data: recent } = await sb
      .from('social_posts')
      .select('tweet_type, posted_at')
      .like('tweet_type', 'ig-reel:%')
      .eq('success', true)
      .order('posted_at', { ascending: false })
      .limit(30);

    if (recent && recent.length > 0) {
      if (!explicitDay) {
        const lastIstDate = new Date(recent[0].posted_at).toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
        const todayIstDate = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
        if (lastIstDate === todayIstDate) {
          return NextResponse.json({
            skipped: true,
            reason: `Already published a scheduled Reel today (${todayIstDate} IST)`,
            lastPostedAt: recent[0].posted_at,
          });
        }
      }
      postedSlugs = recent
        .map((r: any) => String(r.tweet_type || '').replace(/^ig-reel:/, '').trim())
        .filter(Boolean);
    }
  }

  const { reel, reason } = resolveReelForDate(new Date(), explicitDay, postedSlugs);
  if (!reel) {
    return NextResponse.json({ skipped: true, reason });
  }

  try {
    const result = await publishScheduledReel(reel);
    return NextResponse.json({ success: true, ...result });
  } catch (err: any) {
    const errMsg = err?.message || 'Scheduled Reel publish failed';
    console.error('Reel cron publish failed:', err);
    if (sb) {
      await sb.from('social_posts').insert({
        tweet_text: errMsg.slice(0, 1000),
        tweet_type: `ig-reel-error:${reel.slug}`,
        success: false,
        posted_at: new Date().toISOString(),
      });
    }
    return NextResponse.json({ error: errMsg, slug: reel.slug }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (!(await verifyAuthorized(req))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  if (body.action === 'list') {
    return NextResponse.json({
      scheduleTimeIst: '3:00 PM IST (09:30 UTC daily)',
      startDate: '2026-12-11',
      reels: SCHEDULED_REELS.map((r) => ({
        day: r.day,
        slug: r.slug,
        scheduleDate: r.scheduleDate,
        title: r.title,
        videoUrl: getReelPublicUrl(r.storageKey),
      })),
    });
  }

  const { reel, reason } = resolveReelForDate(new Date(), body.day ? String(body.day) : null);
  if (!reel) {
    return NextResponse.json({ skipped: true, reason }, { status: 400 });
  }

  try {
    const result = await publishScheduledReel(reel);
    return NextResponse.json({ success: true, ...result });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Manual Reel publish failed' }, { status: 500 });
  }
}
