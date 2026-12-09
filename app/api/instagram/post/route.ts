import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { IG_POST_TEMPLATES, selectTemplateForDate, type IgPostSlot } from '@/lib/instagram/content';
import { verifyAdminUser } from '@/lib/firebase/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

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

function getSupabaseLogClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key);
}

async function graphPost(path: string, params: Record<string, string>) {
  const body = new URLSearchParams(params);
  const res = await fetch(`${GRAPH_BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString(),
  });
  const json = await res.json();
  if (!res.ok || json.error) {
    throw new Error(json?.error?.message || `Instagram API error (${res.status})`);
  }
  return json;
}

async function waitForContainerFinished(containerId: string, accessToken: string) {
  for (let i = 0; i < 10; i++) {
    const res = await fetch(
      `${GRAPH_BASE}/${containerId}?fields=status_code,status&access_token=${encodeURIComponent(accessToken)}`
    );
    const json = await res.json();
    if (json.status_code === 'FINISHED') return;
    if (json.status_code === 'ERROR') {
      throw new Error(json.status || 'Instagram rejected media container');
    }
    await new Promise((r) => setTimeout(r, 1200));
  }
}

async function publishToInstagram(imageUrls: string[], caption: string) {
  const igUserId = process.env.INSTAGRAM_USER_ID;
  const accessToken = process.env.INSTAGRAM_ACCESS_TOKEN;

  if (!igUserId || !accessToken) {
    throw new Error('Missing INSTAGRAM_USER_ID or INSTAGRAM_ACCESS_TOKEN in environment variables.');
  }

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
    const childIds: string[] = [];
    for (const url of imageUrls) {
      const child = await graphPost(`/${igUserId}/media`, {
        image_url: url,
        is_carousel_item: 'true',
        access_token: accessToken,
      });
      await waitForContainerFinished(child.id, accessToken);
      childIds.push(child.id);
    }

    const parent = await graphPost(`/${igUserId}/media`, {
      media_type: 'CAROUSEL',
      children: childIds.join(','),
      caption,
      access_token: accessToken,
    });
    publishContainerId = parent.id;
    await waitForContainerFinished(publishContainerId, accessToken);
  }

  const published = await graphPost(`/${igUserId}/media_publish`, {
    creation_id: publishContainerId,
    access_token: accessToken,
  });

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

  if (imageUrls.length === 1) {
    const photoRes = await graphPost(`/${matchedPage.id}/photos`, {
      url: imageUrls[0],
      caption,
      access_token: matchedPage.access_token,
    });
    return {
      success: true,
      pageId: matchedPage.id,
      postId: photoRes.post_id || photoRes.id,
    };
  }

  const attachedMediaParams: Record<string, string> = {
    message: caption,
    access_token: matchedPage.access_token,
  };

  for (let i = 0; i < imageUrls.length; i++) {
    const uploaded = await graphPost(`/${matchedPage.id}/photos`, {
      url: imageUrls[i],
      published: 'false',
      access_token: matchedPage.access_token,
    });
    attachedMediaParams[`attached_media[${i}]`] = JSON.stringify({ media_fbid: uploaded.id });
  }

  const feedRes = await graphPost(`/${matchedPage.id}/feed`, attachedMediaParams);
  return {
    success: true,
    pageId: matchedPage.id,
    postId: feedRes.id,
  };
}

async function publishSyncedSocialPost(slug: string, imageUrls: string[], caption: string) {
  const igResult = await publishToInstagram(imageUrls, caption);

  let fbResult: FacebookSyncResult;
  try {
    fbResult = await publishToFacebookPage(imageUrls, caption);
  } catch (err: any) {
    fbResult = { success: false, error: err?.message || 'Facebook publish failed' };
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
    if (fbResult.success) {
      await sb.from('social_posts').insert({
        tweet_text: caption,
        tweet_type: `fb:${slug}`,
        tweet_id: fbResult.postId || null,
        success: true,
        posted_at: nowIso,
      });
    }
  }

  return { igResult, fbResult };
}

function buildPublicCardUrls(slug: string, slideCount: number): string[] {
  const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || 'https://paperpe.in').replace(/\/$/, '');
  return Array.from({ length: slideCount }, (_, idx) =>
    `${baseUrl}/api/instagram/card?slug=${encodeURIComponent(slug)}&slide=${idx + 1}`
  );
}

// Called automatically by Vercel Cron
export async function GET(req: NextRequest) {
  if (!(await verifyAuthorized(req))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const slug = searchParams.get('slug') || undefined;
  const rawSlot = searchParams.get('slot');
  const slot: IgPostSlot | undefined =
    rawSlot === 'morning' || rawSlot === 'evening' ? rawSlot : undefined;

  // Anti-burst spacing (4 hours allows morning + evening slots twice daily) & anti-repeat history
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
      const fourHoursMs = 4 * 60 * 60 * 1000;
      if (!Number.isNaN(latestAt) && Date.now() - latestAt < fourHoursMs) {
        return NextResponse.json({
          skipped: true,
          reason: 'Already posted within 4 hours',
          lastPostedAt: recent[0].posted_at,
        });
      }
      recentSlugs = recent
        .map((r: any) => String(r.tweet_type || '').replace(/^ig:/, '').trim())
        .filter(Boolean);
    }
  }

  const template = selectTemplateForDate(new Date(), slug, slot, recentSlugs);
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
    const { igResult, fbResult } = await publishSyncedSocialPost(
      template.slug,
      imageUrls,
      template.caption
    );

    return NextResponse.json({
      success: true,
      slug: template.slug,
      mediaId: igResult.mediaId,
      imageUrls,
      facebook: fbResult,
    });
  } catch (err: any) {
    console.error('Instagram cron publish failed:', err);
    return NextResponse.json({ error: err?.message || 'Instagram publish failed' }, { status: 500 });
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
  const template = selectTemplateForDate(new Date(), body.slug, slot);
  const caption = typeof body.caption === 'string' && body.caption.trim() ? body.caption : template.caption;
  const imageUrls = buildPublicCardUrls(template.slug, template.slides.length);
  const configured = Boolean(process.env.INSTAGRAM_USER_ID && process.env.INSTAGRAM_ACCESS_TOKEN);

  if (action === 'preview') {
    return NextResponse.json({
      configured,
      activeSlug: template.slug,
      template,
      templates: IG_POST_TEMPLATES.map((t) => ({
        slug: t.slug,
        theme: t.theme,
        title: t.slides[0]?.headline || t.slug,
        slideCount: t.slides.length,
        caption: t.caption,
      })),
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
    const { igResult, fbResult } = await publishSyncedSocialPost(template.slug, imageUrls, caption);
    return NextResponse.json({
      success: true,
      mediaId: igResult.mediaId,
      slug: template.slug,
      facebook: fbResult,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Failed to publish' }, { status: 500 });
  }
}
