import { buildRouteMetadata } from '@/lib/seo/catalog';

export const metadata = buildRouteMetadata('/reset-password');

export default function ResetPasswordLayout({ children }: { children: React.ReactNode }) {
  return children;
}
