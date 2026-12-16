import type { ReactNode } from 'react';
import JsonLd from '@/components/JsonLd';
import {
  ROUTE_SEO,
  buildCalculatorSchema,
  getRequestCanonical,
} from '@/lib/seo/catalog';
import { buildRouteSpecificSchemas } from '@/lib/seo/schemas';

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

  return (
    <>
      {schemas.map((schema, idx) => (
        <JsonLd key={idx} data={schema} />
      ))}
      {children}
    </>
  );
}
