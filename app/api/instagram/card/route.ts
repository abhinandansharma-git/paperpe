import { NextRequest, NextResponse } from 'next/server';
import path from 'path';
import sharp from 'sharp';
import { selectTemplateForDate } from '@/lib/instagram/content';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function wrapLines(text: string, maxChars: number): string[] {
  const paragraphs = text.split('\n');
  const out: string[] = [];
  for (const para of paragraphs) {
    const words = para.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) continue;
    let current = '';
    for (const word of words) {
      if ((current + ' ' + word).trim().length <= maxChars) {
        current = (current + ' ' + word).trim();
      } else {
        if (current) out.push(current);
        current = word;
      }
    }
    if (current) out.push(current);
  }
  return out;
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const slug = searchParams.get('slug') || undefined;
    const slideIndex = Math.max(0, (Number(searchParams.get('slide') || '1') || 1) - 1);

    const template = selectTemplateForDate(new Date(), slug);
    const slide =
      template.slides[Math.min(slideIndex, template.slides.length - 1)] || template.slides[0];
    const isLight = template.theme === 'stone-rule';

    const bg = isLight ? '#F4F6F1' : template.theme === 'chart-stat' ? '#0D1117' : '#0A0C0A';
    const cardBg = isLight ? '#FFFFFF' : '#141714';
    const borderCol = isLight ? '#DDE1D7' : '#262B25';
    const ink = isLight ? '#0D0F0D' : '#F7F8F5';
    const muted = isLight ? '#464C44' : '#B5BBB3';
    const accent = isLight ? '#008F04' : '#CCFF00';

    const headlineLines = wrapLines(slide.headline, 24);
    const bodyLines = wrapLines(slide.body, 42);

    let y = 260;
    const kickerSvg = `<text x="80" y="${y}" fill="${accent}" font-family="Segoe UI, Arial, sans-serif" font-size="18" font-weight="700" letter-spacing="3">${escapeXml(slide.kicker)}</text>`;
    y += 66;

    const headlineSvg = headlineLines
      .map((line, i) => {
        const lineY = y + i * 68;
        return `<text x="80" y="${lineY}" fill="${ink}" font-family="Georgia, Times New Roman, serif" font-size="56" font-weight="700">${escapeXml(line)}</text>`;
      })
      .join('');
    y += headlineLines.length * 68 + 24;

    const bodySvg = bodyLines
      .map((line, i) => {
        const lineY = y + i * 44;
        return `<text x="80" y="${lineY}" fill="${muted}" font-family="Segoe UI, Arial, sans-serif" font-size="29">${escapeXml(line)}</text>`;
      })
      .join('');
    y += bodyLines.length * 44 + 48;

    let widgetSvg = '';
    if (slide.bars && slide.bars.length > 0) {
      const boxH = slide.bars.length * 88 + 48;
      const boxY = Math.min(y, 1180 - boxH);
      const barsContent = slide.bars
        .map((b, idx) => {
          const rowY = boxY + 52 + idx * 88;
          const barCol = b.tone === 'green' ? '#00C805' : b.tone === 'red' ? '#FF5000' : '#CCFF00';
          const fillW = Math.max(40, Math.round((852 * b.pct) / 100));
          return `
            <text x="114" y="${rowY}" fill="${muted}" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="600">${escapeXml(b.label)}</text>
            <text x="966" y="${rowY}" text-anchor="end" fill="${barCol}" font-family="Consolas, monospace" font-size="24" font-weight="700">${escapeXml(b.value)}</text>
            <rect x="114" y="${rowY + 18}" width="852" height="14" rx="7" fill="${bg}"/>
            <rect x="114" y="${rowY + 18}" width="${fillW}" height="14" rx="7" fill="${barCol}"/>
          `;
        })
        .join('');
      widgetSvg = `
        <rect x="80" y="${boxY}" width="920" height="${boxH}" rx="28" fill="${cardBg}" stroke="${borderCol}" stroke-width="2"/>
        ${barsContent}
      `;
    } else if (slide.statValue) {
      const boxY = Math.min(y, 960);
      widgetSvg = `
        <rect x="80" y="${boxY}" width="920" height="214" rx="28" fill="${cardBg}" stroke="${borderCol}" stroke-width="2"/>
        <text x="120" y="${boxY + 52}" fill="${muted}" font-family="Segoe UI, Arial, sans-serif" font-size="16" font-weight="700" letter-spacing="2.5">${escapeXml(slide.statLabel || '')}</text>
        <text x="120" y="${boxY + 124}" fill="${accent}" font-family="Consolas, monospace" font-size="54" font-weight="700">${escapeXml(slide.statValue)}</text>
        <text x="120" y="${boxY + 174}" fill="${muted}" font-family="Segoe UI, Arial, sans-serif" font-size="22">${escapeXml(slide.statSub || '')}</text>
      `;
    }

    const slidePill =
      template.slides.length > 1
        ? `<rect x="908" y="74" width="92" height="44" rx="22" fill="${cardBg}" stroke="${borderCol}" stroke-width="2"/>
           <text x="954" y="103" text-anchor="middle" fill="${muted}" font-family="Segoe UI, Arial, sans-serif" font-size="18" font-weight="600">${slideIndex + 1} / ${template.slides.length}</text>`
        : '';

    const rightFooter = template.slides.length > 1 && slideIndex === 0 ? 'Swipe →' : 'Save &amp; Share';

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350">
      <rect width="1080" height="1350" fill="${bg}"/>
      <circle cx="960" cy="140" r="240" fill="${accent}" opacity="0.06"/>

      <!-- Brand Bar -->
      <text x="150" y="96" fill="${ink}" font-family="Segoe UI, Arial, sans-serif" font-size="28" font-weight="700">PaperPe</text>
      <text x="150" y="122" fill="${muted}" font-family="Segoe UI, Arial, sans-serif" font-size="16">@paperpe_in · India F&amp;O &amp; MCX</text>
      ${slidePill}

      <!-- Content -->
      ${kickerSvg}
      ${headlineSvg}
      ${bodySvg}
      ${widgetSvg}

      <!-- Footer -->
      <line x1="80" y1="1234" x2="1000" y2="1234" stroke="${borderCol}" stroke-width="2"/>
      <text x="80" y="1282" fill="${muted}" font-family="Segoe UI, Arial, sans-serif" font-size="22">${escapeXml(slide.footerNote || 'paperpe.in · Free trading tools')}</text>
      <text x="1000" y="1282" text-anchor="end" fill="${accent}" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="700">${rightFooter}</text>
    </svg>`;

    const logoFile = isLight ? 'logo-mark.png' : 'logo-mark-dark.png';
    const logoPath = path.join(process.cwd(), 'public', 'brand', logoFile);
    const logoOverlay = await sharp(logoPath).resize(56, 56).toBuffer();

    const jpegBuffer = await sharp(Buffer.from(svg))
      .composite([{ input: logoOverlay, left: 80, top: 68 }])
      .flatten({ background: bg })
      .jpeg({ quality: 92, mozjpeg: true })
      .toBuffer();

    return new NextResponse(new Uint8Array(jpegBuffer), {
      status: 200,
      headers: {
        'Content-Type': 'image/jpeg',
        'Cache-Control': 'public, max-age=3600',
      },
    });
  } catch (err: any) {
    console.error('IG card generation error:', err);
    return NextResponse.json({ error: err?.message || 'Failed to render card' }, { status: 500 });
  }
}
