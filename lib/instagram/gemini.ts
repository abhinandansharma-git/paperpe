import fs from 'fs';
import path from 'path';
import satori from 'satori';
import sharp from 'sharp';
import type { IgPostTemplate, IgSlide } from './content';

const GEMINI_API_BASE = 'https://generativelanguage.googleapis.com/v1beta';

interface PosterCacheEntry {
  jpegBuffer: Buffer;
  ts: number;
}

const POSTER_CACHE: Record<string, PosterCacheEntry> = {};
const POSTER_CACHE_TTL_MS = 60 * 60 * 1000;

function getGeminiKey(): string {
  return (process.env.GEMINI_API_KEY || process.env.NANO_BANANA_API_KEY || '').trim();
}

export function isGeminiConfigured(): boolean {
  return Boolean(getGeminiKey());
}

function getVisualStyleDirection(template: IgPostTemplate): string {
  if (template.slug === 'fii-dii-weekly-flow') {
    return [
      'Clean bright editorial white background (#FAFBF8) financial infographic poster.',
      'Centerpiece: dramatic isometric illustration of a glowing river of Rupee notes and gold bars flowing between a red FII outflow pillar and Mumbai BSE Dalal Street building guarded by a stylized bull and bear, flanked by opposing 3D red & emerald flow arrows and crisp multi-bar data visuals.',
      'Bold black condensed magazine headline typography at top, clean structured KPI callout boxes.',
    ].join(' ');
  }
  if (template.slug === 'weekly-top-losers') {
    return [
      'Dramatic moody dark crimson and obsidian editorial financial poster.',
      'Centerpiece: cracked 3D metallic stone & steel stock market towers with downward neon red-orange trend shafts lighting a smoky trading floor.',
      'Bold metallic gold/white dramatic header typography at top, crisp high-contrast comparison cards showing each stock drop.',
    ].join(' ');
  }
  if (template.slug === 'nifty-market-news' || template.slug === 'daily-top-market-movers') {
    return [
      'High-impact dark emerald & obsidian financial newsroom infographic poster.',
      'Centerpiece: dramatic illuminated Mumbai Dalal Street BSE building silhouette behind crisp numbered glass briefing cards and volumetric lime-gold light beams.',
      'Bold editorial display typography at top, ultra-legible numbered news / mover badges.',
    ].join(' ');
  }
  if (template.slug === 'market-historic-data' || template.slug === 'step-up-sip-effect') {
    return [
      'Striking modern fintech editorial infographic on crisp warm off-white or deep navy-slate canvas.',
      'Centerpiece: dramatic ascending 3D golden & emerald financial staircase/trajectory curve rising toward illuminated skyline towers.',
      'Bold display headline typography at top, sharp percentage & rupee milestone badges cleanly arranged.',
    ].join(' ');
  }
  return [
    'Dramatic moody dark obsidian and emerald-gold studio spotlight fintech infographic poster.',
    'Centerpiece: sculpted 3D brushed gold & glowing neon-emerald market bull and soaring glass candlesticks on an illuminated dark trading podium.',
    'Bold metallic/white magazine headline at top, crisp structured stat cards and progress bars.',
  ].join(' ');
}

function buildPosterPrompt(template: IgPostTemplate, slide: IgSlide, isStory: boolean): string {
  const facts: string[] = [
    `Headline: "${slide.headline}"`,
    `Sub-headline: "${slide.body}"`,
  ];

  if (slide.kpis?.length) {
    facts.push(`Key KPIs: ${slide.kpis.map((k) => `${k.label}: ${k.value}`).join(' | ')}`);
  }
  if (slide.bars?.length) {
    facts.push(`Ranking Data: ${slide.bars.map((b) => `${b.label} => ${b.value}`).join(' ; ')}`);
  }
  if (slide.steps?.length) {
    facts.push(`Numbered Points: ${slide.steps.map((s) => `${s.num}. ${s.title}`).join(' ; ')}`);
  }
  if (slide.comparison) {
    facts.push(
      `Left (${slide.comparison.leftTitle}): ${slide.comparison.leftItems.join(', ')} | Right (${slide.comparison.rightTitle}): ${slide.comparison.rightItems.join(', ')}`
    );
  }
  if (slide.statValue) {
    facts.push(`Highlight Stat: ${slide.statLabel || ''} ${slide.statValue}`);
  }

  return [
    `Design a viral ${isStory ? '9:16 vertical Instagram Story (1080x1920)' : '4:5 vertical Instagram feed (1080x1350)'} financial market infographic poster for Indian stock market desk "PaperPe" (paperpe.in).`,
    getVisualStyleDirection(template),
    `Display these EXACT data points with crisp, sharp, 100% legible spelling and ₹ symbols (never invent extra random numbers or gibberish):`,
    facts.join('\n'),
    `Bottom-left small subtle footer: "Educational only • paperpe.in".`,
    `IMPORTANT: Keep a clean white/light square safe zone (approx 160x160px) in the bottom-right corner with no text inside it so the official PaperPe logo badge can be composited cleanly.`,
  ].join('\n\n');
}

export async function compositePaperPeCornerBadge(
  imageBuffer: Buffer,
  width: number,
  height: number,
  bgFill = '#080A08'
): Promise<Buffer> {
  const logoPath = path.join(process.cwd(), 'public', 'brand', 'logo-mark.png');
  const markBuf = await sharp(logoPath).resize(78, 78).png().toBuffer();
  const fontBold = fs.readFileSync(path.join(process.cwd(), 'public', 'fonts', 'Geist-Bold.ttf'));

  const labelSvg = await satori(
    {
      type: 'div',
      props: {
        style: {
          width: '116px',
          height: '116px',
          backgroundColor: '#FFFFFF',
          border: '2px solid #E2E8F0',
          borderRadius: '18px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'flex-end',
          paddingBottom: '8px',
          fontFamily: 'Geist',
        },
        children: {
          type: 'span',
          props: {
            style: { fontSize: '14px', fontWeight: 700, color: '#0D0F0D' },
            children: 'PaperPe',
          },
        },
      },
    } as any,
    {
      width: 116,
      height: 116,
      fonts: [{ name: 'Geist', data: fontBold, weight: 700, style: 'normal' }],
    }
  );

  const badgeBase = await sharp(Buffer.from(labelSvg))
    .composite([{ input: markBuf, left: 19, top: 8 }])
    .png()
    .toBuffer();

  const marginRight = 24;
  const marginBottom = height > 1500 ? 150 : 24;

  return sharp(imageBuffer)
    .resize(width, height, { fit: 'contain', background: bgFill })
    .composite([
      {
        input: badgeBase,
        left: width - 116 - marginRight,
        top: height - 116 - marginBottom,
      },
    ])
    .jpeg({ quality: 92, mozjpeg: true })
    .toBuffer();
}

/**
 * Generates a full illustrated Nano Banana infographic poster with today's live market numbers
 * via Gemini REST API when GEMINI_API_KEY / NANO_BANANA_API_KEY is configured, and composites
 * the crisp PaperPe logo badge in the bottom-right corner.
 */
export async function generateNanoBananaPosterJpeg(opts: {
  template: IgPostTemplate;
  slide: IgSlide;
  slideIndex: number;
  isStory: boolean;
}): Promise<Buffer | null> {
  const apiKey = getGeminiKey();
  if (!apiKey) return null;

  const { template, slide, slideIndex, isStory } = opts;
  const width = 1080;
  const height = isStory ? 1920 : 1350;
  const dateKey = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
  const cacheKey = `${template.slug}:${slideIndex}:${isStory ? 'story' : 'feed'}:${dateKey}`;

  const hit = POSTER_CACHE[cacheKey];
  if (hit && Date.now() - hit.ts < POSTER_CACHE_TTL_MS) {
    return hit.jpegBuffer;
  }

  const modelsToTry = [
    process.env.GEMINI_IMAGE_MODEL?.trim(),
    'gemini-3.1-flash-image-preview',
    'gemini-2.5-flash-image',
  ].filter((m): m is string => Boolean(m));

  const prompt = buildPosterPrompt(template, slide, isStory);

  for (const model of modelsToTry) {
    try {
      const res = await fetch(
        `${GEMINI_API_BASE}/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: AbortSignal.timeout(22000),
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              responseModalities: ['IMAGE'],
              imageConfig: {
                aspectRatio: isStory ? '9:16' : '4:5',
              },
            },
          }),
        }
      );

      if (!res.ok) continue;
      const json = await res.json();
      const parts = json?.candidates?.[0]?.content?.parts || [];
      const imagePart = parts.find((p: any) => p?.inlineData?.data);
      if (!imagePart?.inlineData?.data) continue;

      const rawBuf = Buffer.from(imagePart.inlineData.data, 'base64');
      const bgFill = template.slug === 'fii-dii-weekly-flow' ? '#FAFBF8' : '#080A08';
      const finalJpeg = await compositePaperPeCornerBadge(rawBuf, width, height, bgFill);
      POSTER_CACHE[cacheKey] = { jpegBuffer: finalJpeg, ts: Date.now() };
      return finalJpeg;
    } catch {
      continue;
    }
  }

  return null;
}
