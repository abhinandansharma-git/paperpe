import JsonLd from '@/components/JsonLd';
import { canonicalUrlFor } from '@/lib/seo/catalog';
import { buildBreadcrumbSchema } from '@/lib/seo/schemas';
import BlogDirectory from './BlogDirectory';
import { allPosts } from './posts';

export default function BlogPage() {
  const posts = allPosts
    .map(({ content, ...summary }) => summary)
    .sort((a, b) => Date.parse(b.date) - Date.parse(a.date));

  return (
    <>
      <JsonLd data={buildBreadcrumbSchema([
        { name: 'Home', url: canonicalUrlFor('/') },
        { name: 'Blog', url: canonicalUrlFor('/blog') },
      ])} />
      <BlogDirectory posts={posts} />
    </>
  );
}
