import { NextRequest, NextResponse } from 'next/server';
import { postTweet } from '../../../../agents/social/twitter';
import { generateTweet } from '../../../../agents/social/content';

function isAuthorized(request: NextRequest): boolean {
  const authHeader = (request.headers.get('authorization') || '').trim();
  const secrets = [process.env.AGENT_SECRET, process.env.CRON_SECRET]
    .map((s) => (s || '').trim())
    .filter(Boolean);
  return secrets.some((secret) => authHeader === `Bearer ${secret}`);
}

export async function POST(request: NextRequest) {
  try {
    if (!isAuthorized(request)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const body = await request.json().catch(() => ({}));
    const tweetType = body.type || 'marketTip';
    
    const tweet = generateTweet(tweetType);
    console.log(`[Social Agent] Generated ${tweetType}:`, tweet);
    
    const result = await postTweet(tweet);
    
    return NextResponse.json({
      success: result.success,
      type: tweetType,
      tweet,
      tweetId: result.success ? result.id : null,
      error: result.success ? null : result.error,
    });
  } catch (error: any) {
    console.error('Social agent error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  
  return NextResponse.json({ 
    status: 'Social Agent Active',
    endpoints: {
      POST: 'Trigger tweet (body: { type: marketTip|lesson|motivation|engagement })'
    }
  });
}
