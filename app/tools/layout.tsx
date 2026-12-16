import type { Metadata } from 'next';
import { buildRouteMetadata } from '@/lib/seo/catalog';

export async function generateMetadata(): Promise<Metadata> {
  return buildRouteMetadata('/tools');
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
