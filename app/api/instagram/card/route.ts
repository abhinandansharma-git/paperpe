import { NextRequest, NextResponse } from 'next/server';
import satori from 'satori';
import fs from 'fs';
import path from 'path';
import sharp from 'sharp';
import { resolvePostTemplateForDate } from '@/lib/instagram/market-topics';
import { getCardPalette, InstagramCardElement } from '@/lib/instagram/card-element';
import { generateNanoBananaPosterJpeg } from '@/lib/instagram/gemini';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

let cachedFonts:
  | Array<{
      name: string;
      data: Buffer;
      weight: 400 | 600 | 700;
      style: 'normal';
    }>
  | null = null;

function getCardFonts() {
  if (cachedFonts) return cachedFonts;
  const fontsDir = path.join(process.cwd(), 'public', 'fonts');
  cachedFonts = [
    {
      name: 'Geist',
      data: fs.readFileSync(path.join(fontsDir, 'Geist-Regular.ttf')),
      weight: 400,
      style: 'normal',
    },
    {
      name: 'Geist',
      data: fs.readFileSync(path.join(fontsDir, 'Geist-SemiBold.ttf')),
      weight: 600,
      style: 'normal',
    },
    {
      name: 'Geist',
      data: fs.readFileSync(path.join(fontsDir, 'Geist-Bold.ttf')),
      weight: 700,
      style: 'normal',
    },
    {
      name: 'GeistMono',
      data: fs.readFileSync(path.join(fontsDir, 'GeistMono-Bold.ttf')),
      weight: 700,
      style: 'normal',
    },
  ];
  return cachedFonts;
}

const STOCK_LOGO_CACHE = new Map<string, string | null>();

function loadStockLogoDataUri(symbol?: string): string | undefined {
  if (!symbol) return undefined;
  const key = symbol.replace(/[^A-Z0-9_-]/gi, '_');
  if (STOCK_LOGO_CACHE.has(key)) {
    return STOCK_LOGO_CACHE.get(key) || undefined;
  }
  const logoFile = path.join(process.cwd(), 'public', 'social', 'logos', `${key}.png`);
  if (!fs.existsSync(logoFile)) {
    STOCK_LOGO_CACHE.set(key, null);
    return undefined;
  }
  const uri = `data:image/png;base64,${fs.readFileSync(logoFile).toString('base64')}`;
  STOCK_LOGO_CACHE.set(key, uri);
  return uri;
}

const KNOWN_LOGO_SYMBOLS = [
  'RELIANCE', 'TCS', 'HDFCBANK', 'ICICIBANK', 'BHARTIARTL', 'INFY', 'SBIN', 'LT',
  'ITC', 'AXISBANK', 'KOTAKBANK', 'HINDUNILVR', 'BAJFINANCE', 'MARUTI', 'SUNPHARMA',
  'TITAN', 'NTPC', 'ULTRACEMCO', 'TATAMOTORS', 'ASIANPAINT', 'HCLTECH', 'WIPRO',
  'TECHM', 'POWERGRID', 'ONGC', 'M&M', 'ADANIPORTS', 'ADANIENT', 'COALINDIA', 'JSWSTEEL',
  'TATASTEEL', 'BAJAJFINSV', 'NESTLEIND', 'GRASIM', 'TRENT', 'BEL', 'BPCL', 'CIPLA',
  'DRREDDY', 'EICHERMOT', 'HINDALCO', 'HEROMOTOCO', 'INDUSINDBK', 'SBILIFE', 'HDFCLIFE',
];

function detectHeadlineSymbol(headline: string): string | undefined {
  const upper = headline.toUpperCase();
  for (const sym of KNOWN_LOGO_SYMBOLS) {
    const escaped = sym.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp(`(^|[^A-Z0-9])${escaped}(?=$|[^A-Z0-9])`);
    if (re.test(upper)) return sym;
  }
  return undefined;
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const slug = searchParams.get('slug') || undefined;
    const slideIndex = Math.max(0, (Number(searchParams.get('slide') || '1') || 1) - 1);
    const format = searchParams.get('format') === 'story' ? 'story' : 'feed';
    const canvasHeight = format === 'story' ? 1920 : 1350;

    const { template } = await resolvePostTemplateForDate(new Date(), slug);
    const resolvedSlideIdx = Math.min(slideIndex, template.slides.length - 1);
    const rawSlide = template.slides[resolvedSlideIdx] || template.slides[0];
    const headlineSymbol =
      rawSlide.headlineSymbol ||
      detectHeadlineSymbol(rawSlide.headline) ||
      rawSlide.kpis?.find((k) => Boolean(k.symbol))?.symbol;
    const slide = {
      ...rawSlide,
      headlineIconDataUri:
        rawSlide.headlineIconDataUri || loadStockLogoDataUri(headlineSymbol),
      kpis: rawSlide.kpis?.map((k) => ({
        ...k,
        iconDataUri: k.iconDataUri || loadStockLogoDataUri(k.symbol),
      })),
      bars: rawSlide.bars?.map((b) => ({
        ...b,
        iconDataUri: b.iconDataUri || loadStockLogoDataUri(b.symbol),
      })),
    };
    const palette = getCardPalette(template.theme);

    const isStory = format === 'story';

    // Try Nano Banana illustrated poster only on Slide 1 so multi-slide Carousels render Slides 2-3 instantly
    const useNanoBanana = searchParams.get('ai') !== '0' && resolvedSlideIdx === 0;
    if (useNanoBanana) {
      const nanoBananaJpeg = await generateNanoBananaPosterJpeg({
        template,
        slide,
        slideIndex: resolvedSlideIdx,
        isStory,
      });
      if (nanoBananaJpeg) {
        return new NextResponse(new Uint8Array(nanoBananaJpeg), {
          status: 200,
          headers: {
            'Content-Type': 'image/jpeg',
            'Cache-Control': 'public, max-age=600',
            'X-Renderer': 'nano-banana',
          },
        });
      }
    }

    const logoPath = path.join(process.cwd(), 'public', 'brand', 'logo-mark.png');
    const logoDataUri = `data:image/png;base64,${fs.readFileSync(logoPath).toString('base64')}`;

    const topicPlateMap: Record<string, string> = {
      'weekly-top-gainers': 'sky-bull.jpg',
      'weekly-top-losers': 'bear-alert.jpg',
      'nifty-market-news': 'chalk-slate.jpg',
      'market-historic-data': 'neon-growth.jpg',
      'daily-top-market-movers': 'color-tiles.jpg',
      'fii-dii-weekly-flow': 'emerald-bull.jpg',
    };
    const themePlateFallback: Record<string, string> = {
      'sky-bull-grid': 'sky-bull.jpg',
      'bear-table-alert': 'bear-alert.jpg',
      'emerald-watchlist': 'emerald-bull.jpg',
      'chalk-slate-cards': 'chalk-slate.jpg',
      'vibrant-color-tiles': 'color-tiles.jpg',
      'neon-growth-coin': 'neon-growth.jpg',
      'stone-rule': 'chalk-slate.jpg',
      'chart-stat': 'neon-growth.jpg',
      'tool-spotlight': 'emerald-bull.jpg',
      'dark-brief': 'bear-alert.jpg',
    };
    const plateFile = themePlateFallback[template.theme] || topicPlateMap[template.slug];
    let backdropDataUri: string | null = null;
    if (plateFile) {
      const platePath = path.join(process.cwd(), 'public', 'social', 'plates', plateFile);
      if (fs.existsSync(platePath)) {
        backdropDataUri = `data:image/jpeg;base64,${fs.readFileSync(platePath).toString('base64')}`;
      }
    }

    const svg = await satori(
      InstagramCardElement({
        template,
        slide,
        slideIndex: resolvedSlideIdx,
        logoDataUri,
        format,
        backdropDataUri,
      }),
      {
        width: 1080,
        height: canvasHeight,
        fonts: getCardFonts(),
      }
    );

    const jpegBuffer = await sharp(Buffer.from(svg))
      .flatten({ background: palette.bg })
      .jpeg({ quality: 92, mozjpeg: true })
      .toBuffer();

    return new NextResponse(new Uint8Array(jpegBuffer), {
      status: 200,
      headers: {
        'Content-Type': 'image/jpeg',
        'Cache-Control': 'public, max-age=600',
      },
    });
  } catch (err: any) {
    console.error('IG card generation error:', err);
    return NextResponse.json({ error: err?.message || 'Failed to render card' }, { status: 500 });
  }
}
