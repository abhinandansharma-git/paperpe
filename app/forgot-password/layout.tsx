import { buildRouteMetadata } from '@/lib/seo/catalog';

export const metadata = buildRouteMetadata('/forgot-password');

export default function ForgotPasswordLayout({ children }: { children: React.ReactNode }) {
  return children;
}
