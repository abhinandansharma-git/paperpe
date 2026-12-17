import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { allPosts, getPostBySlug } from '../posts';
import JsonLd from '@/components/JsonLd';
import { canonicalUrlFor } from '@/lib/seo/catalog';
import { PAPERPE_FOUNDER, buildBreadcrumbSchema } from '@/lib/seo/schemas';

type Params = { slug: string };

export function generateStaticParams() {
  return allPosts.map(({ slug }) => ({ slug }));
}

export const dynamicParams = false;

function articleFor(slug: string) {
  const post = getPostBySlug(slug);
  if (!post) notFound();
  return {
    post,
    url: canonicalUrlFor(`/blog/${slug}`),
    language: post.category === 'Hindi' ? 'hi-IN' : 'en-IN',
    published: new Date(post.date + ' UTC').toISOString().slice(0, 10),
  };
}

export function generateMetadata({ params }: { params: Params }): Metadata {
  const { post, url, language, published } = articleFor(params.slug);
  return {
    title: `${post.title} | PaperPe`,
    description: post.excerpt,
    authors: [{ name: PAPERPE_FOUNDER.name, url: PAPERPE_FOUNDER.url }],
    alternates: { canonical: url },
    openGraph: {
      title: post.title,
      description: post.excerpt,
      url,
      siteName: 'PaperPe',
      type: 'article',
      locale: language.replace('-', '_'),
      publishedTime: published,
      section: post.category,
      authors: [PAPERPE_FOUNDER.url],
      images: [{ url: '/brand/og-card.png', width: 1200, height: 630, alt: 'PaperPe' }],
    },
    twitter: {
      card: 'summary_large_image',
      site: '@paperpe_in',
      title: post.title,
      description: post.excerpt,
      images: ['/brand/og-card.png'],
    },
  };
}

export default function BlogPostLayout({ children, params }: { children: React.ReactNode; params: Params }) {
  const { post, url, language, published } = articleFor(params.slug);
  return (
    <>
      <JsonLd data={{
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        '@id': `${url}#article`,
        headline: post.title,
        description: post.excerpt,
        articleSection: post.category,
        inLanguage: language,
        url,
        mainEntityOfPage: url,
        image: canonicalUrlFor('/brand/og-card.png'),
        datePublished: published,
        author: PAPERPE_FOUNDER,
        publisher: { '@id': canonicalUrlFor('/#organization') },
        isPartOf: { '@id': canonicalUrlFor('/#website') },
      }} />
      <JsonLd data={buildBreadcrumbSchema([
        { name: 'Home', url: canonicalUrlFor('/') },
        { name: 'Blog', url: canonicalUrlFor('/blog') },
        { name: post.title, url },
      ])} />
      {children}
    </>
  );
}
