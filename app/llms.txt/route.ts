import { buildReference } from '@/lib/seo/reference';

export function GET() {
  return buildReference(false);
}
