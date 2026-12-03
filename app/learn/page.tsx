'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Play, Clock, BookOpen, ChevronRight, Star, Users } from 'lucide-react';

const courses = [
  { id: 1, title: 'Stock Market Basics', description: 'Learn the fundamentals of Indian stock markets, order types, and market structure.', duration: '45 min', lessons: 8, level: 'Beginner', image: '📈', enrolled: 2340 },
  { id: 2, title: 'Technical Analysis 101', description: 'Master candlestick patterns, support/resistance, and trend identification.', duration: '2 hrs', lessons: 15, level: 'Beginner', image: '📊', enrolled: 1890 },
  { id: 3, title: 'Options Trading Fundamentals', description: 'Understand calls, puts, strike prices, expiry, and core options strategies.', duration: '3 hrs', lessons: 20, level: 'Intermediate', image: '🎯', enrolled: 1560 },
  { id: 4, title: 'Risk Management', description: 'Learn position sizing, stop losses, and how to protect your trading capital.', duration: '1.5 hrs', lessons: 10, level: 'Beginner', image: '🛡️', enrolled: 2100 },
  { id: 5, title: 'Reading Option Chain', description: 'Decode OI, IV, PCR, and use option chain data to gauge institutional bias.', duration: '2.5 hrs', lessons: 12, level: 'Intermediate', image: '🔍', enrolled: 980 },
  { id: 6, title: 'Intraday Trading Strategies', description: 'Structured setups for day trading including ORB, VWAP, and momentum plays.', duration: '4 hrs', lessons: 25, level: 'Advanced', image: '⚡', enrolled: 750 },
];

const articles = [
  { title: 'Why 95% of F&O Traders Lose Money', readTime: '11 min', category: 'Psychology', slug: 'why-95-percent-traders-lose-money' },
  { title: 'How to Actually Read an Option Chain', readTime: '10 min', category: 'Options', slug: 'how-to-read-option-chain' },
  { title: 'Position Sizing: The Key to Surviving', readTime: '9 min', category: 'Risk Management', slug: 'position-sizing-guide' },
  { title: 'Theta Decay & Time Value Explained', readTime: '9 min', category: 'Options', slug: 'theta-decay-options' },
];

export default function LearnPage() {
  const [selectedLevel, setSelectedLevel] = useState('All');

  const filteredCourses =
    selectedLevel === 'All' ? courses : courses.filter((c) => c.level === selectedLevel);

  return (
    <div className="min-h-screen bg-theme-soft text-theme-ink transition-colors">
      <section className="border-b border-theme-border bg-theme-bg px-6 py-16 text-theme-ink">
        <div className="mx-auto max-w-7xl">
          <div className="rh-kicker inline-flex items-center gap-2 rounded-full bg-[#00C805]/10 px-3.5 py-1 dark:bg-[#CCFF00]/15">
            <BookOpen className="h-3.5 w-3.5" /> Learning Center
          </div>
          <h1 className="rh-serif mt-5 text-4xl font-normal text-theme-ink md:text-6xl">
            Learn to trade with discipline.
          </h1>
          <p className="mt-4 max-w-2xl text-[17px] leading-7 text-theme-muted">
            Free courses and deep-dive articles for Indian markets. Study at your own pace and practice every concept risk-free.
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-6 py-12">
        <div className="mb-12 grid grid-cols-2 gap-4 md:grid-cols-4">
          {[
            { icon: BookOpen, label: 'Courses', value: '12+' },
            { icon: Users, label: 'Learners', value: '5,000+' },
            { icon: Clock, label: 'Hours of Content', value: '20+' },
            { icon: Star, label: 'Avg Rating', value: '4.8' },
          ].map((stat) => (
            <div key={stat.label} className="rh-surface-panel p-6">
              <stat.icon className="mb-3 h-5 w-5 text-[#009E04] dark:text-[#CCFF00]" />
              <p className="rh-mono text-2xl font-semibold text-theme-ink">{stat.value}</p>
              <p className="mt-1 text-xs text-theme-muted">{stat.label}</p>
            </div>
          ))}
        </div>

        <div className="mb-14">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <h2 className="rh-serif text-3xl font-normal text-theme-ink">Structured Courses</h2>
            <div className="flex flex-wrap gap-2">
              {['All', 'Beginner', 'Intermediate', 'Advanced'].map((level) => (
                <button
                  key={level}
                  onClick={() => setSelectedLevel(level)}
                  className={`rounded-full px-4 py-2 text-xs font-semibold transition-all ${
                    selectedLevel === level
                      ? 'bg-[#0d0f0d] text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black'
                      : 'border border-theme-border bg-theme-card text-theme-muted hover:text-theme-ink'
                  }`}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredCourses.map((course) => (
              <div
                key={course.id}
                className="rh-card-light flex flex-col overflow-hidden"
              >
                <div className="flex h-32 items-center justify-center border-b border-theme-border bg-theme-elevated text-5xl">
                  {course.image}
                </div>
                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <div className="mb-3 flex items-center gap-2">
                      <span className="rounded-full bg-[#00C805]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#009E04] dark:bg-[#CCFF00]/15 dark:text-[#CCFF00]">
                        {course.level}
                      </span>
                      <span className="flex items-center gap-1 text-xs text-theme-muted">
                        <Clock className="h-3 w-3" /> {course.duration}
                      </span>
                    </div>
                    <h3 className="text-lg font-semibold text-theme-ink">{course.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-theme-muted">{course.description}</p>
                  </div>
                  <div className="mt-5 flex items-center justify-between border-t border-theme-border pt-4">
                    <div className="rh-mono flex items-center gap-3 text-xs text-theme-muted">
                      <span>{course.lessons} lessons</span>
                      <span>{course.enrolled.toLocaleString('en-IN')} enrolled</span>
                    </div>
                    <Link
                      href="/blog"
                      className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0d0f0d] text-[#CCFF00] transition-transform hover:scale-105 dark:bg-[#CCFF00] dark:text-black"
                      aria-label={`Open ${course.title}`}
                    >
                      <Play className="h-3.5 w-3.5 fill-current" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <div className="mb-6 flex items-center justify-between">
            <h2 className="rh-serif text-3xl font-normal text-theme-ink">Essential Reading</h2>
            <Link href="/blog" className="text-sm font-semibold text-[#009E04] hover:underline dark:text-[#CCFF00]">
              Browse all 27 guides →
            </Link>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {articles.map((article) => (
              <Link
                key={article.slug}
                href={`/blog/${article.slug}`}
                className="rh-card-light flex items-center justify-between p-6"
              >
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#009E04] dark:text-[#CCFF00]">
                    {article.category}
                  </span>
                  <h3 className="mt-1 font-semibold text-theme-ink">{article.title}</h3>
                  <span className="mt-2 flex items-center gap-1 text-xs text-theme-muted">
                    <Clock className="h-3 w-3" /> {article.readTime} read
                  </span>
                </div>
                <ChevronRight className="h-5 w-5 text-theme-muted" />
              </Link>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
