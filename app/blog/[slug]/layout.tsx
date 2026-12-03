import type { Metadata } from 'next';
import { getPostBySlug } from '../posts';
import JsonLd from '@/components/JsonLd';
import { ROOT_DOMAIN } from '@/lib/seo/subdomains';

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const post = getPostBySlug(params.slug);
  if (!post) {
    return {
      title: 'Article Not Found | PaperPe',
      robots: { index: false, follow: false },
    };
  }

  const url = `https://${ROOT_DOMAIN}/blog/${post.slug}`;
  return {
    title: `${post.title} | PaperPe`,
    description: post.excerpt,
    alternates: { canonical: url },
    openGraph: {
      title: post.title,
      description: post.excerpt,
      url,
      siteName: 'PaperPe',
      type: 'article',
      images: [{ url: '/brand/og-card.png', width: 1200, height: 630, alt: post.title }],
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

export default function BlogPostLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { slug: string };
}) {
  const post = getPostBySlug(params.slug);
  const articleSchema = post
    ? {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: post.title,
        description: post.excerpt,
        articleSection: post.category,
        url: `https://${ROOT_DOMAIN}/blog/${post.slug}`,
        image: `https://${ROOT_DOMAIN}/brand/og-card.png`,
        author: { '@type': 'Organization', name: 'PaperPe' },
        publisher: {
          '@type': 'Organization',
          name: 'PaperPe',
          logo: { '@type': 'ImageObject', url: `https://${ROOT_DOMAIN}/brand/og-card.png` },
        },
      }
    : null;

  return (
    <>
      {articleSchema && <JsonLd data={articleSchema} />}
      {children}
    </>
  );
}
