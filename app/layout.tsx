import type { Metadata } from 'next';
import { GeistSans } from 'geist/font/sans';
import { GeistMono } from 'geist/font/mono';
import SiteNav from '@/components/SiteNav';
import SiteFooter from '@/components/SiteFooter';
import { ThemeProvider } from '@/components/ThemeProvider';
import JsonLd from '@/components/JsonLd';
import OrganicTracker from '@/components/OrganicTracker';
import { PAPERPE_ORGANIZATION_SCHEMA } from '@/lib/seo/schemas';
import './globals.css';

const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://paperpe.in';

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: 'PaperPe — Master Indian markets with virtual capital',
  description:
    'Paper-trade NSE F&O and MCX commodities with ₹10 lakh virtual capital. Professional TradingView indicators, option chain tools, and free calculators.',
  keywords: 'paper trading, virtual trading, stock market simulator, NSE, MCX, F&O, options trading, India',
  alternates: { canonical: appUrl },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
    other: [{ rel: 'mask-icon', url: '/favicon.ico' }],
  },
  openGraph: {
    title: 'PaperPe — Practice Indian markets risk-free',
    description: 'Practice NSE F&O and MCX commodities with ₹10 lakh virtual capital.',
    url: appUrl,
    siteName: 'PaperPe',
    images: [{ url: '/brand/og-card.png', width: 1200, height: 630, alt: 'PaperPe Logo' }],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    site: '@paperpe_in',
    images: ['/brand/og-card.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION }
    : undefined,
};

const websiteSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'PaperPe',
  url: appUrl,
  inLanguage: 'en-IN',
  publisher: { '@id': `${appUrl}/#organization` },
  potentialAction: {
    '@type': 'SearchAction',
    target: `${appUrl}/tools?q={search_term_string}`,
    'query-input': 'required name=search_term_string',
  },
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
      lang="en"
      suppressHydrationWarning
      className={`${GeistSans.className} ${GeistMono.variable} dark`}
    >
      <head>
        <link rel="alternate" type="text/plain" title="PaperPe LLM Context" href={`${appUrl}/llms.txt`} />
        <link rel="alternate" type="text/plain" title="PaperPe Extended LLM Reference" href={`${appUrl}/llms-full.txt`} />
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
