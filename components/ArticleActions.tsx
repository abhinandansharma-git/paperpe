'use client';

import Link from 'next/link';
import { ArrowRight, Send } from 'lucide-react';
import { articleButtons, trackArticleClick } from '@/lib/analytics/blog-actions';

export default function ArticleActions({ slug }: { slug: string }) {
  return (
    <div data-article-actions className="mx-auto mt-7 flex max-w-xs flex-col justify-center gap-3 sm:max-w-none sm:flex-row sm:flex-wrap">
      <Link href="/signup" className="rh-pill-dark px-5" onClick={() => trackArticleClick(slug, 'signup')}>
        {articleButtons.signup} <ArrowRight aria-hidden="true" className="h-4 w-4" />
      </Link>
      <Link href="/trade" className="rh-pill-outline-light px-5" onClick={() => trackArticleClick(slug, 'trade')}>
        {articleButtons.trade}
      </Link>
      <a href="https://t.me/paperpe_in" target="_blank" rel="noopener noreferrer"
        className="rh-pill-outline-dark px-5" onClick={() => trackArticleClick(slug, 'telegram')}>
        <Send aria-hidden="true" className="h-4 w-4" /> {articleButtons.telegram}
      </a>
    </div>
  );
}
