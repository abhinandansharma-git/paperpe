const cleanEnv = (v?: string) => (v || '').replace(/[\uFEFF\r\n]/g, '').trim();

function getYouTubeCreds() {
  const clientId = cleanEnv(process.env.YOUTUBE_CLIENT_ID);
  const clientSecret = cleanEnv(process.env.YOUTUBE_CLIENT_SECRET);
  const refreshToken = cleanEnv(process.env.YOUTUBE_REFRESH_TOKEN);
  return { clientId, clientSecret, refreshToken };
}

export function isYouTubeConfigured(): boolean {
  const { clientId, clientSecret, refreshToken } = getYouTubeCreds();
  return Boolean(clientId && clientSecret && refreshToken);
}

async function getAccessToken(): Promise<string> {
  const { clientId, clientSecret, refreshToken } = getYouTubeCreds();
  if (!clientId || !clientSecret || !refreshToken) {
    throw new Error('Missing YOUTUBE_CLIENT_ID / YOUTUBE_CLIENT_SECRET / YOUTUBE_REFRESH_TOKEN env vars');
  }

  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: refreshToken,
      grant_type: 'refresh_token',
    }).toString(),
  });
  const json = await res.json();
  if (!res.ok || !json.access_token) {
    throw new Error(json?.error_description || json?.error || `YouTube OAuth refresh failed (${res.status})`);
  }
  return json.access_token as string;
}

export interface YouTubeUploadResult {
  success: boolean;
  videoId?: string;
  permalink?: string;
  error?: string;
}

const DEFAULT_YT_TAGS = [
  'Nifty Options Trading',
  'Bank Nifty',
  'Intraday Trading India',
  'Option Trading for Beginners',
  'Share Market India',
  'OptionsTradingIndia',
  'Nifty50',
  'StockMarketIndia',
  'TradingPsychology',
  'RiskManagement',
  'PaperPe',
  'Shorts',
];

function buildYouTubeTags(customTags?: string[]): string[] {
  const seen = new Set<string>();
  const merged: string[] = [];
  for (const tag of [...(customTags || []), ...DEFAULT_YT_TAGS]) {
    const cleanTag = tag.replace(/^#/, '').trim();
    if (!cleanTag) continue;
    const key = cleanTag.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    merged.push(cleanTag.slice(0, 40));
    if (merged.length >= 14) break;
  }
  return merged;
}

export async function uploadYouTubeShortFromUrl(opts: {
  videoUrl: string;
  title: string;
  description: string;
  tags?: string[];
}): Promise<YouTubeUploadResult> {
  if (!isYouTubeConfigured()) {
    return {
      success: false,
      error: 'Missing YOUTUBE_CLIENT_ID / YOUTUBE_CLIENT_SECRET / YOUTUBE_REFRESH_TOKEN env vars',
    };
  }

  try {
    const [accessToken, videoRes] = await Promise.all([
      getAccessToken(),
      fetch(opts.videoUrl),
    ]);

    if (!videoRes.ok) {
      throw new Error(`Failed to fetch Reel MP4 for YouTube (${videoRes.status})`);
    }
    const videoBuffer = Buffer.from(await videoRes.arrayBuffer());

    const baseTitle = opts.title.replace(/\s+/g, ' ').trim();
    const shortTitle = /#shorts\b/i.test(baseTitle)
      ? baseTitle.slice(0, 100)
      : `${baseTitle.slice(0, 91).trimEnd()} #Shorts`;

    const cleanDesc = opts.description.trim();
    const ctaSuffix = '\n\nSubscribe for daily 60s Indian market & F&O math breakdowns — PaperPe';
    const withCta = /subscribe/i.test(cleanDesc) ? cleanDesc : `${cleanDesc}${ctaSuffix}`;
    const shortDescription = /#shorts\b/i.test(withCta)
      ? withCta.slice(0, 4950)
      : `${withCta.slice(0, 4900)}\n\n#Nifty50 #OptionsTradingIndia #ShareMarketIndia #Shorts`;

    const metadata = {
      snippet: {
        title: shortTitle,
        description: shortDescription,
        tags: buildYouTubeTags(opts.tags),
        categoryId: '27', // Education
        defaultLanguage: 'en-IN',
        defaultAudioLanguage: 'en-IN',
      },
      status: {
        privacyStatus: 'public',
        selfDeclaredMadeForKids: false,
      },
    };

    const initRes = await fetch(
      'https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json; charset=UTF-8',
          'X-Upload-Content-Length': String(videoBuffer.length),
          'X-Upload-Content-Type': 'video/mp4',
        },
        body: JSON.stringify(metadata),
      }
    );

    if (!initRes.ok) {
      const errBody = await initRes.text().catch(() => '');
      throw new Error(`YouTube upload init failed (${initRes.status}): ${errBody.slice(0, 300)}`);
    }

    const uploadUrl = initRes.headers.get('location');
    if (!uploadUrl) {
      throw new Error('YouTube resumable upload URL missing from response headers');
    }

    const upRes = await fetch(uploadUrl, {
      method: 'PUT',
      headers: {
        'Content-Type': 'video/mp4',
        'Content-Length': String(videoBuffer.length),
      },
      body: videoBuffer,
    });

    const upJson = await upRes.json().catch(() => ({}));
    if (!upRes.ok || !upJson.id) {
      throw new Error(upJson?.error?.message || `YouTube video upload failed (${upRes.status})`);
    }

    return {
      success: true,
      videoId: upJson.id,
      permalink: `https://youtube.com/shorts/${upJson.id}`,
    };
  } catch (err: any) {
    console.error('YouTube Shorts upload failed:', err?.message || err);
    return {
      success: false,
      error: err?.message || 'YouTube Shorts upload failed',
    };
  }
}
