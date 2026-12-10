import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const ENV_PATH = path.resolve('.env.local');
const envRaw = fs.existsSync(ENV_PATH) ? fs.readFileSync(ENV_PATH, 'utf8') : '';

const readEnv = (name) => {
  const m = envRaw.match(new RegExp(`^${name}=(.+)$`, 'm'));
  return m ? m[1].trim().replace(/^["']|["']$/g, '') : '';
};

const clientId = (process.env.YOUTUBE_CLIENT_ID || readEnv('YOUTUBE_CLIENT_ID')).trim();
const clientSecret = (process.env.YOUTUBE_CLIENT_SECRET || readEnv('YOUTUBE_CLIENT_SECRET')).trim();

if (!clientId || !clientSecret) {
  console.error(
    'Add YOUTUBE_CLIENT_ID and YOUTUBE_CLIENT_SECRET to .env.local first, then re-run: node scripts/youtube-oauth.mjs'
  );
  process.exit(1);
}

const PORT = 3456;
const REDIRECT_URI = `http://localhost:${PORT}/callback`;
const AUTH_URL =
  'https://accounts.google.com/o/oauth2/v2/auth?' +
  new URLSearchParams({
    client_id: clientId,
    redirect_uri: REDIRECT_URI,
    response_type: 'code',
    scope: 'https://www.googleapis.com/auth/youtube.upload',
    access_type: 'offline',
    prompt: 'consent',
  }).toString();

console.log('\nOpen this URL in your browser and approve your PaperPe YouTube channel:\n');
console.log(AUTH_URL);
console.log(`\nWaiting on ${REDIRECT_URI} ...\n`);

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://localhost:${PORT}`);
  if (url.pathname !== '/callback') {
    res.writeHead(404);
    res.end('Not found');
    return;
  }

  const code = url.searchParams.get('code');
  const err = url.searchParams.get('error');
  if (err || !code) {
    res.writeHead(400, { 'Content-Type': 'text/plain' });
    res.end(`OAuth failed: ${err || 'Missing code'}`);
    return;
  }

  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: REDIRECT_URI,
      grant_type: 'authorization_code',
    }).toString(),
  });
  const tokenJson = await tokenRes.json();

  if (!tokenRes.ok || !tokenJson.refresh_token) {
    res.writeHead(500, { 'Content-Type': 'text/plain' });
    res.end(`Token exchange failed: ${JSON.stringify(tokenJson)}`);
    console.error('Token exchange failed:', tokenJson);
    server.close();
    process.exit(1);
  }

  let updated = envRaw;
  if (/^YOUTUBE_REFRESH_TOKEN=/m.test(updated)) {
    updated = updated.replace(/^YOUTUBE_REFRESH_TOKEN=.*$/m, `YOUTUBE_REFRESH_TOKEN=${tokenJson.refresh_token}`);
  } else {
    updated = `${updated.trimEnd()}\nYOUTUBE_REFRESH_TOKEN=${tokenJson.refresh_token}\n`;
  }
  fs.writeFileSync(ENV_PATH, updated, 'utf8');

  res.writeHead(200, { 'Content-Type': 'text/html' });
  res.end('<h2>YouTube connected! You can close this tab and return to Antigravity.</h2>');
  console.log('Saved YOUTUBE_REFRESH_TOKEN to .env.local cleanly.');
  server.close();
  process.exit(0);
});

server.listen(PORT);
