import type { ReactNode } from 'react';
import Link from 'next/link';
import JsonLd from '@/components/JsonLd';
import {
  ROUTE_SEO,
  buildCalculatorSchema,
  getRequestCanonical,
} from '@/lib/seo/catalog';
import {
  buildRouteSpecificSchemas,
  getRouteFaqs,
} from '@/lib/seo/schemas';

export async function RouteSeoShell({
  routePath,
  children,
}: {
  routePath: string;
  children: ReactNode;
}) {
  const entry = ROUTE_SEO[routePath];
  if (!entry) {
    return <>{children}</>;
  }

  const { canonicalUrl } = await getRequestCanonical(routePath);
  const schemas: Record<string, unknown>[] = [];

  if (entry.isCalculator) {
    schemas.push(buildCalculatorSchema(entry, canonicalUrl));
  }
  schemas.push(...buildRouteSpecificSchemas(entry, canonicalUrl));

  const visibleFaqs = getRouteFaqs(entry.path);

  return (
    <>
      {schemas.map((schema, idx) => (
        <JsonLd key={idx} data={schema} />
      ))}
      {children}
      {visibleFaqs.length > 0 && (
        <section className="border-t border-theme-border bg-theme-soft px-6 py-12 text-theme-ink">
          <div className="mx-auto max-w-4xl">
            <p className="rh-kicker">Formulas &amp; Quick Answers</p>
            <h2 className="rh-serif mt-2 text-2xl font-normal text-theme-ink md:text-3xl">
              {entry.title.replace(/\s*\|\s*PaperPe.*$/i, '')} — Key Questions
            </h2>
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {visibleFaqs.map((faq) => (
                <div key={faq.q} className="rounded-2xl border border-theme-border bg-theme-card p-5">
                  <h3 className="text-sm font-semibold text-theme-ink">{faq.q}</h3>
                  <p className="mt-2 text-xs leading-6 text-theme-muted">{faq.a}</p>
                </div>
              ))}
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-3 text-xs">
              <Link href="/trade" className="rh-pill-dark px-4 py-2 text-xs">
                Practice Free in ₹10L Virtual Desk
              </Link>
              <Link href="/learn" className="rh-pill-outline-light px-4 py-2 text-xs">
                Learn Formulas in PaperPe Academy
              </Link>
              <a
                href="https://t.me/paperpe_in"
                target="_blank"
                rel="noopener noreferrer"
                className="rh-pill-outline-light px-4 py-2 text-xs"
              >
                Join @paperpe_in Telegram
              </a>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
