import type { Metadata } from 'next';
import { GeistSans } from 'geist/font/sans';
import { GeistMono } from 'geist/font/mono';
import SiteNav from '@/components/SiteNav';
import SiteFooter from '@/components/SiteFooter';
import { ThemeProvider } from '@/components/ThemeProvider';
import JsonLd from '@/components/JsonLd';
import OrganicTracker from '@/components/OrganicTracker';
import { PAPERPE_ORGANIZATION_SCHEMA } from '@/lib/seo/schemas';
import { buildRouteMetadata, canonicalUrlFor } from '@/lib/seo/catalog';

import './globals.css';

const appUrl = new URL(canonicalUrlFor('/'));

export const metadata: Metadata = {
  ...buildRouteMetadata('/'),
  metadataBase: appUrl,
  manifest: '/manifest.json',
  icons: {
    icon: [
      { url: '/favicon.ico?v=paperpe-gold', sizes: 'any' },
      { url: '/favicon-16x16.png?v=paperpe-gold', sizes: '16x16', type: 'image/png' },
      { url: '/favicon-32x32.png?v=paperpe-gold', sizes: '32x32', type: 'image/png' },
    ],
    apple: [{ url: '/apple-touch-icon.png?v=paperpe-gold', sizes: '180x180', type: 'image/png' }],
  },
  verification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION }
    : undefined,
};

const websiteSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'PaperPe',
  url: appUrl.href,
  inLanguage: 'en-IN',
  publisher: { '@id': canonicalUrlFor('/#organization') },
  '@id': canonicalUrlFor('/#website'),
};

const themeInitScript = `
(function() {
  try {
    var saved = localStorage.getItem('paperpe-theme');
    var theme = (saved === 'light' || saved === 'dark') ? saved : 'dark';
    if (theme === 'dark') document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  } catch (e) {
    document.documentElement.classList.add('dark');
  }
})();
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en-IN"
      suppressHydrationWarning
      className={`${GeistSans.className} ${GeistMono.variable} dark`}
    >
      <head>
        <link rel="alternate" type="application/rss+xml" title="PaperPe trading guides" href={canonicalUrlFor('/feed.xml')} />
        <link rel="alternate" type="application/rss+xml" title="PaperPe social posts" href={canonicalUrlFor('/api/social/rss')} />
        <link rel="alternate" type="text/plain" title="PaperPe LLM Context" href={canonicalUrlFor('/llms.txt')} />
        <link rel="alternate" type="text/plain" title="PaperPe Extended LLM Reference" href={canonicalUrlFor('/llms-full.txt')} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Newsreader:ital,wght@0,400;0,500;0,600;1,400;1,500;1,600&display=swap"
        />
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="flex min-h-screen flex-col bg-theme-bg text-theme-ink antialiased">
        <JsonLd data={PAPERPE_ORGANIZATION_SCHEMA} />
        <JsonLd data={websiteSchema} />
        <ThemeProvider>
          <OrganicTracker />
          <SiteNav />
          <div className="flex-1">{children}</div>
          <SiteFooter />
        </ThemeProvider>
      </body>
    </html>
  );
}
