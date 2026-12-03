import type { Metadata } from 'next';
import { buildRouteMetadata } from '@/lib/seo/catalog';
import { RouteSeoShell } from '@/components/RouteSeoShell';

export async function generateMetadata(): Promise<Metadata> {
  return buildRouteMetadata('/brokerage-calculator');
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <RouteSeoShell routePath="/brokerage-calculator">{children}</RouteSeoShell>;
}
