import sharp from 'sharp';

const GEMINI_API_BASE = 'https://generativelanguage.googleapis.com/v1beta';

export function isGeminiConfigured(): boolean {
  return Boolean(process.env.GEMINI_API_KEY?.trim());
}

/**
 * Optionally generates a subtle moody abstract trading artwork backdrop via Gemini Imagen/Flash
 * when GEMINI_API_KEY is configured. Always leaves typography & Rupee numbers to Satori so
 * financial text is never mangled by raster AI generation.
 */
export async function generateGeminiBackdropDataUri(
  topic: string,
  isLight: boolean
): Promise<string | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;

  const tonePrompt = isLight
    ? 'minimalist warm off-white editorial paper texture, subtle architectural light rays, faint emerald green abstract geometric market wave, ultra clean luxury fintech aesthetic, no text, no numbers, no letters'
    : 'sleek obsidian dark fintech studio backdrop, subtle lime volt emerald volumetric light beams, faint abstract candlestick depth waves, glassmorphism atmosphere, no text, no numbers, no letters';

  try {
    const res = await fetch(
      `${GEMINI_API_BASE}/models/gemini-2.5-flash-image:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `Create an abstract visual background inspired by "${topic}" in Indian stock markets: ${tonePrompt}.`,
                },
              ],
            },
          ],
          generationConfig: {
            responseModalities: ['IMAGE'],
          },
        }),
      }
    );

    if (!res.ok) return null;
    const json = await res.json();
    const parts = json?.candidates?.[0]?.content?.parts || [];
    const imagePart = parts.find((p: any) => p?.inlineData?.data);
    if (!imagePart?.inlineData?.data) return null;

    const rawBuf = Buffer.from(imagePart.inlineData.data, 'base64');
    // Soften and tint backdrop so foreground infographic cards remain crisp and legible
    const processed = await sharp(rawBuf)
      .resize(1080, 1350, { fit: 'cover' })
      .blur(6)
      .modulate({ brightness: isLight ? 1.12 : 0.38, saturation: 0.75 })
      .png()
      .toBuffer();

    return `data:image/png;base64,${processed.toString('base64')}`;
  } catch {
    return null;
  }
}

export async function generateGeminiInfographicIdea(topic: string): Promise<{
  headline: string;
  body: string;
  caption: string;
} | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;

  try {
    const res = await fetch(
      `${GEMINI_API_BASE}/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `You write sharp Indian F&O / MCX / equity educational infographics for PaperPe (paperpe.in). Topic: "${topic}". Return strict JSON with keys headline (<=55 chars), body (<=150 chars), caption (<=450 chars ending with 3 relevant hashtags).`,
                },
              ],
            },
          ],
          generationConfig: { responseMimeType: 'application/json' },
        }),
      }
    );

    if (!res.ok) return null;
    const json = await res.json();
    const rawText = json?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) return null;
    const parsed = JSON.parse(rawText);
    if (parsed?.headline && parsed?.body && parsed?.caption) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}
