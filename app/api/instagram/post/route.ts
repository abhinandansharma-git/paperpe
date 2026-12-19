import { facebookCaption, topicLink } from '@/lib/social/links';
import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { IG_POST_TEMPLATES, type IgPostSlot } from '@/lib/instagram/content';
import {
  LIVE_TOPIC_SLUGS,
  buildLiveMarketTemplate,
  resolvePostTemplateForDate,
} from '@/lib/instagram/market-topics';
import { verifyAdminUser } from '@/lib/firebase/server';
import { isTwitterConfigured, postTweetWithImages } from '@/agents/social/twitter';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const GRAPH_BASE = 'https://graph.facebook.com/v21.0';
const SOCIAL_AUTOMATION_PAUSED = true;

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

function getSupabaseLogClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key);
}

async function graphPost(path: string, params: Record<string, string>) {
  const body = new URLSearchParams(params);
  let lastError = 'Instagram API error';

  for (let attempt = 0; attempt < 3; attempt++) {
    const res = await fetch(`${GRAPH_BASE}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString(),
    });
    const json = await res.json();
    if (res.ok && !json.error) {
      return json;
    }

    lastError = json?.error?.message || `Instagram API error (${res.status})`;
    const isTransient =
      res.status >= 500 ||
      /unknown error|please retry|temporarily|try again/i.test(lastError);
    if (!isTransient || attempt === 2) {
      throw new Error(lastError);
    }
    await new Promise((r) => setTimeout(r, 2000 * (attempt + 1)));
  }

  throw new Error(lastError);
}

async function waitForContainerFinished(containerId: string, accessToken: string) {
  let lastStatus = 'UNKNOWN';
  for (let i = 0; i < 20; i++) {
    const res = await fetch(
      `${GRAPH_BASE}/${containerId}?fields=status_code,status&access_token=${encodeURIComponent(accessToken)}`
    );
    const json = await res.json();
    lastStatus = String(json?.status_code || 'UNKNOWN');
    if (lastStatus === 'FINISHED') return;
    if (lastStatus === 'ERROR' || lastStatus === 'EXPIRED') {
      throw new Error(json?.status || `Instagram rejected media container (${lastStatus})`);
    }
    await new Promise((r) => setTimeout(r, 1500));
  }
  throw new Error(`Instagram media container not ready (${lastStatus})`);
}

async function publishContainerWithRetry(igUserId: string, creationId: string, accessToken: string) {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      return await graphPost(`/${igUserId}/media_publish`, {
        creation_id: creationId,
        access_token: accessToken,
      });
    } catch (err: any) {
      const msg = String(err?.message || '');
      const isNotReady = /media id is not available/i.test(msg);
      if (!isNotReady || attempt === 2) {
        throw err;
      }
      await new Promise((r) => setTimeout(r, 2500));
    }
  }
  throw new Error('Instagram media_publish failed after retries');
}

async function publishToInstagram(imageUrls: string[], caption: string) {
  const igUserId = process.env.INSTAGRAM_USER_ID;
  const accessToken = process.env.INSTAGRAM_ACCESS_TOKEN;

  if (!igUserId || !accessToken) {
    throw new Error('Missing INSTAGRAM_USER_ID or INSTAGRAM_ACCESS_TOKEN in environment variables.');
  }

  // Warm generated JPEG card routes before Instagram's crawler fetches them
  await Promise.allSettled(imageUrls.map((u) => fetch(u).then((r) => r.arrayBuffer())));

  let publishContainerId: string;

  if (imageUrls.length === 1) {
    const created = await graphPost(`/${igUserId}/media`, {
      image_url: imageUrls[0],
      caption,
      access_token: accessToken,
    });
    publishContainerId = created.id;
    await waitForContainerFinished(publishContainerId, accessToken);
  } else {
    const childIds = await Promise.all(
      imageUrls.map(async (url) => {
        const child = await graphPost(`/${igUserId}/media`, {
          image_url: url,
          is_carousel_item: 'true',
          access_token: accessToken,
        });
        await waitForContainerFinished(child.id, accessToken);
        return child.id as string;
      })
    );

    const parent = await graphPost(`/${igUserId}/media`, {
      media_type: 'CAROUSEL',
      children: childIds.join(','),
      caption,
      access_token: accessToken,
    });
    publishContainerId = parent.id;
    await waitForContainerFinished(publishContainerId, accessToken);
  }

  const published = await publishContainerWithRetry(igUserId, publishContainerId, accessToken);

  return { creationId: publishContainerId, mediaId: published.id };
}

interface FacebookSyncResult {
  success: boolean;
  pageId?: string;
  postId?: string;
  error?: string;
}

async function publishToFacebookPage(imageUrls: string[], caption: string): Promise<FacebookSyncResult> {
  const igUserId = process.env.INSTAGRAM_USER_ID || '';
  const accessToken = process.env.INSTAGRAM_ACCESS_TOKEN || '';
  const explicitPageId = process.env.FACEBOOK_PAGE_ID || '';

  const accountsRes = await fetch(
    `${GRAPH_BASE}/me/accounts?fields=id,name,access_token,instagram_business_account&access_token=${encodeURIComponent(accessToken)}`
  );
  const accountsJson = await accountsRes.json();
  if (!accountsRes.ok || accountsJson.error) {
    return {
      success: false,
      error: accountsJson?.error?.message || `Failed to fetch Facebook Pages (${accountsRes.status})`,
    };
  }

  const pages: Array<{
    id: string;
    name?: string;
    access_token?: string;
    instagram_business_account?: { id: string };
  }> = accountsJson.data || [];

  const matchedPage =
    (explicitPageId && pages.find((p) => p.id === explicitPageId)) ||
    (igUserId && pages.find((p) => p.instagram_business_account?.id === igUserId)) ||
    pages[0];

  if (!matchedPage?.id || !matchedPage?.access_token) {
    return { success: false, error: 'No linked Facebook Page with access_token found.' };
  }

  const attachedMediaParams: Record<string, string> = {
    message: caption,
    published: 'true',
    access_token: matchedPage.access_token,
  };

  const uploadedPhotos = await Promise.all(
    imageUrls.map((url) =>
      graphPost(`/${matchedPage.id}/photos`, {
        url,
        published: 'false',
        access_token: matchedPage.access_token!,
      })
    )
  );
  uploadedPhotos.forEach((uploaded, i) => {
    attachedMediaParams[`attached_media[${i}]`] = JSON.stringify({ media_fbid: uploaded.id });
  });

  const feedRes = await graphPost(`/${matchedPage.id}/feed`, attachedMediaParams);
  return {
    success: true,
    pageId: matchedPage.id,
    postId: feedRes.id,
  };
}

interface ChannelSyncResult {
  success: boolean;
  id?: string;
  permalink?: string;
  error?: string;
}

async function getInstagramPermalink(mediaId: string): Promise<string | undefined> {
  const accessToken = process.env.INSTAGRAM_ACCESS_TOKEN || '';
  if (!accessToken || !mediaId) return undefined;
  try {
    const res = await fetch(
      `${GRAPH_BASE}/${encodeURIComponent(mediaId)}?fields=permalink&access_token=${encodeURIComponent(accessToken)}`
    );
    const json = await res.json();
    return typeof json?.permalink === 'string' ? json.permalink : undefined;
  } catch {
    return undefined;
  }
}

async function publishToInstagramStory(storyImageUrl: string): Promise<ChannelSyncResult> {
  const igUserId = process.env.INSTAGRAM_USER_ID || '';
  const accessToken = process.env.INSTAGRAM_ACCESS_TOKEN || '';
  if (!igUserId || !accessToken) {
    return { success: false, error: 'Missing Instagram credentials' };
  }

  await fetch(storyImageUrl).then((r) => r.arrayBuffer()).catch(() => {});

  const created = await graphPost(`/${igUserId}/media`, {
    media_type: 'STORIES',
    image_url: storyImageUrl,
    access_token: accessToken,
  });
  await waitForContainerFinished(created.id, accessToken);
  const published = await publishContainerWithRetry(igUserId, created.id, accessToken);

  return { success: true, id: published.id };
}

function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

async function publishToTelegramChannel(opts: {
  slug: string;
  imageUrl: string;
  headline: string;
  caption: string;
  igPermalink?: string;
  fbPermalink?: string;
}): Promise<ChannelSyncResult> {
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const channelId = process.env.TELEGRAM_CHANNEL_ID;
  if (!botToken || !channelId) {
    return { success: false, error: 'Missing TELEGRAM_BOT_TOKEN or TELEGRAM_CHANNEL_ID' };
  }

  const baseBody = opts.caption
    .replace(/\n—\n[\s\S]*$/, '')
    .trim()
    .slice(0, 650);

  const lines = [
    `📌 <b>${escapeHtml(opts.headline)}</b>`,
    '',
    escapeHtml(baseBody),
    '',
  ];
  if (opts.igPermalink) {
    lines.push(`📸 Instagram: <a href="${opts.igPermalink}">View &amp; Save Post</a>`);
  }

  const rowButtons: Array<{ text: string; url: string }> = [
    { text: 'Explore this topic', url: topicLink(opts.slug, 'telegram') },
  ];
  if (opts.igPermalink) {
    rowButtons.push({ text: '📸 Instagram', url: opts.igPermalink });
  }
  if (opts.fbPermalink) {
    rowButtons.push({ text: '📘 Facebook', url: opts.fbPermalink });
  }

  const sendRes = await fetch(`https://api.telegram.org/bot${botToken}/sendPhoto`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: channelId,
      photo: opts.imageUrl,
      caption: lines.join('\n').slice(0, 1020),
      parse_mode: 'HTML',
      reply_markup: { inline_keyboard: [rowButtons] },
    }),
  });
  const sendJson = await sendRes.json();
  if (!sendRes.ok || !sendJson.ok) {
    return { success: false, error: sendJson?.description || `Telegram sendPhoto error (${sendRes.status})` };
  }

  const messageId = String(sendJson.result.message_id);
  return { success: true, id: messageId };
}

function buildXTweetCopy(slug: string, headline: string, caption: string, tags: string[]): string {
  const cleanBody = caption
    .replace(/\n—\n[\s\S]*$/, '')
    .replace(/\s+/g, ' ')
    .trim();
  const chosenTags = tags.slice(0, 2).join(' ');
  const footer = `\n\n${topicLink(slug, 'x')}${chosenTags ? ` ${chosenTags}` : ''}`;
  const budget = Math.max(80, 276 - footer.length);

  let snippet = `${headline}\n\n${cleanBody}`;
  if (snippet.length > budget) {
    snippet = `${snippet.slice(0, budget - 1).trimEnd()}…`;
  }
  return `${snippet}${footer}`;
}

async function publishToXChannel(opts: {
  slug: string;
  imageUrls: string[];
  headline: string;
  caption: string;
  tags: string[];
}): Promise<ChannelSyncResult> {
  if (!isTwitterConfigured()) {
    return { success: false };
  }
  const tweetText = buildXTweetCopy(opts.slug, opts.headline, opts.caption, opts.tags);
  const res = await postTweetWithImages(tweetText, opts.imageUrls);
  if (!res.success) {
    return { success: false, error: res.error };
  }
  return { success: true, id: res.id, permalink: res.permalink };
}

async function publishSyncedSocialPost(
  slug: string,
  headline: string,
  imageUrls: string[],
  caption: string,
  tags: string[]
) {
  const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || 'https://paperpe.in').replace(/\/$/, '');
  const dateParam = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
  const storyCardUrl = `${baseUrl}/api/instagram/card?slug=${encodeURIComponent(slug)}&slide=1&format=story&d=${dateParam}`;

  const igResult = await publishToInstagram(imageUrls, caption);
  const igPermalink = await getInstagramPermalink(igResult.mediaId);

  let storyResult: ChannelSyncResult;
  try {
    storyResult = await publishToInstagramStory(storyCardUrl);
  } catch (err: any) {
    storyResult = { success: false, error: err?.message || 'Instagram Story publish failed' };
  }

  let fbResult: FacebookSyncResult;
  try {
    fbResult = await publishToFacebookPage(imageUrls, facebookCaption(caption, slug));
  } catch (err: any) {
    fbResult = { success: false, error: err?.message || 'Facebook publish failed' };
  }

  let tgResult: ChannelSyncResult;
  try {
    tgResult = await publishToTelegramChannel({
      slug,
      imageUrl: imageUrls[0],
      headline,
      caption,
      igPermalink,
      fbPermalink: fbResult.postId ? `https://www.facebook.com/${fbResult.postId}` : undefined,
    });
  } catch (err: any) {
    tgResult = { success: false, error: err?.message || 'Telegram cross-share failed' };
  }

  let xResult: ChannelSyncResult;
  try {
    xResult = await publishToXChannel({ slug, imageUrls, headline, caption, tags });
  } catch (err: any) {
    xResult = { success: false, error: err?.message || 'X cross-share failed' };
  }

  const sb = getSupabaseLogClient();
  if (sb) {
    const nowIso = new Date().toISOString();
    await sb.from('social_posts').insert({
      tweet_text: caption,
      tweet_type: `ig:${slug}`,
      tweet_id: igResult.mediaId,
      success: true,
      posted_at: nowIso,
    });
    if (storyResult.success) {
      await sb.from('social_posts').insert({
        tweet_text: caption,
        tweet_type: `ig-story:${slug}`,
        tweet_id: storyResult.id || null,
        success: true,
        posted_at: nowIso,
      });
    }
    if (fbResult.success) {
      await sb.from('social_posts').insert({
        tweet_text: facebookCaption(caption, slug),
        tweet_type: `fb:${slug}`,
        tweet_id: fbResult.postId || null,
        success: true,
        posted_at: nowIso,
      });
    }
    if (tgResult.success) {
      await sb.from('social_posts').insert({
        tweet_text: caption,
        tweet_type: `tg:${slug}`,
        tweet_id: tgResult.id || null,
        success: true,
        posted_at: nowIso,
      });
    }
    if (xResult.success) {
      await sb.from('social_posts').insert({
        tweet_text: caption,
        tweet_type: `x:${slug}`,
        tweet_id: xResult.id || null,
        success: true,
        posted_at: nowIso,
      });
    } else if (xResult.error) {
      await sb.from('social_posts').insert({
        tweet_text: xResult.error.slice(0, 1000),
        tweet_type: `x-error:${slug}`,
        tweet_id: null,
        success: false,
        posted_at: nowIso,
      });
    }
  }

  return { igResult, igPermalink, storyResult, fbResult, tgResult, xResult };
}

function buildPublicCardUrls(slug: string, slideCount: number): string[] {
  const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || 'https://paperpe.in').replace(/\/$/, '');
  const dateParam = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
  return Array.from({ length: slideCount }, (_, idx) =>
    `${baseUrl}/api/instagram/card?slug=${encodeURIComponent(slug)}&slide=${idx + 1}&d=${dateParam}`
  );
}

// Called automatically by Vercel Cron
export async function GET(req: NextRequest) {
  if (!(await verifyAuthorized(req))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  if (SOCIAL_AUTOMATION_PAUSED) {
    return NextResponse.json({
      skipped: true,
      paused: true,
      reason: 'Post automation is paused by owner until resumed.',
    });
  }

  const { searchParams } = new URL(req.url);
  const slug = searchParams.get('slug') || undefined;
  const rawSlot = searchParams.get('slot');
  const slot: IgPostSlot | undefined =
    rawSlot === 'morning' || rawSlot === 'evening' ? rawSlot : undefined;

  // Brief 20-minute double-fire guard only (never blocks morning/evening slots after a delay)
  const sb = getSupabaseLogClient();
  let recentSlugs: string[] = [];
  if (sb) {
    const { data: recent } = await sb
      .from('social_posts')
      .select('id, tweet_type, posted_at')
      .like('tweet_type', 'ig:%')
      .eq('success', true)
      .order('posted_at', { ascending: false })
      .limit(30);

    if (recent && recent.length > 0) {
      const latestAt = new Date(recent[0].posted_at).getTime();
      const twentyMinutesMs = 20 * 60 * 1000;
      if (!slug && !Number.isNaN(latestAt) && Date.now() - latestAt < twentyMinutesMs) {
        return NextResponse.json({
          skipped: true,
          reason: 'Already posted within 20 minutes (duplicate trigger guard)',
          lastPostedAt: recent[0].posted_at,
        });
      }
      recentSlugs = recent
        .map((r: any) => String(r.tweet_type || '').replace(/^ig:/, '').trim())
        .filter(Boolean);
    }
  }

  const { template } = await resolvePostTemplateForDate(new Date(), slug, slot, recentSlugs);
  const imageUrls = buildPublicCardUrls(template.slug, template.slides.length);

  if (!process.env.INSTAGRAM_USER_ID || !process.env.INSTAGRAM_ACCESS_TOKEN) {
    return NextResponse.json(
      {
        configured: false,
        error: 'INSTAGRAM_USER_ID / INSTAGRAM_ACCESS_TOKEN not configured yet.',
        template: template.slug,
        imageUrls,
      },
      { status: 503 }
    );
  }

  try {
    const headline = template.slides[0]?.headline || template.slug;
    const { igResult, igPermalink, storyResult, fbResult, tgResult, xResult } = await publishSyncedSocialPost(
      template.slug,
      headline,
      imageUrls,
      template.caption,
      template.tags
    );

    return NextResponse.json({
      success: true,
      slug: template.slug,
      mediaId: igResult.mediaId,
      permalink: igPermalink,
      imageUrls,
      story: storyResult,
      facebook: fbResult,
      telegram: tgResult,
      x: xResult,
    });
  } catch (err: any) {
    const errMsg = err?.message || 'Instagram publish failed';
    console.error('Instagram cron publish failed:', err);
    if (sb) {
      await sb.from('social_posts').insert({
        tweet_text: errMsg.slice(0, 1000),
        tweet_type: `ig-error:${template.slug}`,
        success: false,
        posted_at: new Date().toISOString(),
      });
    }
    return NextResponse.json({ error: errMsg }, { status: 500 });
  }
}

// Called by /admin Instagram Studio for preview or manual 1-click publishing
export async function POST(req: NextRequest) {
  if (!(await verifyAuthorized(req))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  const action = body.action === 'publish' ? 'publish' : 'preview';
  const rawSlot = body.slot;
  const slot: IgPostSlot | undefined =
    rawSlot === 'morning' || rawSlot === 'evening' ? rawSlot : undefined;
  const { template } = await resolvePostTemplateForDate(new Date(), body.slug, slot);
  const caption = typeof body.caption === 'string' && body.caption.trim() ? body.caption : template.caption;
  const imageUrls = buildPublicCardUrls(template.slug, template.slides.length);
  const configured = Boolean(process.env.INSTAGRAM_USER_ID && process.env.INSTAGRAM_ACCESS_TOKEN);

  if (action === 'preview') {
    const livePreviewTemplates = (
      await Promise.all(LIVE_TOPIC_SLUGS.map((s) => buildLiveMarketTemplate(s)))
    )
      .filter((t): t is NonNullable<typeof t> => Boolean(t))
      .map((t) => ({
        slug: t.slug,
        theme: t.theme,
        title: t.slides[0]?.headline || t.slug,
        slideCount: t.slides.length,
        caption: t.caption,
      }));

    return NextResponse.json({
      configured,
      activeSlug: template.slug,
      template,
      templates: [
        ...livePreviewTemplates,
        ...IG_POST_TEMPLATES.map((t) => ({
          slug: t.slug,
          theme: t.theme,
          title: t.slides[0]?.headline || t.slug,
          slideCount: t.slides.length,
          caption: t.caption,
        })),
      ],
      imageUrls,
    });
  }

  if (!configured) {
    return NextResponse.json(
      { error: 'Add INSTAGRAM_USER_ID and INSTAGRAM_ACCESS_TOKEN in Vercel Environment Variables first.' },
      { status: 400 }
    );
  }

  try {
    const headline = template.slides[0]?.headline || template.slug;
    const { igResult, igPermalink, storyResult, fbResult, tgResult, xResult } = await publishSyncedSocialPost(
      template.slug,
      headline,
      imageUrls,
      caption,
      template.tags
    );
    return NextResponse.json({
      success: true,
      mediaId: igResult.mediaId,
      permalink: igPermalink,
      slug: template.slug,
      story: storyResult,
      facebook: fbResult,
      telegram: tgResult,
      x: xResult,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Failed to publish' }, { status: 500 });
  }
}
