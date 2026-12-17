'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Clock, ChevronRight, BookOpen } from 'lucide-react';
import type { BlogPost } from './posts';

const categories = ['All', 'Options', 'Commodities', 'Strategies', 'Trading Psychology', 'Risk Management', 'Market Analysis', 'Brokers', 'Hindi'];

export default function BlogDirectory({ posts }: { posts: Omit<BlogPost, 'content'>[] }) {
  const [selectedCategory, setSelectedCategory] = useState('All');

  const visiblePosts =
    selectedCategory === 'All' ? posts : posts.filter((p) => p.category === selectedCategory);

  return (
    <div className="min-h-screen bg-theme-soft text-theme-ink transition-colors">
      <section className="border-b border-theme-border bg-theme-bg px-6 py-16 text-theme-ink">
        <div className="mx-auto max-w-4xl text-center">
          <div className="rh-kicker inline-flex items-center gap-2 rounded-full bg-[#00C805]/10 px-4 py-1.5 dark:bg-[#CCFF00]/15">
            <BookOpen className="h-3.5 w-3.5" /> Editorial Guides
          </div>
          <h1 className="rh-serif mt-5 text-4xl font-normal text-theme-ink md:text-6xl">
            Trading Guides &amp; Playbooks
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-[17px] leading-7 text-theme-muted">
            Free guides on NSE options, MCX commodities, risk sizing, and trader psychology — written for Indian markets.
          </p>
        </div>
      </section>

      <section className="border-b border-theme-border bg-theme-bg px-6 py-5">
        <div className="mx-auto flex max-w-6xl gap-2 overflow-x-auto pb-1">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition-all ${
                selectedCategory === cat
                  ? 'bg-[#0d0f0d] text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black'
                  : 'bg-theme-soft text-theme-muted hover:text-theme-ink'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      <section className="px-6 py-12">
        <div className="mx-auto max-w-6xl">
          <div className="grid gap-6 md:grid-cols-2">
            {visiblePosts.map((post) => (
              <Link key={post.slug} href={`/blog/${post.slug}`} className="group block">
                <article lang={post.category === 'Hindi' ? 'hi-IN' : 'en-IN'} className="rh-card-light flex h-full flex-col justify-between p-7">
                  <div>
                    <div className="mb-3 flex items-center gap-3">
                      <span className="rounded-full bg-[#0d0f0d] px-3 py-0.5 text-[11px] font-semibold text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black">
                        {post.category}
                      </span>
                      <span className="flex items-center gap-1 text-xs text-theme-muted">
                        <Clock className="h-3 w-3" /> {post.readTime}
                      </span>
                    </div>
                    <h2 className="rh-serif text-2xl font-normal text-theme-ink transition-colors group-hover:text-[#009E04] dark:group-hover:text-[#CCFF00]">
                      {post.title}
                    </h2>
                    <p className="mt-3 text-sm leading-6 text-theme-muted">{post.excerpt}</p>
                  </div>
                  <div className="mt-6 flex items-center justify-between border-t border-theme-border pt-4 text-xs">
                    <span className="text-theme-muted">{post.date}</span>
                    <span className="inline-flex items-center gap-1 font-semibold text-theme-ink group-hover:text-[#009E04] dark:group-hover:text-[#CCFF00]">
                      Read article <ChevronRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </article>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
