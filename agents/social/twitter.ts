import { TwitterApi } from 'twitter-api-v2';

function getTwitterCreds() {
  const appKey = (
    process.env.TWITTER_CONSUMER_KEY ||
    process.env.TWITTER_API_KEY ||
    process.env.X_API_KEY ||
    ''
  ).trim();
  const appSecret = (
    process.env.TWITTER_CONSUMER_SECRET ||
    process.env.TWITTER_API_SECRET ||
    process.env.X_API_SECRET ||
    ''
  ).trim();
  const accessToken = (
    process.env.TWITTER_ACCESS_TOKEN ||
    process.env.X_ACCESS_TOKEN ||
    ''
  ).trim();
  const accessSecret = (
    process.env.TWITTER_ACCESS_TOKEN_SECRET ||
    process.env.TWITTER_ACCESS_SECRET ||
    process.env.X_ACCESS_TOKEN_SECRET ||
    ''
  ).trim();
  return { appKey, appSecret, accessToken, accessSecret };
}

export function isTwitterConfigured(): boolean {
  const c = getTwitterCreds();
  return Boolean(c.appKey && c.appSecret && c.accessToken && c.accessSecret);
}

function getClient() {
  const { appKey, appSecret, accessToken, accessSecret } = getTwitterCreds();
  if (!appKey || !appSecret || !accessToken || !accessSecret) {
    throw new Error('Missing X / Twitter OAuth 1.0a credentials in environment variables.');
  }
  return new TwitterApi({
    appKey,
    appSecret,
    accessToken,
    accessSecret,
  }).readWrite;
}

export async function postTweetWithImages(text: string, imageUrls: string[]) {
  try {
    const client = getClient();
    const mediaIds: string[] = [];

    for (const url of imageUrls.slice(0, 4)) {
      const imgRes = await fetch(url);
      if (!imgRes.ok) {
        throw new Error(`Failed to fetch card image for X (${imgRes.status})`);
      }
      const buffer = Buffer.from(await imgRes.arrayBuffer());
      const mediaId = await client.v1.uploadMedia(buffer, { mimeType: 'image/jpeg' });
      mediaIds.push(mediaId);
    }

    const mediaTuple = mediaIds.slice(0, 4) as
      | [string]
      | [string, string]
      | [string, string, string]
      | [string, string, string, string];

    const result =
      mediaIds.length > 0
        ? await client.v2.tweet(text, { media: { media_ids: mediaTuple } })
        : await client.v2.tweet(text);
    return {
      success: true as const,
      id: result.data.id,
      permalink: `https://x.com/i/web/status/${result.data.id}`,
    };
  } catch (error: any) {
    console.error('X post with media failed:', error?.message || error);
    return {
      success: false as const,
      error: error?.data?.detail || error?.message || 'X publish failed',
    };
  }
}

export async function postTweet(text: string) {
  try {
    const client = getClient();
    const result = await client.v2.tweet(text);
    console.log('Tweet posted:', result.data.id);
    return { success: true, id: result.data.id };
  } catch (error: any) {
    console.error('Tweet failed:', error.message);
    return { success: false, error: error.message };
  }
}

export async function postThread(tweets: string[]) {
  try {
    const client = getClient();
    let lastTweetId: string | undefined;
    const results = [];
    for (const text of tweets) {
      const result = await client.v2.tweet(text, {
        reply: lastTweetId ? { in_reply_to_tweet_id: lastTweetId } : undefined,
      });
      lastTweetId = result.data.id;
      results.push(result.data.id);
    }
    return { success: true, ids: results };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
