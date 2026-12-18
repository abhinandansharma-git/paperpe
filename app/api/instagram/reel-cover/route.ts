import { NextRequest, NextResponse } from 'next/server';
import satori from 'satori';
import fs from 'fs';
import path from 'path';
import sharp from 'sharp';
import { SCHEDULED_REELS, resolveReelForDate } from '@/lib/instagram/reels';
import { ReelCoverElement } from '@/lib/instagram/reel-cover-element';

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

function getCoverFonts() {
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

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const dayOrSlug = searchParams.get('slug') || searchParams.get('day');
    const resolved = dayOrSlug
      ? SCHEDULED_REELS.find(
          (r) =>
            r.slug === dayOrSlug.trim().toLowerCase() ||
            String(r.day) === dayOrSlug.trim().replace(/^day-/i, '')
        )
      : resolveReelForDate(new Date()).reel;

    const reel = resolved || SCHEDULED_REELS[0];
    const logoPath = path.join(process.cwd(), 'public', 'brand', 'paperpe.png');
    const logoDataUri = `data:image/png;base64,${fs.readFileSync(logoPath).toString('base64')}`;

    const svg = await satori(ReelCoverElement({ reel, logoDataUri }), {
      width: 1080,
      height: 1920,
      fonts: getCoverFonts(),
    });

    const jpegBuffer = await sharp(Buffer.from(svg))
      .flatten({ background: '#060B09' })
      .jpeg({ quality: 90, mozjpeg: true })
      .toBuffer();

    return new NextResponse(new Uint8Array(jpegBuffer), {
      status: 200,
      headers: {
        'Content-Type': 'image/jpeg',
        'Cache-Control': 'public, max-age=3600',
      },
    });
  } catch (err: any) {
    console.error('Reel cover generation error:', err);
    return NextResponse.json({ error: err?.message || 'Failed to render cover' }, { status: 500 });
  }
}
