import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { SCHEDULED_REELS, getReelPublicUrl } from '@/lib/instagram/reels';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const revalidate = 0;
export const fetchCache = 'force-no-store';

type RssFeedType = 'posts' | 'reels' | 'all';

interface SocialPostRow {
  id: string;
  tweet_text: string | null;
  tweet_type: string | null;
  tweet_id: string | null;
  posted_at: string;
}

function getSupabaseClient() {
  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').replace(/[\uFEFF\r\n]/g, '').trim();
  const key = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').replace(/[\uFEFF\r\n]/g, '').trim();
  if (!url || !key) return null;
  return createClient(url, key, {
    global: {
      fetch: (input, init) => fetch(input, { ...init, cache: 'no-store' }),
    },
  });
}

function escapeXmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeCdata(value: string): string {
  return value.replace(/]]>/g, ']]]]><![CDATA[>');
}

function buildTweetTitle(rawText: string, maxLen: number, suffix: string, fallbackHeading?: string): string {
  const stripped = (rawText || '')
    .replace(/\n—\n[\s\S]*$/, '')
    .replace(/https?:\/\/\S+/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  let base = stripped || fallbackHeading || 'Daily Indian markets update from PaperPe';
  if (fallbackHeading && !base.toLowerCase().startsWith(fallbackHeading.slice(0, 18).toLowerCase())) {
    base = `${fallbackHeading} — ${base}`;
  }

  const budget = Math.max(40, maxLen - suffix.length);
  if (base.length > budget) {
    base = `${base.slice(0, budget - 1).trimEnd()}…`;
  }
  return `${base}${suffix}`.trim();
}

function findMatchingYoutubeId(
  slug: string,
  postedAtIso: string,
  ytRows: SocialPostRow[]
): string | undefined {
  const targetType = `yt-short:${slug}`;
  const targetMs = new Date(postedAtIso).getTime();

  let bestId: string | undefined;
  let bestDelta = Infinity;
  for (const row of ytRows) {
    if (row.tweet_type !== targetType || !row.tweet_id) continue;
    const rowMs = new Date(row.posted_at).getTime();
    const delta = Math.abs(rowMs - targetMs);
    if (delta < 6 * 60 * 60 * 1000 && delta < bestDelta) {
      bestDelta = delta;
      bestId = row.tweet_id;
    }
  }
  if (bestId) return bestId;

  const fallback = ytRows.find((r) => r.tweet_type === targetType && r.tweet_id);
  return fallback?.tweet_id || undefined;
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const rawType = (searchParams.get('type') || 'all').toLowerCase();
  const feedType: RssFeedType =
    rawType === 'posts' || rawType === 'reels' ? rawType : 'all';
  const limit = Math.min(30, Math.max(1, Number(searchParams.get('limit') || '15') || 15));

  const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || 'https://paperpe.in').replace(/\/$/, '');
  const selfUrl =
    feedType === 'all'
      ? `${baseUrl}/api/social/rss`
      : `${baseUrl}/api/social/rss?type=${feedType}`;

  const sb = getSupabaseClient();
  let postRows: SocialPostRow[] = [];
  let reelRows: SocialPostRow[] = [];
  let ytRows: SocialPostRow[] = [];

  if (sb) {
    if (feedType === 'posts' || feedType === 'all') {
      const { data } = await sb
        .from('social_posts')
        .select('id, tweet_text, tweet_type, tweet_id, posted_at')
        .like('tweet_type', 'ig:%')
        .eq('success', true)
        .order('posted_at', { ascending: false })
        .limit(limit);
      postRows = (data as SocialPostRow[]) || [];
    }

    if (feedType === 'reels' || feedType === 'all') {
      const [{ data: igReels }, { data: ytShorts }] = await Promise.all([
        sb
          .from('social_posts')
          .select('id, tweet_text, tweet_type, tweet_id, posted_at')
          .like('tweet_type', 'ig-reel:%')
          .eq('success', true)
          .order('posted_at', { ascending: false })
          .limit(limit),
        sb
          .from('social_posts')
          .select('id, tweet_text, tweet_type, tweet_id, posted_at')
          .like('tweet_type', 'yt-short:%')
          .eq('success', true)
          .order('posted_at', { ascending: false })
          .limit(30),
      ]);
      reelRows = (igReels as SocialPostRow[]) || [];
      ytRows = (ytShorts as SocialPostRow[]) || [];
    }
  }

  interface RssItem {
    guid: string;
    title: string;
    link: string;
    pubDate: string;
    postedMs: number;
    description: string;
    imageUrl: string;
    imageType: string;
    mediaMedium: string;
  }

  const items: RssItem[] = [];

  for (const row of postRows) {
    const slug = String(row.tweet_type || '').replace(/^ig:/, '').trim();
    if (!slug) continue;
    const istDate = new Date(row.posted_at).toLocaleDateString('en-CA', {
      timeZone: 'Asia/Kolkata',
    });
    const imageUrl = `${baseUrl}/api/instagram/card?slug=${encodeURIComponent(slug)}&slide=1&d=${istDate}`;
    const rawCaption = row.tweet_text || '';
    const title = buildTweetTitle(rawCaption, 250, ' · paperpe.in #Nifty50 #PaperPe');
    items.push({
      guid: `paperpe-post-${row.id}`,
      title,
      link: `${baseUrl}/?post=${encodeURIComponent(slug)}&d=${istDate}&id=${row.id.slice(0, 8)}`,
      pubDate: new Date(row.posted_at).toUTCString(),
      postedMs: new Date(row.posted_at).getTime(),
      description: rawCaption.replace(/\n—\n[\s\S]*$/, '').trim() || title,
      imageUrl,
      imageType: 'image/jpeg',
      mediaMedium: 'image',
    });
  }

  for (const row of reelRows) {
    const slug = String(row.tweet_type || '').replace(/^ig-reel:/, '').trim();
    if (!slug) continue;
    const reelMeta = SCHEDULED_REELS.find((r) => r.slug === slug);
    const ytId = findMatchingYoutubeId(slug, row.posted_at, ytRows);
    const mp4Url = reelMeta ? getReelPublicUrl(reelMeta.storageKey) : undefined;
    // Skip items without a direct MP4 when serving ?type=reels so IFTTT "Post a tweet with video" always gets a valid .mp4 URL
    if (feedType === 'reels' && !mp4Url) continue;

    const link =
      mp4Url ||
      (ytId ? `https://youtube.com/shorts/${ytId}` : 'https://www.instagram.com/paperpe.in/reels/');
    const mediaUrl =
      mp4Url ||
      (ytId ? `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg` : `${baseUrl}/brand/og-card.png`);
    const mediaType = mp4Url ? 'video/mp4' : ytId ? 'image/jpeg' : 'image/png';
    const mediaMedium = mp4Url ? 'video' : 'image';
    const rawCaption = row.tweet_text || reelMeta?.caption || '';
    const title = buildTweetTitle(rawCaption, 255, ' · paperpe.in #Nifty50 #PaperPe', reelMeta?.headline);
    items.push({
      guid: `paperpe-reel-${row.id}`,
      title,
      link,
      pubDate: new Date(row.posted_at).toUTCString(),
      postedMs: new Date(row.posted_at).getTime(),
      description: rawCaption.replace(/\n—\n[\s\S]*$/, '').trim() || title,
      imageUrl: mediaUrl,
      imageType: mediaType,
      mediaMedium,
    });
  }

  items.sort((a, b) => b.postedMs - a.postedMs);
  const sliced = items.slice(0, limit);
  const lastBuildDate = sliced[0]?.pubDate || new Date().toUTCString();

  const channelTitle =
    feedType === 'posts'
      ? 'PaperPe Daily Market Infographics'
      : feedType === 'reels'
        ? 'PaperPe Daily Trading Reels & Shorts'
        : 'PaperPe Social Feed';

  const itemsXml = sliced
    .map(
      (item) => `    <item>
      <title><![CDATA[${escapeCdata(item.title)}]]></title>
      <link>${escapeXmlAttr(item.link)}</link>
      <guid isPermaLink="false">${escapeXmlAttr(item.guid)}</guid>
      <pubDate>${item.pubDate}</pubDate>
      <description><![CDATA[${escapeCdata(item.description)}]]></description>
      <content:encoded><![CDATA[${item.mediaMedium === 'image' ? `<p><img src="${escapeXmlAttr(item.imageUrl)}" alt="${escapeXmlAttr(item.title)}" /></p>` : ''}<p>${escapeCdata(item.description)}</p>]]></content:encoded>
      <enclosure url="${escapeXmlAttr(item.imageUrl)}" length="150000" type="${item.imageType}" />
      <media:content url="${escapeXmlAttr(item.imageUrl)}" medium="${item.mediaMedium}" type="${item.imageType}" />
    </item>`
    )
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"
  xmlns:atom="http://www.w3.org/2005/Atom"
  xmlns:content="http://purl.org/rss/1.0/modules/content/"
  xmlns:media="http://search.yahoo.com/mrss/">
  <channel>
    <title>${escapeXmlAttr(channelTitle)}</title>
    <link>${baseUrl}</link>
    <description>Automated Indian stock market infographics, FII/DII flows, and options education by PaperPe (@paperpe.in).</description>
    <language>en-IN</language>
    <lastBuildDate>${lastBuildDate}</lastBuildDate>
    <atom:link href="${escapeXmlAttr(selfUrl)}" rel="self" type="application/rss+xml" />
${itemsXml}
  </channel>
</rss>`;

  return new NextResponse(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
      'CDN-Cache-Control': 'no-store',
      'Vercel-CDN-Cache-Control': 'no-store',
    },
  });
}
