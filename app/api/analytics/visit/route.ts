import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/firebase/server';
import { getPostBySlug } from '@/app/blog/posts';
import { articleButtons, clickPath, isClickId } from '@/lib/analytics/blog-actions';

const BOT_UA_REGEX = /bot|crawler|spider|slurp|headless|lighthouse|pingdom|uptimerobot|curl|wget|python-requests/i;

const REFERRER_RULES: Array<[RegExp, string]> = [
  [/^(chatgpt\.com|chat\.openai\.com)$/i, 'chatgpt'],
  [/^(www\.)?perplexity\.ai$/i, 'perplexity'],
  [/^claude\.ai$/i, 'claude'],
  [/^gemini\.google\.com$/i, 'gemini'],
  [/^copilot\.microsoft\.com$/i, 'copilot'],
  [/^(www\.)?google\./i, 'google'],
  [/^(www\.|m\.)?(youtube\.com|youtu\.be)$/i, 'youtube'],
  [/^(www\.|l\.|m\.)?instagram\.com$/i, 'instagram'],
  [/^(t\.me|telegram\.me|telegram\.org|web\.telegram\.org)$/i, 'telegram'],
  [/^(t\.co|(www\.|mobile\.)?(x|twitter)\.com)$/i, 'x'],
  [/^(www\.|l\.|lm\.|m\.)?facebook\.com$/i, 'facebook'],
  [/^(www\.)?(bing\.com|duckduckgo\.com|search\.brave\.com|in\.search\.yahoo\.com|search\.yahoo\.com)$/i, 'search'],
  [/^(www\.)?(linkedin\.com|lnkd\.in)$/i, 'linkedin'],
  [/^(www\.|old\.)?reddit\.com$/i, 'reddit'],
];

function sanitizeText(value: unknown, maxLen: number): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  return trimmed.slice(0, maxLen);
}

function classifySource(referrerRaw: string | null, utmSource: string | null): {
  source: string;
  referrerHost: string | null;
} {
  let referrerHost: string | null = null;
  if (referrerRaw) {
    try {
      const parsed = new URL(referrerRaw);
      referrerHost = parsed.hostname.toLowerCase().slice(0, 150);
    } catch {
      referrerHost = null;
    }
  }

  if (referrerHost) {
    if (referrerHost === 'paperpe.in' || referrerHost.endsWith('.paperpe.in')) {
      return {
        source: utmSource ? utmSource.toLowerCase() : 'internal',
        referrerHost,
      };
    }
    for (const [pattern, label] of REFERRER_RULES) {
      if (pattern.test(referrerHost)) {
        return { source: label, referrerHost };
      }
    }
    return { source: 'referral', referrerHost };
  }

  if (utmSource) {
    return { source: utmSource.toLowerCase().slice(0, 60), referrerHost: null };
  }

  return { source: 'direct', referrerHost: null };
}

function detectDeviceType(ua: string): 'mobile' | 'tablet' | 'desktop' {
  if (/ipad|tablet|playbook|silk/i.test(ua)) return 'tablet';
  if (/mobi|android|iphone|ipod/i.test(ua)) return 'mobile';
  return 'desktop';
}

/** Records an anonymous organic pageview across paperpe.in and calculator subdomains. */
export async function POST(req: NextRequest) {
  try {
    const ua = req.headers.get('user-agent') || '';
    if (BOT_UA_REGEX.test(ua)) {
      return NextResponse.json({ ok: true, skipped: 'bot' });
    }

    const body = await req.json().catch(() => ({}));
    if (body?.event === 'blog-footer') {
      const { id, action, slug } = body;
      if (!isClickId(id) || typeof action !== 'string' || !Object.hasOwn(articleButtons, action)
        || typeof slug !== 'string' || slug.length > 120 || !getPostBySlug(slug)) {
        return NextResponse.json({ error: 'Invalid article action' }, { status: 400 });
      }
      if (req.headers.get('origin') !== 'https://paperpe.in') {
        return NextResponse.json({ error: 'Invalid origin' }, { status: 403 });
      }
      // One row per click. Duplicate deliveries must not overwrite a conversion.
      const { error } = await getSupabaseAdmin().from('organic_visits').upsert({
        id, host: 'paperpe.in', path: clickPath, device_type: detectDeviceType(ua),
        referrer_source: 'blog-footer', utm_source: 'blog', utm_medium: action, utm_campaign: slug,
      }, { onConflict: 'id', ignoreDuplicates: true });
      if (error) return NextResponse.json({ error: 'Click tracking unavailable' }, { status: 503 });
      return NextResponse.json({ ok: true });
    }
    const rawPath = sanitizeText(body.path, 300) || '/';
    const cleanPath = rawPath.split('?')[0] || '/';
    if (cleanPath.startsWith('/admin') || cleanPath.startsWith('/api')) {
      return NextResponse.json({ ok: true, skipped: 'internal-route' });
    }

    const headerHost = req.headers.get('host')?.split(':')[0]?.toLowerCase();
    const host = sanitizeText(body.host, 120)?.toLowerCase() || headerHost || 'paperpe.in';
    const utmSource = sanitizeText(body.utmSource, 100);
    const utmMedium = sanitizeText(body.utmMedium, 100);
    const utmCampaign = sanitizeText(body.utmCampaign, 120);
    const referrerRaw = sanitizeText(body.referrer, 400);
    const visitorId = sanitizeText(body.visitorId, 64);
    const { source, referrerHost } = classifySource(referrerRaw, utmSource);

    const supabase = getSupabaseAdmin();
    const { error } = await supabase.from('organic_visits').insert({
      host,
      path: cleanPath,
      referrer_source: source,
      referrer_host: referrerHost,
      utm_source: utmSource,
      utm_medium: utmMedium,
      utm_campaign: utmCampaign,
      device_type: detectDeviceType(ua),
      visitor_id: visitorId,
    });

    if (error) {
      const msg = error.message || '';
      if (error.code === 'PGRST205' || error.code === '42P01' || msg.includes('organic_visits')) {
        return NextResponse.json({ ok: true, pendingTable: true }, { status: 202 });
      }
      return NextResponse.json({ error: msg }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Failed to record visit' }, { status: 500 });
  }
}
