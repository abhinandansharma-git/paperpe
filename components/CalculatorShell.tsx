'use client';

import Link from 'next/link';
import { ArrowLeft, ArrowUpRight, type LucideIcon } from 'lucide-react';

interface CalculatorShellProps {
  title: string;
  subtitle: string;
  category: string;
  icon: LucideIcon;
  children: React.ReactNode;
  related?: { label: string; href: string }[];
}

export function formatINR(value: number, maxDecimals = 0): string {
  if (!Number.isFinite(value)) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: maxDecimals,
    minimumFractionDigits: maxDecimals,
  }).format(value);
}

export default function CalculatorShell({
  title,
  subtitle,
  category,
  icon: Icon,
  children,
  related = [],
}: CalculatorShellProps) {
  return (
    <div className="min-h-screen bg-theme-soft text-theme-ink transition-colors">
      <section className="border-b border-theme-border bg-theme-bg px-6 py-12">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Link
              href="/tools"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-theme-muted transition-colors hover:text-theme-ink"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> All Calculators
            </Link>
            <span className="rounded-full bg-[#00C805]/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#008f04] dark:bg-[#CCFF00]/15 dark:text-[#CCFF00]">
              {category}
            </span>
          </div>

          <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#0d0f0d] text-[#CCFF00] dark:bg-[#CCFF00] dark:text-black">
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <h1 className="rh-serif text-3xl font-normal leading-tight text-theme-ink md:text-4xl">
                  {title}
                </h1>
                <p className="mt-1.5 max-w-2xl text-sm leading-6 text-theme-muted">{subtitle}</p>
              </div>
            </div>

            <Link href="/trade" className="rh-pill-dark shrink-0 px-4 py-2.5 text-xs">
              Practice on PaperPe <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-6xl px-6 py-10">
        {children}

        {related.length > 0 && (
          <section className="mt-12 border-t border-theme-border pt-8">
            <p className="rh-kicker mb-4">More PaperPe Calculators</p>
            <div className="flex flex-wrap gap-2.5">
              {related.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="inline-flex items-center gap-1.5 rounded-full border border-theme-border bg-theme-card px-4 py-2 text-xs font-medium text-theme-ink transition-colors hover:border-theme-ink"
                >
                  {item.label} <ArrowUpRight className="h-3.5 w-3.5 text-theme-muted" />
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
