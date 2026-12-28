import crypto from 'crypto';
import { createClient } from '@supabase/supabase-js';

export function cleanTelegramEnv(value: string | undefined): string {
  return (value || '').replace(/[\uFEFF\r\n]/g, '').trim();
}

export function escapeTelegramHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function getTelegramConfig(): { botToken: string; channelId: string } | null {
  const botToken = cleanTelegramEnv(process.env.TELEGRAM_BOT_TOKEN);
  const channelId = cleanTelegramEnv(process.env.TELEGRAM_CHANNEL_ID);
  if (!botToken || !channelId) return null;
  return { botToken, channelId };
}

export function isAuthorizedBearer(authHeader: string | null, envKeys: string[]): boolean {
  const actual = (authHeader || '').trim();
  if (!actual) return false;
  const actualBuf = Buffer.from(actual, 'utf8');
  return envKeys.some((key) => {
    const secret = cleanTelegramEnv(process.env[key]);
    if (!secret) return false;
    const expectedBuf = Buffer.from(`Bearer ${secret}`, 'utf8');
    return actualBuf.length === expectedBuf.length && crypto.timingSafeEqual(actualBuf, expectedBuf);
  });
}

export function getOptionalSupabaseAdmin() {
  const url = cleanTelegramEnv(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const key = cleanTelegramEnv(process.env.SUPABASE_SERVICE_ROLE_KEY);
  if (!url || !key) return null;
  return createClient(url, key);
}

export async function logTelegramSocialPost(row: {
  type: string;
  text: string;
  messageId?: string | null;
  success: boolean;
}): Promise<void> {
  const sb = getOptionalSupabaseAdmin();
  if (!sb) return;
  try {
    await sb.from('social_posts').insert({
      tweet_type: row.type,
      tweet_text: row.text.slice(0, 1000),
      tweet_id: row.messageId ?? null,
      success: row.success,
      posted_at: new Date().toISOString(),
    });
  } catch (err) {
    console.error(`Failed to log social_posts (${row.type}):`, err);
  }
}

export async function callTelegramApi(
  method: string,
  payload: Record<string, unknown>,
  timeoutMs = 10_000
): Promise<{ ok: boolean; messageId?: string; error?: string }> {
  const config = getTelegramConfig();
  if (!config) {
    return { ok: false, error: 'Missing TELEGRAM_BOT_TOKEN or TELEGRAM_CHANNEL_ID' };
  }

  try {
    const res = await fetch(`https://api.telegram.org/bot${config.botToken}/${method}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: config.channelId,
        ...payload,
      }),
      signal: AbortSignal.timeout(timeoutMs),
    });

    const json = await res.json().catch(() => null);
    if (!res.ok || !json?.ok) {
      const desc = typeof json?.description === 'string' ? json.description : `Telegram ${method} error (${res.status})`;
      return { ok: false, error: desc.replaceAll(config.botToken, '[redacted]') };
    }

    const messageId = json?.result?.message_id != null ? String(json.result.message_id) : undefined;
    return { ok: true, messageId };
  } catch (err: any) {
    const raw = err?.message || `Telegram ${method} request failed`;
    return { ok: false, error: String(raw).replaceAll(config.botToken, '[redacted]') };
  }
}
