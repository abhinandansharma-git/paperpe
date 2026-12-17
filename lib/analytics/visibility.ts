import { summarizeCampaigns } from './campaigns';
import { articleButtons, clickPath, registeredPath, type ArticleAction } from '@/lib/analytics/blog-actions';
import { getSupabaseAdmin } from '@/lib/firebase/server';

const cleanEnv = (v?: string) => (v || '').replace(/[\uFEFF\r\n]/g, '').replace(/\\n/g, '').trim();

const GRAPH_VERSION = 'v21.0';
const DEFAULT_YT_HANDLE = 'paperpe_in';

export interface InstagramMediaSummary {
  id: string;
  caption: string;
  mediaType: string;
  productType: string;
  timestamp: string;
  likes: number;
  comments: number;
  permalink: string;
  thumbnailUrl: string | null;
}

export interface YouTubeShortSummary {
  videoId: string;
  title: string;
  views: number;
  viewsLabel: string;
  url: string;
  thumbnailUrl: string;
}

export interface VisibilityReport {
  generatedAt: string;
  channels: {
    instagram: {
      configured: boolean;
      status: 'live' | 'error' | 'unconfigured';
      username: string | null;
      name: string | null;
      profilePictureUrl: string | null;
      followers: number | null;
      follows: number | null;
      mediaCount: number | null;
      recentReelsCount: number;
      recentFeedCount: number;
      recentLikes: number;
      recentComments: number;
      insightsAvailable: boolean;
      insightsNote: string | null;
      recentMedia: InstagramMediaSummary[];
      error?: string;
    };
    facebook: {
      configured: boolean;
      status: 'live' | 'error' | 'unconfigured';
      pageId: string | null;
      name: string | null;
      followers: number | null;
      fans: number | null;
      link: string | null;
      error?: string;
    };
    youtube: {
      configured: boolean;
      status: 'live' | 'error' | 'unconfigured';
      handle: string;
      channelId: string | null;
      subscribersLabel: string | null;
      subscribersCount: number | null;
      videosLabel: string | null;
      videosCount: number | null;
      shortsTotalViews: number;
      recentShorts: YouTubeShortSummary[];
      error?: string;
    };
    telegram: {
      configured: boolean;
      status: 'live' | 'error' | 'unconfigured';
      username: string | null;
      title: string | null;
      members: number | null;
      inviteLink: string | null;
      error?: string;
    };
    x: {
      status: 'rss-active' | 'unconfigured';
      handle: string;
      rssPostsFeed: string;
      rssReelsFeed: string;
      note: string;
    };
    searchConsole: {
      configured: boolean;
      note: string;
    };
  };
  publishing: {
    totalLogged7d: number;
    succeeded7d: number;
    errors7d: number;
    posted24h: number;
    errors24h: number;
    byPlatform7d: Array<{ platform: string; posted: number; errors: number }>;
    dailyTimeline: Array<{ date: string; posted: number; errors: number }>;
    recentEvents: Array<{
      id: string;
      platform: string;
      topic: string;
      success: boolean;
      postId: string | null;
      timestamp: string;
      preview: string;
    }>;
  };
  productFunnel: {
    totalUsers: number;
    signups24h: number;
    signups7d: number;
    dailySignups: Array<{ date: string; signups: number }>;
    totalPaperTrades: number | null;
    trades24h: number | null;
    trades7d: number | null;
    waitlistCount: number | null;
    downloadsCount: number | null;
  };
  websiteTraffic: {
    tableReady: boolean;
    live5mVisitors: number;
    views24h: number;
    views7d: number;
    uniqueVisitors24h: number;
    uniqueVisitors7d: number;
    sources: Array<{ source: string; count: number; sharePct: number }>;
    campaigns: ReturnType<typeof summarizeCampaigns>;
    articleActions: Array<{ action: ArticleAction; label: string; clicks: number; registrations: number }> | null;
    topHosts: Array<{ host: string; count: number }>;
    topPaths: Array<{ path: string; count: number }>;
    devices: Array<{ device: string; count: number }>;
    recentVisits: Array<{
      host: string;
      path: string;
      source: string;
      device: string;
      createdAt: string;
    }>;
  };
}

async function fetchJsonWithTimeout(url: string, init: RequestInit = {}, timeoutMs = 6000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...init, signal: controller.signal, cache: 'no-store' });
    const text = await res.text();
    let json: any = null;
    try {
      json = JSON.parse(text);
    } catch {
      json = null;
    }
    return { ok: res.ok, status: res.status, json, text };
  } finally {
    clearTimeout(timer);
  }
}

function parseCompactCount(raw?: string | null): number | null {
  if (!raw) return null;
  const cleaned = raw.trim().toLowerCase().replace(/,/g, '');
  if (cleaned.startsWith('no ')) return 0;
  const match = cleaned.match(/(\d+(?:\.\d+)?)\s*([kmb])?/i);
  if (!match) return null;
  const num = Number(match[1]);
  if (!Number.isFinite(num)) return null;
  const suffix = match[2]?.toLowerCase();
  if (suffix === 'k') return Math.round(num * 1_000);
  if (suffix === 'm') return Math.round(num * 1_000_000);
  if (suffix === 'b') return Math.round(num * 1_000_000_000);
  return Math.round(num);
}

function istDateKey(isoOrDate: string | Date): string {
  const d = typeof isoOrDate === 'string' ? new Date(isoOrDate) : isoOrDate;
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(d);
}

function lastNDaysKeys(days: number): string[] {
  const keys: string[] = [];
  const now = Date.now();
  for (let i = days - 1; i >= 0; i--) {
    keys.push(istDateKey(new Date(now - i * 86_400_000)));
  }
  return keys;
}

async function fetchInstagramVisibility(): Promise<VisibilityReport['channels']['instagram']> {
  const igId = cleanEnv(process.env.INSTAGRAM_USER_ID);
  const token = cleanEnv(process.env.INSTAGRAM_ACCESS_TOKEN);
  if (!igId || !token) {
    return {
      configured: false,
      status: 'unconfigured',
      username: null,
      name: null,
      profilePictureUrl: null,
      followers: null,
      follows: null,
      mediaCount: null,
      recentReelsCount: 0,
      recentFeedCount: 0,
      recentLikes: 0,
      recentComments: 0,
      insightsAvailable: false,
      insightsNote: 'Missing INSTAGRAM_USER_ID or INSTAGRAM_ACCESS_TOKEN.',
      recentMedia: [],
    };
  }

  try {
    const profileUrl = `https://graph.facebook.com/${GRAPH_VERSION}/${igId}?fields=username,name,followers_count,follows_count,media_count,profile_picture_url&access_token=${encodeURIComponent(token)}`;
    const mediaUrl = `https://graph.facebook.com/${GRAPH_VERSION}/${igId}/media?fields=id,caption,media_type,media_product_type,timestamp,like_count,comments_count,permalink,thumbnail_url,media_url&limit=25&access_token=${encodeURIComponent(token)}`;

    const [profileRes, mediaRes] = await Promise.all([
      fetchJsonWithTimeout(profileUrl),
      fetchJsonWithTimeout(mediaUrl),
    ]);

    if (!profileRes.ok || profileRes.json?.error) {
      throw new Error(profileRes.json?.error?.message || `IG HTTP ${profileRes.status}`);
    }

    const p = profileRes.json;
    const rawItems: any[] = Array.isArray(mediaRes.json?.data) ? mediaRes.json.data : [];
    let recentReelsCount = 0;
    let recentFeedCount = 0;
    let recentLikes = 0;
    let recentComments = 0;

    const recentMedia: InstagramMediaSummary[] = rawItems.map((item) => {
      const productType = item.media_product_type || item.media_type || 'FEED';
      if (productType === 'REELS') recentReelsCount += 1;
      else recentFeedCount += 1;

      const likes = Number(item.like_count || 0);
      const comments = Number(item.comments_count || 0);
      recentLikes += likes;
      recentComments += comments;

      return {
        id: String(item.id),
        caption: String(item.caption || '').split('\n')[0].slice(0, 110),
        mediaType: String(item.media_type || ''),
        productType: String(productType),
        timestamp: String(item.timestamp || ''),
        likes,
        comments,
        permalink: String(item.permalink || ''),
        thumbnailUrl: item.thumbnail_url || (item.media_type === 'IMAGE' ? item.media_url : null) || null,
      };
    });

    return {
      configured: true,
      status: 'live',
      username: p.username || null,
      name: p.name || null,
      profilePictureUrl: p.profile_picture_url || null,
      followers: typeof p.followers_count === 'number' ? p.followers_count : null,
      follows: typeof p.follows_count === 'number' ? p.follows_count : null,
      mediaCount: typeof p.media_count === 'number' ? p.media_count : null,
      recentReelsCount,
      recentFeedCount,
      recentLikes,
      recentComments,
      insightsAvailable: false,
      insightsNote: 'Showing live followers & media engagement (Meta token does not include instagram_manage_insights reach scope).',
      recentMedia: recentMedia.slice(0, 8),
    };
  } catch (err: any) {
    return {
      configured: true,
      status: 'error',
      username: null,
      name: null,
      profilePictureUrl: null,
      followers: null,
      follows: null,
      mediaCount: null,
      recentReelsCount: 0,
      recentFeedCount: 0,
      recentLikes: 0,
      recentComments: 0,
      insightsAvailable: false,
      insightsNote: null,
      recentMedia: [],
      error: err?.message || 'Instagram fetch failed',
    };
  }
}

async function fetchFacebookVisibility(): Promise<VisibilityReport['channels']['facebook']> {
  const token = cleanEnv(process.env.INSTAGRAM_ACCESS_TOKEN);
  if (!token) {
    return { configured: false, status: 'unconfigured', pageId: null, name: null, followers: null, fans: null, link: null };
  }

  try {
    const res = await fetchJsonWithTimeout(
      `https://graph.facebook.com/${GRAPH_VERSION}/me/accounts?fields=id,name,followers_count,fan_count,link&access_token=${encodeURIComponent(token)}`
    );
    if (!res.ok || res.json?.error) {
      throw new Error(res.json?.error?.message || `FB HTTP ${res.status}`);
    }
    const page = Array.isArray(res.json?.data) ? res.json.data[0] : null;
    if (!page) {
      return { configured: true, status: 'error', pageId: null, name: null, followers: null, fans: null, link: null, error: 'No Facebook Page returned for token' };
    }
    return {
      configured: true,
      status: 'live',
      pageId: page.id || null,
      name: page.name || null,
      followers: typeof page.followers_count === 'number' ? page.followers_count : null,
      fans: typeof page.fan_count === 'number' ? page.fan_count : null,
      link: page.link || null,
    };
  } catch (err: any) {
    return {
      configured: true,
      status: 'error',
      pageId: null,
      name: null,
      followers: null,
      fans: null,
      link: null,
      error: err?.message || 'Facebook fetch failed',
    };
  }
}

async function fetchYouTubeVisibility(): Promise<VisibilityReport['channels']['youtube']> {
  const handle = DEFAULT_YT_HANDLE;
  try {
    const headers = {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      'Accept-Language': 'en-US,en;q=0.9',
    };
    const [homeRes, shortsRes] = await Promise.all([
      fetchJsonWithTimeout(`https://www.youtube.com/@${handle}`, { headers }, 7000),
      fetchJsonWithTimeout(`https://www.youtube.com/@${handle}/shorts`, { headers }, 7000),
    ]);

    if (!homeRes.ok && !shortsRes.ok) {
      throw new Error(`YouTube HTTP ${homeRes.status}`);
    }

    const homeHtml = homeRes.text || '';
    const shortsHtml = shortsRes.text || '';

    const cidMatch = homeHtml.match(/"externalId":"(UC[a-zA-Z0-9_-]{22})"/) ||
      shortsHtml.match(/"browseId":"(UC[a-zA-Z0-9_-]{22})"/);
    const subMatch = homeHtml.match(/(\d+(?:\.\d+)?[KMB]?)\s+subscribers/i);
    const vidMatch = homeHtml.match(/(\d+(?:\.\d+)?[KMB]?)\s+videos/i);

    const recentShorts: YouTubeShortSummary[] = [];
    const seenIds = new Set<string>();
    const ytDataMatch = shortsHtml.match(/var ytInitialData = (\{[\s\S]*?\});<\/script>/);
    if (ytDataMatch) {
      const s = ytDataMatch[1];
      const lockupRegex = /"entityId":"shorts-shelf-item-([a-zA-Z0-9_-]{11})"[\s\S]{0,1200}?"accessibilityText":"([^"]+)"/g;
      let match: RegExpExecArray | null;
      while ((match = lockupRegex.exec(s)) !== null) {
        const videoId = match[1];
        if (seenIds.has(videoId)) continue;
        seenIds.add(videoId);
        const acc = match[2];
        const parts = acc.split(', ');
        const playTail = parts.find((part: string) => /views?\s*-\s*play Short/i.test(part) || /No views\s*-\s*play Short/i.test(part)) || '';
        const viewsLabel = playTail.replace(/\s*-\s*play Short$/i, '').trim() || '0 views';
        const title = acc
          .replace(/,\s*(No views|\d[\d.,]*\s*[KMB]?\s*views?)\s*-\s*play Short$/i, '')
          .trim()
          .slice(0, 100);
        const views = parseCompactCount(viewsLabel) ?? 0;
        recentShorts.push({
          videoId,
          title,
          views,
          viewsLabel,
          url: `https://youtube.com/shorts/${videoId}`,
          thumbnailUrl: `https://i.ytimg.com/vi/${videoId}/frame0.jpg`,
        });
        if (recentShorts.length >= 10) break;
      }
    }

    return {
      configured: Boolean(cleanEnv(process.env.YOUTUBE_REFRESH_TOKEN)),
      status: 'live',
      handle: `@${handle}`,
      channelId: cidMatch?.[1] || null,
      subscribersLabel: subMatch?.[1] ? `${subMatch[1]} subscribers` : null,
      subscribersCount: parseCompactCount(subMatch?.[1] || null),
      videosLabel: vidMatch?.[1] ? `${vidMatch[1]} videos` : null,
      videosCount: parseCompactCount(vidMatch?.[1] || null),
      shortsTotalViews: recentShorts.reduce((sum, item) => sum + item.views, 0),
      recentShorts,
    };
  } catch (err: any) {
    return {
      configured: Boolean(cleanEnv(process.env.YOUTUBE_REFRESH_TOKEN)),
      status: 'error',
      handle: `@${handle}`,
      channelId: null,
      subscribersLabel: null,
      subscribersCount: null,
      videosLabel: null,
      videosCount: null,
      shortsTotalViews: 0,
      recentShorts: [],
      error: err?.message || 'YouTube fetch failed',
    };
  }
}

async function fetchTelegramVisibility(): Promise<VisibilityReport['channels']['telegram']> {
  const botToken = cleanEnv(process.env.TELEGRAM_BOT_TOKEN);
  const chatId = cleanEnv(process.env.TELEGRAM_CHANNEL_ID);
  if (!botToken || !chatId) {
    return { configured: false, status: 'unconfigured', username: null, title: null, members: null, inviteLink: null };
  }

  try {
    const [chatRes, countRes] = await Promise.all([
      fetchJsonWithTimeout(`https://api.telegram.org/bot${botToken}/getChat?chat_id=${encodeURIComponent(chatId)}`),
      fetchJsonWithTimeout(`https://api.telegram.org/bot${botToken}/getChatMemberCount?chat_id=${encodeURIComponent(chatId)}`),
    ]);

    if (!chatRes.ok || !chatRes.json?.ok) {
      throw new Error(chatRes.json?.description || `Telegram HTTP ${chatRes.status}`);
    }
    const chat = chatRes.json.result || {};
    const members = typeof countRes.json?.result === 'number' ? countRes.json.result : null;
    return {
      configured: true,
      status: 'live',
      username: chat.username || null,
      title: chat.title || null,
      members,
      inviteLink: chat.invite_link || null,
    };
  } catch (err: any) {
    return {
      configured: true,
      status: 'error',
      username: null,
      title: null,
      members: null,
      inviteLink: null,
      error: err?.message || 'Telegram fetch failed',
    };
  }
}

async function fetchPublishingStats(): Promise<VisibilityReport['publishing']> {
  const supabase = getSupabaseAdmin();
  const since7dIso = new Date(Date.now() - 7 * 86_400_000).toISOString();
  const cutoff24hMs = Date.now() - 86_400_000;

  const { data } = await supabase
    .from('social_posts')
    .select('id, tweet_type, tweet_id, posted_at, success, tweet_text')
    .gte('posted_at', since7dIso)
    .order('posted_at', { ascending: false })
    .limit(400);

  const rows = data || [];
  const platformMap = new Map<string, { posted: number; errors: number }>();
  const dayKeys = lastNDaysKeys(7);
  const timelineMap = new Map<string, { posted: number; errors: number }>(
    dayKeys.map((k) => [k, { posted: 0, errors: 0 }])
  );

  let totalLogged7d = rows.length;
  let succeeded7d = 0;
  let errors7d = 0;
  let posted24h = 0;
  let errors24h = 0;

  for (const row of rows) {
    const rawType = String(row.tweet_type || 'unknown');
    const [rawPlat] = rawType.split(':');
    const isErrType = rawPlat.endsWith('-error') || row.success === false;
    const basePlatform = rawPlat.replace(/-error$/, '');
    const tsMs = row.posted_at ? new Date(row.posted_at).getTime() : 0;

    if (isErrType) {
      errors7d += 1;
      if (tsMs >= cutoff24hMs) errors24h += 1;
    } else {
      succeeded7d += 1;
      if (tsMs >= cutoff24hMs) posted24h += 1;
    }

    const pEntry = platformMap.get(basePlatform) || { posted: 0, errors: 0 };
    if (isErrType) pEntry.errors += 1;
    else pEntry.posted += 1;
    platformMap.set(basePlatform, pEntry);

    if (row.posted_at) {
      const dk = istDateKey(row.posted_at);
      const tEntry = timelineMap.get(dk);
      if (tEntry) {
        if (isErrType) tEntry.errors += 1;
        else tEntry.posted += 1;
      }
    }
  }

  const byPlatform7d = Array.from(platformMap.entries())
    .map(([platform, counts]) => ({ platform, ...counts }))
    .sort((a, b) => b.posted + b.errors - (a.posted + a.errors));

  const dailyTimeline = dayKeys.map((date) => ({
    date,
    ...(timelineMap.get(date) || { posted: 0, errors: 0 }),
  }));

  const recentEvents = rows.slice(0, 14).map((row) => {
    const rawType = String(row.tweet_type || 'unknown');
    const colonIdx = rawType.indexOf(':');
    const rawPlat = colonIdx >= 0 ? rawType.slice(0, colonIdx) : rawType;
    const topic = colonIdx >= 0 ? rawType.slice(colonIdx + 1) : rawType;
    const success = Boolean(row.success) && !rawPlat.endsWith('-error');
    return {
      id: String(row.id),
      platform: rawPlat.replace(/-error$/, ''),
      topic,
      success,
      postId: row.tweet_id ? String(row.tweet_id) : null,
      timestamp: String(row.posted_at || ''),
      preview: String(row.tweet_text || '').split('\n')[0].slice(0, 90),
    };
  });

  return {
    totalLogged7d,
    succeeded7d,
    errors7d,
    posted24h,
    errors24h,
    byPlatform7d,
    dailyTimeline,
    recentEvents,
  };
}

async function fetchRecentProfiles(db: ReturnType<typeof getSupabaseAdmin>, since: string) {
  // Supabase may cap the rows returned even when more profiles match.
  const rows: { created_at: string }[] = [];
  for (;;) {
    const { data, count, error } = await db.from('profiles')
      .select('created_at', { count: 'exact' })
      .gte('created_at', since)
      .order('created_at').order('id')
      .range(rows.length, rows.length + 999);
    if (error || !data || count == null) throw new Error('Signup history unavailable');
    rows.push(...data);
    if (rows.length >= count) return rows;
    if (!data.length) throw new Error('Incomplete signup history');
  }
}

async function fetchProductFunnel(): Promise<VisibilityReport['productFunnel']> {
  const supabase = getSupabaseAdmin();
  const since7dIso = new Date(Date.now() - 7 * 86_400_000).toISOString();
  const since24hIso = new Date(Date.now() - 86_400_000).toISOString();
  const dayKeys = lastNDaysKeys(7);

  const [
    totalUsersRes,
    recentProfiles,
    totalTradesRes,
    trades7dRes,
    trades24hRes,
    waitlistRes,
    downloadsRes,
  ] = await Promise.all([
    supabase.from('profiles').select('id', { count: 'exact', head: true }),
    fetchRecentProfiles(supabase, since7dIso),
    supabase.from('paper_trades').select('id', { count: 'exact', head: true }),
    supabase.from('paper_trades').select('id', { count: 'exact', head: true }).gte('created_at', since7dIso),
    supabase.from('paper_trades').select('id', { count: 'exact', head: true }).gte('created_at', since24hIso),
    supabase.from('waitlist').select('id', { count: 'exact', head: true }),
    supabase.from('downloads').select('id', { count: 'exact', head: true }),
  ]);

  const cutoff24hMs = Date.now() - 86_400_000;
  if (totalUsersRes.error || totalUsersRes.count == null) throw new Error('Account count unavailable');
  const signupDayMap = new Map<string, number>(dayKeys.map((k) => [k, 0]));
  let signups24h = 0;

  for (const row of recentProfiles) {
    if (!row.created_at) continue;
    if (new Date(row.created_at).getTime() >= cutoff24hMs) signups24h += 1;
    const dk = istDateKey(row.created_at);
    if (signupDayMap.has(dk)) {
      signupDayMap.set(dk, (signupDayMap.get(dk) || 0) + 1);
    }
  }

  return {
    totalUsers: totalUsersRes.count,
    signups24h,
    signups7d: recentProfiles.length,
    dailySignups: dayKeys.map((date) => ({ date, signups: signupDayMap.get(date) || 0 })),
    totalPaperTrades: totalTradesRes.error ? null : totalTradesRes.count,
    trades24h: trades24hRes.error ? null : trades24hRes.count,
    trades7d: trades7dRes.error ? null : trades7dRes.count,
    waitlistCount: waitlistRes.error ? null : waitlistRes.count,
    downloadsCount: downloadsRes.error ? null : downloadsRes.count,
  };
}

async function fetchArticleActions(db: ReturnType<typeof getSupabaseAdmin>, since: string) {
  const metrics = (Object.keys(articleButtons) as ArticleAction[]).map(action => ({
    action, label: articleButtons[action], clicks: 0, registrations: 0,
  }));
  let offset = 0;
  for (;;) {
    const { data, error, count } = await db.from('organic_visits')
      .select('path, utm_medium', { count: 'exact' })
      .in('path', [clickPath, registeredPath])
      .gte('created_at', since)
      .order('created_at').order('id')
      .range(offset, offset + 999);
    if (error || !data || count == null) return null;
    for (const row of data) {
      const metric = metrics.find(item => item.action === row.utm_medium);
      if (!metric) continue;
      metric.clicks++;
      if (row.path === registeredPath) metric.registrations++;
    }
    offset += data.length;
    if (offset >= count) return metrics;
    if (!data.length) return null;
  }
}

async function fetchWebsiteTraffic(): Promise<VisibilityReport['websiteTraffic']> {
  const supabase = getSupabaseAdmin();
  const since7dIso = new Date(Date.now() - 7 * 86_400_000).toISOString();

  const { data, error } = await supabase
    .from('organic_visits')
    .select('host, path, referrer_source, device_type, visitor_id, created_at, utm_source, utm_medium, utm_campaign')
    .not('path', 'like', '/api/%')
    .gte('created_at', since7dIso)
    .order('created_at', { ascending: false })
    .limit(5000);

  if (error && !['PGRST205', '42P01'].includes(error.code)) throw new Error('Page views unavailable');
  if (error) {
    return {
      tableReady: false,
      live5mVisitors: 0,
      views24h: 0,
      views7d: 0,
      uniqueVisitors24h: 0,
      uniqueVisitors7d: 0,
      sources: [],
      campaigns: [],
      articleActions: null,
      topHosts: [],
      topPaths: [],
      devices: [],
      recentVisits: [],
    };
  }

  const rows = data || [];
  const nowMs = Date.now();
  const cutoff5m = nowMs - 5 * 60_000;
  const cutoff24h = nowMs - 86_400_000;

  const live5mSet = new Set<string>();
  const uniq24hSet = new Set<string>();
  const uniq7dSet = new Set<string>();
  const sourceCounts = new Map<string, number>();
  const hostCounts = new Map<string, number>();
  const pathCounts = new Map<string, number>();
  const deviceCounts = new Map<string, number>();
  let views24h = 0;

  for (const row of rows) {
    const ts = row.created_at ? new Date(row.created_at).getTime() : 0;
    const vid = row.visitor_id || `${row.host}-${row.created_at}`;

    uniq7dSet.add(vid);
    if (ts >= cutoff24h) {
      views24h += 1;
      uniq24hSet.add(vid);
    }
    if (ts >= cutoff5m) {
      live5mSet.add(vid);
    }

    const src = String(row.referrer_source || 'direct');
    sourceCounts.set(src, (sourceCounts.get(src) || 0) + 1);

    const h = String(row.host || 'paperpe.in');
    hostCounts.set(h, (hostCounts.get(h) || 0) + 1);

    const pKey = h === 'paperpe.in' || h === 'www.paperpe.in' ? String(row.path || '/') : `${h}${row.path || '/'}`;
    pathCounts.set(pKey, (pathCounts.get(pKey) || 0) + 1);

    const dev = String(row.device_type || 'desktop');
    deviceCounts.set(dev, (deviceCounts.get(dev) || 0) + 1);
  }

  const total7d = rows.length || 1;
  const sources = Array.from(sourceCounts.entries())
    .map(([source, count]) => ({
      source,
      count,
      sharePct: Math.round((count / total7d) * 100),
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  const topHosts = Array.from(hostCounts.entries())
    .map(([host, count]) => ({ host, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  const topPaths = Array.from(pathCounts.entries())
    .map(([path, count]) => ({ path, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  const devices = Array.from(deviceCounts.entries())
    .map(([device, count]) => ({ device, count }))
    .sort((a, b) => b.count - a.count);

  const recentVisits = rows.slice(0, 12).map((row) => ({
    host: String(row.host || 'paperpe.in'),
    path: String(row.path || '/'),
    source: String(row.referrer_source || 'direct'),
    device: String(row.device_type || 'desktop'),
    createdAt: String(row.created_at || ''),
  }));

  return {
    tableReady: true,
    live5mVisitors: live5mSet.size,
    views24h,
    views7d: rows.length,
    uniqueVisitors24h: uniq24hSet.size,
    uniqueVisitors7d: uniq7dSet.size,
    sources,
    campaigns: summarizeCampaigns(rows),
    articleActions: await fetchArticleActions(supabase, since7dIso),
    topHosts,
    topPaths,
    devices,
    recentVisits,
  };
}

/** Collects live organic visibility metrics across social APIs, YouTube, Telegram, and Supabase. */
export async function collectOrganicVisibility(): Promise<VisibilityReport> {
  const [instagram, facebook, youtube, telegram, publishing, productFunnel, websiteTraffic] =
    await Promise.all([
      fetchInstagramVisibility(),
      fetchFacebookVisibility(),
      fetchYouTubeVisibility(),
      fetchTelegramVisibility(),
      fetchPublishingStats(),
      fetchProductFunnel(),
      fetchWebsiteTraffic(),
    ]);

  const gscConfigured = Boolean(cleanEnv(process.env.GOOGLE_SEARCH_CONSOLE_CREDENTIALS));

  return {
    generatedAt: new Date().toISOString(),
    channels: {
      instagram,
      facebook,
      youtube,
      telegram,
      x: {
        status: 'rss-active',
        handle: '@paperpe_in',
        rssPostsFeed: '/api/social/rss?type=posts',
        rssReelsFeed: '/api/social/rss?type=reels',
        note: 'Public RSS feeds ready (IFTTT disconnected; add X API keys or manual share for @paperpe_in).',
      },
      searchConsole: {
        configured: gscConfigured,
        note: 'Connect Google Search Console directly in Search Console to inspect Search impressions & CTR.',
      },
    },
    publishing,
    productFunnel,
    websiteTraffic,
  };
}
