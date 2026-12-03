import type { ReactNode } from 'react';
import JsonLd from '@/components/JsonLd';
import {
  ROUTE_SEO,
  buildCalculatorSchema,
  getRequestCanonical,
} from '@/lib/seo/catalog';

export async function RouteSeoShell({
  routePath,
  children,
}: {
  routePath: string;
  children: ReactNode;
}) {
  const entry = ROUTE_SEO[routePath];
  if (!entry?.isCalculator) {
    return <>{children}</>;
  }

  const { canonicalUrl } = await getRequestCanonical(routePath);
  const schema = buildCalculatorSchema(entry, canonicalUrl);

  return (
    <>
      <JsonLd data={schema} />
      {children}
    </>
  );
}
