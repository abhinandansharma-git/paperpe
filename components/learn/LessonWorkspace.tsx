'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  Circle,
  BookOpen,
  ArrowRight,
  ArrowLeft,
  ArrowUpRight,
  HelpCircle,
  Search,
  Sparkles,
  ShieldCheck,
  Award,
} from 'lucide-react';
import {
  ACADEMY_TRACKS,
  GLOSSARY_TERMS,
  READINESS_CHECKS,
  type AcademyLesson,
  type GlossaryTerm,
  type TrackLevel,
} from '@/lib/learn/curriculum';
import { analyzeTraderBehavior, type PaperTradeLike } from '@/lib/trading/coach';
import { DEFAULT_VIRTUAL_CAPITAL } from '@/lib/trading/instruments';

const STORAGE_KEY = 'paperpe_academy_progress_v1';

interface SavedProgress {
  completedLessons: string[];
  checkedReadiness: string[];
}

export default function LessonWorkspace() {
  const [selectedLevel, setSelectedLevel] = useState<'All' | TrackLevel>('All');
  const [activeLessonId, setActiveLessonId] = useState<string>(
    ACADEMY_TRACKS[0].lessons[0].id
  );
  const [completedLessons, setCompletedLessons] = useState<string[]>([]);
  const [checkedReadiness, setCheckedReadiness] = useState<string[]>([]);
  const [demoTrades, setDemoTrades] = useState<PaperTradeLike[]>([]);
  const [quizChoice, setQuizChoice] = useState<Record<string, number>>({});
  const [glossaryQuery, setGlossaryQuery] = useState('');
  const [glossaryCategory, setGlossaryCategory] = useState<'All' | GlossaryTerm['category']>('All');

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<SavedProgress>;
        if (Array.isArray(parsed.completedLessons)) setCompletedLessons(parsed.completedLessons);
        if (Array.isArray(parsed.checkedReadiness)) setCheckedReadiness(parsed.checkedReadiness);
      }
      const rawTrades = localStorage.getItem('paperpe_demo_trades_v1');
      if (rawTrades) {
        const parsedTrades = JSON.parse(rawTrades);
        if (Array.isArray(parsedTrades)) setDemoTrades(parsedTrades);
      }
    } catch {
      // ignore storage errors safely
    }
  }, []);

  const persistProgress = (lessons: string[], readiness: string[]) => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ completedLessons: lessons, checkedReadiness: readiness })
      );
    } catch {
      // ignore quota/private-mode errors
    }
  };

  const toggleLessonComplete = (id: string) => {
    const exists = completedLessons.includes(id);
    const next = exists ? completedLessons.filter((item) => item !== id) : [...completedLessons, id];
    setCompletedLessons(next);
    persistProgress(next, checkedReadiness);
  };

  const toggleReadiness = (id: string) => {
    const exists = checkedReadiness.includes(id);
    const next = exists ? checkedReadiness.filter((item) => item !== id) : [...checkedReadiness, id];
    setCheckedReadiness(next);
    persistProgress(completedLessons, next);
  };

  const allLessons: Array<AcademyLesson & { trackTitle: string; trackOrder: string; level: TrackLevel }> =
    useMemo(
      () =>
        ACADEMY_TRACKS.flatMap((t) =>
          t.lessons.map((l) => ({ ...l, trackTitle: t.title, trackOrder: t.order, level: t.level }))
        ),
      []
    );

  const activeIndex = Math.max(
    0,
    allLessons.findIndex((l) => l.id === activeLessonId)
  );
  const activeLesson = allLessons[activeIndex] || allLessons[0];
  const prevLesson = activeIndex > 0 ? allLessons[activeIndex - 1] : null;
  const nextLesson = activeIndex < allLessons.length - 1 ? allLessons[activeIndex + 1] : null;

  const filteredTracks =
    selectedLevel === 'All'
      ? ACADEMY_TRACKS
      : ACADEMY_TRACKS.filter((t) => t.level === selectedLevel || t.level === 'All Levels');

  const completionPct = Math.round((completedLessons.length / allLessons.length) * 100);
  const readinessPct = Math.round((checkedReadiness.length / READINESS_CHECKS.length) * 100);

  const filteredGlossary = useMemo(() => {
    const q = glossaryQuery.trim().toLowerCase();
    return GLOSSARY_TERMS.filter((item) => {
      const catMatch = glossaryCategory === 'All' || item.category === glossaryCategory;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        item.term.toLowerCase().includes(q) ||
        item.plainMeaning.toLowerCase().includes(q) ||
        item.indiaRule.toLowerCase().includes(q)
      );
    });
  }, [glossaryQuery, glossaryCategory]);

  const selectLessonAndScroll = (lessonId: string) => {
    setActiveLessonId(lessonId);
    const el = document.getElementById('lesson-reader');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  const selectedAnswer = quizChoice[activeLesson.id];
  const isQuizAnswered = typeof selectedAnswer === 'number';
  const isQuizCorrect = isQuizAnswered && selectedAnswer === activeLesson.quiz.correctIdx;

  return (
    <div className="space-y-16">
      {/* MASTERY TRACKER + TRACK GRID */}
      <section id="curriculum" className="scroll-mt-24">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="rh-kicker">Structured Curriculum · 6 Tracks · 18 Lessons</span>
            <h2 className="rh-serif mt-2 text-3xl font-normal text-theme-ink md:text-4xl">
              Step-by-step from zero to disciplined F&amp;O.
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((level) => (
              <button
                key={level}
                type="button"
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

        {/* Saved Progress Bar */}
        <div className="rh-surface-panel mb-8 flex flex-wrap items-center justify-between gap-4 p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#00C805]/12 text-[#009E04] dark:bg-[#CCFF00]/15 dark:text-[#CCFF00]">
              <Award className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-theme-ink">
                Your Academy Progress:{' '}
                <span className="rh-mono text-[#009E04] dark:text-[#CCFF00]">
                  {completedLessons.length}/{allLessons.length} lessons
                </span>
              </p>
              <p className="text-xs text-theme-muted">
                Saved automatically in your browser · Finish a quiz &amp; mark lessons done as you practice
              </p>
            </div>
          </div>

          <div className="flex w-full items-center gap-3 sm:w-64">
            <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-theme-elevated">
              <div
                className="h-full rounded-full bg-[#009E04] transition-all duration-300 dark:bg-[#CCFF00]"
                style={{ width: `${completionPct}%` }}
              />
            </div>
            <span className="rh-mono w-10 text-right text-xs font-semibold text-theme-ink">
              {completionPct}%
            </span>
          </div>
        </div>

        {/* 6 Curriculum Track Cards */}
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredTracks.map((track) => {
            const doneCount = track.lessons.filter((l) => completedLessons.includes(l.id)).length;
            return (
              <div key={track.id} className="rh-card-light flex flex-col justify-between p-6">
                <div>
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className="rh-mono rounded-full border border-theme-border bg-theme-elevated px-2.5 py-0.5 text-[11px] font-semibold text-theme-ink">
                      TRACK {track.order} · {track.level.toUpperCase()}
                    </span>
                    <span className="rounded-full bg-[#00C805]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#009E04] dark:bg-[#CCFF00]/15 dark:text-[#CCFF00]">
                      {track.badge}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold text-theme-ink">{track.title}</h3>
                  <p className="mt-1.5 text-xs leading-5 text-theme-muted">{track.subtitle}</p>

                  <div className="mt-4 space-y-2 border-t border-theme-border pt-4">
                    {track.lessons.map((lesson) => {
                      const isDone = completedLessons.includes(lesson.id);
                      const isSelected = activeLesson.id === lesson.id;
                      return (
                        <button
                          key={lesson.id}
                          type="button"
                          onClick={() => selectLessonAndScroll(lesson.id)}
                          className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs transition-all ${
                            isSelected
                              ? 'bg-[#0d0f0d] font-semibold text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black'
                              : 'bg-theme-elevated text-theme-ink hover:bg-theme-soft'
                          }`}
                        >
                          <span className="flex items-center gap-2 truncate">
                            {isDone ? (
                              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#00C805]" />
                            ) : (
                              <Circle className="h-3.5 w-3.5 shrink-0 opacity-50" />
                            )}
                            <span className="truncate">{lesson.title}</span>
                          </span>
                          <span className="rh-mono shrink-0 text-[10px] opacity-75">{lesson.duration}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-theme-border pt-3 text-xs text-theme-muted">
                  <span className="rh-mono">
                    {doneCount}/{track.lessons.length} completed
                  </span>
                  <button
                    type="button"
                    onClick={() => selectLessonAndScroll(track.lessons[0].id)}
                    className="inline-flex items-center gap-1 font-semibold text-[#009E04] hover:underline dark:text-[#CCFF00]"
                  >
                    Open track <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* INLINE INTERACTIVE LESSON READER + QUIZ */}
        <div
          id="lesson-reader"
          className="rh-surface-panel mt-8 scroll-mt-24 overflow-hidden border-2 border-[#0d0f0d]/15 dark:border-[#CCFF00]/25"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-theme-border bg-theme-elevated px-6 py-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rh-mono rounded-full bg-[#0d0f0d] px-3 py-1 text-[11px] font-semibold text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black">
                TRACK {activeLesson.trackOrder} · {activeLesson.trackTitle}
              </span>
              <span className="text-xs font-medium text-theme-muted">
                Lesson {activeIndex + 1} of {allLessons.length} · {activeLesson.duration} read
              </span>
            </div>

            <button
              type="button"
              onClick={() => toggleLessonComplete(activeLesson.id)}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                completedLessons.includes(activeLesson.id)
                  ? 'bg-[#00C805]/15 text-[#009E04] dark:bg-[#CCFF00]/20 dark:text-[#CCFF00]'
                  : 'border border-theme-border bg-theme-card text-theme-ink hover:border-[#009E04]'
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {completedLessons.includes(activeLesson.id) ? 'Completed' : 'Mark Complete'}
            </button>
          </div>

          <div className="grid gap-8 p-6 md:p-8 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              <div>
                <h3 className="rh-serif text-2xl font-normal text-theme-ink md:text-3xl">
                  {activeLesson.title}
                </h3>
                <p className="mt-3 text-[15px] leading-7 text-theme-muted">{activeLesson.summary}</p>
              </div>

              <div className="rounded-2xl border border-[#009E04]/25 bg-[#00C805]/8 p-5 dark:border-[#CCFF00]/30 dark:bg-[#CCFF00]/10">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#008f04] dark:text-[#CCFF00]">
                  Golden Rule
                </p>
                <p className="mt-1.5 text-sm font-semibold leading-6 text-theme-ink">
                  {activeLesson.keyRule}
                </p>
              </div>

              <div className="rounded-2xl border border-theme-border bg-theme-elevated p-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-theme-muted">
                  Real Indian Market Example
                </p>
                <p className="mt-1.5 text-sm leading-6 text-theme-ink">{activeLesson.indiaExample}</p>
              </div>

              <div>
                <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-theme-muted">
                  How to Apply This Before Your Next Trade
                </p>
                <div className="space-y-2.5">
                  {activeLesson.steps.map((step, i) => (
                    <div
                      key={i}
                      className="flex items-start gap-3 rounded-2xl border border-theme-border bg-theme-soft px-4 py-3 text-sm text-theme-ink"
                    >
                      <span className="rh-mono mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#0d0f0d] text-[11px] font-bold text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black">
                        {i + 1}
                      </span>
                      <span>{step}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-1">
                <Link href={activeLesson.toolHref} className="rh-pill-dark text-xs">
                  <span>{activeLesson.toolLabel}</span>
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
                {activeLesson.blogHref ? (
                  <Link href={activeLesson.blogHref} className="rh-pill-outline-light text-xs">
                    <BookOpen className="h-3.5 w-3.5" />
                    <span>{activeLesson.blogLabel || 'Read Deep-Dive Guide'}</span>
                  </Link>
                ) : null}
              </div>
            </div>

            {/* Interactive Quiz Column */}
            <div className="flex flex-col justify-between gap-6 rounded-3xl border border-theme-border bg-theme-soft p-6 lg:col-span-5">
              <div>
                <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-theme-border bg-theme-card px-3 py-1 text-[11px] font-semibold text-theme-ink">
                  <HelpCircle className="h-3.5 w-3.5 text-[#009E04] dark:text-[#CCFF00]" />
                  Quick Knowledge Check
                </div>
                <h4 className="text-base font-semibold leading-6 text-theme-ink">
                  {activeLesson.quiz.question}
                </h4>

                <div className="mt-4 space-y-2.5">
                  {activeLesson.quiz.options.map((opt, idx) => {
                    const picked = selectedAnswer === idx;
                    const correct = idx === activeLesson.quiz.correctIdx;
                    let cls =
                      'border-theme-border bg-theme-card text-theme-ink hover:border-theme-ink/40';
                    if (isQuizAnswered) {
                      if (correct) {
                        cls =
                          'border-[#009E04] bg-[#00C805]/15 font-semibold text-theme-ink dark:border-[#CCFF00] dark:bg-[#CCFF00]/15';
                      } else if (picked) {
                        cls =
                          'border-[#e04400] bg-[#e04400]/15 text-theme-ink dark:border-[#FF5000] dark:bg-[#FF5000]/15';
                      }
                    }
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          setQuizChoice((prev) => ({ ...prev, [activeLesson.id]: idx }));
                          if (
                            idx === activeLesson.quiz.correctIdx &&
                            !completedLessons.includes(activeLesson.id)
                          ) {
                            const updated = [...completedLessons, activeLesson.id];
                            setCompletedLessons(updated);
                            persistProgress(updated, checkedReadiness);
                          }
                        }}
                        className={`w-full rounded-2xl border p-3.5 text-left text-xs leading-5 transition-all ${cls}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>

                {isQuizAnswered ? (
                  <div
                    className={`mt-4 rounded-2xl border p-4 text-xs leading-5 ${
                      isQuizCorrect
                        ? 'border-[#009E04]/30 bg-[#00C805]/10 text-theme-ink dark:border-[#CCFF00]/30'
                        : 'border-[#e04400]/30 bg-[#e04400]/10 text-theme-ink'
                    }`}
                  >
                    <p className="font-semibold">
                      {isQuizCorrect ? '✓ Spot on! Lesson marked complete.' : 'Not quite — check the takeaway:'}
                    </p>
                    <p className="mt-1 text-theme-muted">{activeLesson.quiz.explanation}</p>
                  </div>
                ) : (
                  <p className="mt-4 text-xs text-theme-muted">
                    Pick an answer to verify your grasp and mark this lesson completed automatically.
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-theme-border pt-4">
                <button
                  type="button"
                  disabled={!prevLesson}
                  onClick={() => prevLesson && setActiveLessonId(prevLesson.id)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-theme-border bg-theme-card px-4 py-2 text-xs font-semibold text-theme-ink disabled:opacity-40"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> Prev
                </button>
                <button
                  type="button"
                  disabled={!nextLesson}
                  onClick={() => nextLesson && setActiveLessonId(nextLesson.id)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#0d0f0d] px-4 py-2 text-xs font-semibold text-[#CCFF00] disabled:opacity-40 dark:bg-[#CCFF00] dark:text-black"
                >
                  Next Lesson <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PRE-LIVE READINESS CHECKLIST */}
      <section id="readiness" className="scroll-mt-24">
        <div className="rh-surface-panel p-6 md:p-8">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="rh-kicker">Capital Protection Gate</span>
              <h2 className="rh-serif mt-2 text-3xl font-normal text-theme-ink">
                Before risking ₹1 of real money, check all 6 milestones.
              </h2>
              <p className="mt-1.5 text-sm text-theme-muted">
                SEBI data shows 9 out of 10 individual F&amp;O traders lose money. Use this checklist as your launch gate before funding a live broker.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-3 rounded-2xl border border-theme-border bg-theme-elevated px-5 py-3">
                <ShieldCheck className="h-6 w-6 text-[#009E04] dark:text-[#CCFF00]" />
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-theme-muted">
                    Checklist
                  </p>
                  <p className="rh-mono text-2xl font-bold text-theme-ink">{readinessPct}%</p>
                </div>
              </div>
              <Link
                href="/analytics"
                className="flex items-center gap-3 rounded-2xl border border-[#009E04]/35 bg-[#00C805]/10 px-5 py-3 dark:border-[#CCFF00]/35 dark:bg-[#CCFF00]/10"
              >
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-theme-muted">
                    Combined Go-Live Score
                  </p>
                  <p className="rh-mono text-2xl font-bold text-[#009E04] dark:text-[#CCFF00]">
                    {analyzeTraderBehavior(demoTrades, DEFAULT_VIRTUAL_CAPITAL, readinessPct).goLiveReadiness.score}/100
                  </p>
                </div>
              </Link>
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {READINESS_CHECKS.map((item) => {
              const checked = checkedReadiness.includes(item.id);
              return (
                <div
                  key={item.id}
                  className={`flex items-start justify-between gap-4 rounded-2xl border p-4 transition-all ${
                    checked
                      ? 'border-[#009E04]/40 bg-[#00C805]/8 dark:border-[#CCFF00]/40 dark:bg-[#CCFF00]/10'
                      : 'border-theme-border bg-theme-elevated'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggleReadiness(item.id)}
                    className="flex flex-1 items-start gap-3 text-left"
                  >
                    {checked ? (
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#009E04] dark:text-[#CCFF00]" />
                    ) : (
                      <Circle className="mt-0.5 h-5 w-5 shrink-0 text-theme-muted" />
                    )}
                    <div>
                      <p className="text-sm font-semibold text-theme-ink">{item.title}</p>
                      <p className="mt-1 text-xs leading-5 text-theme-muted">{item.detail}</p>
                    </div>
                  </button>
                  <Link
                    href={item.href}
                    className="shrink-0 rounded-full border border-theme-border bg-theme-card px-3 py-1.5 text-[11px] font-semibold text-theme-ink hover:border-[#009E04]"
                  >
                    {item.ctaLabel}
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* INDIAN TRADING JARGON BUSTER DICTIONARY */}
      <section id="dictionary" className="scroll-mt-24">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="rh-kicker">Indian Jargon Buster · 16 Core Concepts</span>
            <h2 className="rh-serif mt-2 text-3xl font-normal text-theme-ink">
              Every trading term decoded without textbook fluff.
            </h2>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-theme-muted" />
            <input
              type="text"
              value={glossaryQuery}
              onChange={(e) => setGlossaryQuery(e.target.value)}
              placeholder="Search VIX, Max Pain, MTF, STT..."
              className="rh-input pl-10"
            />
          </div>
        </div>

        <div className="mb-6 flex flex-wrap gap-2">
          {(['All', 'F&O', 'Greeks', 'Risk', 'Orders', 'MCX', 'Tax'] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setGlossaryCategory(cat)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                glossaryCategory === cat
                  ? 'bg-[#0d0f0d] text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black'
                  : 'border border-theme-border bg-theme-card text-theme-muted hover:text-theme-ink'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredGlossary.map((entry) => (
            <div key={entry.term} className="rh-card-light flex flex-col justify-between p-5">
              <div>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="rounded-full bg-[#00C805]/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#009E04] dark:bg-[#CCFF00]/15 dark:text-[#CCFF00]">
                    {entry.category}
                  </span>
                  <Sparkles className="h-3.5 w-3.5 text-theme-muted" />
                </div>
                <h3 className="text-base font-semibold text-theme-ink">{entry.term}</h3>
                <p className="mt-1.5 text-xs leading-5 text-theme-muted">{entry.plainMeaning}</p>
                <div className="mt-3 rounded-xl border border-theme-border bg-theme-elevated p-3 text-xs leading-5 text-theme-ink">
                  <span className="font-semibold text-[#009E04] dark:text-[#CCFF00]">India Rule: </span>
                  {entry.indiaRule}
                </div>
              </div>

              <div className="mt-4 border-t border-theme-border pt-3">
                <Link
                  href={entry.toolHref}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#009E04] hover:underline dark:text-[#CCFF00]"
                >
                  <span>{entry.toolLabel}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
