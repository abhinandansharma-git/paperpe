'use client';

import { useState } from 'react';
import { Check, Copy, Share2 } from 'lucide-react';
import { campaignLink } from '@/lib/social/links';

export default function ShareResource({ path, title }: { path: string; title: string }) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'manual'>('idle');
  const campaign = path.slice(1).replaceAll('/', '-') || 'homepage';
  const url = (source: string) => campaignLink(path, source, 'share', campaign);

  async function share(native: boolean) {
    try {
      if (native && navigator.share) {
        await navigator.share({ title, text: title, url: url('native') });
        return;
      }
      await navigator.clipboard.writeText(url('copy'));
      setStatus('copied');
    } catch (error) {
      if ((error as Error).name !== 'AbortError') setStatus('manual');
    }
  }

  const links = [
    ['WhatsApp', 'https://wa.me/?text=' + encodeURIComponent(title + ' ' + url('whatsapp'))],
    ['Telegram', 'https://t.me/share/url?' + new URLSearchParams({ url: url('telegram'), text: title })],
    ['X', 'https://twitter.com/intent/tweet?' + new URLSearchParams({ url: url('x'), text: title.slice(0, 125) })],
    ['LinkedIn', 'https://www.linkedin.com/sharing/share-offsite/?url=' + encodeURIComponent(url('linkedin'))],
  ];

  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-3 text-sm text-theme-ink">
      <button type="button" className="rh-pill-dark px-4 py-2 text-xs" onClick={() => share(true)}>
        <Share2 size={15} /> Share
      </button>
      {links.map(([label, href]) => (
        <a key={label} href={href} rel="nofollow noopener noreferrer" target="_blank" className="py-2 underline-offset-4 hover:underline">{label}</a>
      ))}
      <button type="button" className="flex items-center gap-2 py-2" onClick={() => share(false)} aria-live="polite">
        {status === 'copied' ? <><Check size={15} /> Copied</> : <><Copy size={15} /> Copy link</>}
      </button>
      {status === 'manual' && (
        <input aria-label="Select and copy this link" readOnly value={url('copy')} onFocus={e => e.target.select()} className="w-full rounded-lg bg-theme-soft p-3" />
      )}
    </div>
  );
}
