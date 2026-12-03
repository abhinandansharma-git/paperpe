import type { Metadata } from 'next';
import { buildRouteMetadata } from '@/lib/seo/catalog';
import { RouteSeoShell } from '@/components/RouteSeoShell';

export async function generateMetadata(): Promise<Metadata> {
  return buildRouteMetadata('/tools/cagr-xirr');
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <RouteSeoShell routePath="/tools/cagr-xirr">{children}</RouteSeoShell>;
}
