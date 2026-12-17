import { buildRouteMetadata } from '@/lib/seo/catalog';
import ContactDesk from '@/components/ContactDesk';

export const metadata = buildRouteMetadata('/contact');

export default function ContactPage() {
  return <ContactDesk />;
}
