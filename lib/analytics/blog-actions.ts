export const articleButtons = {
  signup: 'Create Free Account',
  trade: 'Try Paper Trading',
  telegram: 'Join Telegram',
} as const;
export type ArticleAction = keyof typeof articleButtons;

// The visit API reserves /api/* paths for actions. Page views cannot use those paths.
export const clickPath = '/api/analytics/blog-click';
export const registeredPath = clickPath + '/registered';
export const attributionWindow = 30 * 60_000;
const storageKey = 'paperpe_article_click';

export function isClickId(value: unknown): value is string {
  return typeof value === 'string' && /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(value);
}

export function trackArticleClick(slug: string, action: ArticleAction) {
  if (window.location.hostname !== 'paperpe.in' || !window.crypto?.randomUUID) return;
  const id = window.crypto.randomUUID();
  if (action !== 'telegram') {
    try {
      window.sessionStorage.setItem(storageKey, JSON.stringify({ id, time: Date.now() }));
    } catch {
      // Still count the click when storage is disabled.
    }
  }
  const body = JSON.stringify({ event: 'blog-footer', slug, action, id });
  const url = '/api/analytics/visit';
  try {
    if (navigator.sendBeacon?.(url, new Blob([body], { type: 'application/json' }))) return;
  } catch {
    // Some browsers disable beacons.
  }
  void fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, keepalive: true })
    .catch(() => {});
}

export function pendingArticleClick(): string | undefined {
  try {
    const entry = JSON.parse(window.sessionStorage.getItem(storageKey) || 'null');
    const age = Date.now() - entry?.time;
    if (age >= 0 && age < attributionWindow && isClickId(entry?.id)) return entry.id;
  } catch {
    // Storage is optional.
  }
}

export function clearArticleClick(id: string) {
  try {
    if (pendingArticleClick() === id) window.sessionStorage.removeItem(storageKey);
  } catch {
    // Sign-in must work even when storage is restricted.
  }
}
