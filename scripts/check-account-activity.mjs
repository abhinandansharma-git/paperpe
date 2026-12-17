// Run with Node 22 from any directory. No account creation, emails or database writes.
import { fileURLToPath } from 'node:url';
import { importPKCS8, SignJWT } from 'jose';

process.loadEnvFile(fileURLToPath(new URL('../.env.local', import.meta.url)));
const env = process.env;
const day = 86400000, now = Date.now(), offset = 19800000;
const start = Math.floor((now + offset) / day) * day - offset;
const windows = [
  ['Today', start, now],
  ['Yesterday by now', start-day, now-day],
  ['Yesterday full', start-day, start],
];
const ist = ms => new Date(ms).toLocaleString('en-IN',{timeZone:'Asia/Kolkata',hour12:false});
console.log('Account check through ' + ist(now) + ' IST. Counts only.');
const results = {};
const request = async (url, options = {}) => {
  const response = await fetch(url, { ...options, redirect: 'error', signal: AbortSignal.timeout(12000) });
  if (!response.ok) throw Object.assign(new Error(), { status: response.status });
  return response;
};
async function check(label, fn) {
  try { await fn(); }
  catch (err) {
    console.log(label, 'UNAVAILABLE', err.status ? 'HTTP ' + err.status : err.cause?.code || err.name);
    process.exitCode = 1;
  }
}

async function countRows(table, label, path) {
  const db = new URL(env.NEXT_PUBLIC_SUPABASE_URL);
  const key = env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key || db.protocol !== 'https:' || !db.hostname.endsWith('.supabase.co')) throw Error();
  const counts = {};
  for (const [period, from, to] of windows) {
    const url = new URL('/rest/v1/' + table, db);
    url.searchParams.set('select','created_at');
    if (path) url.searchParams.set('path','eq.'+path);
    else if (table === 'organic_visits') url.searchParams.set('path','not.like./api/*');
    url.searchParams.append('created_at','gte.' + new Date(from).toISOString());
    url.searchParams.append('created_at','lt.' + new Date(to).toISOString());
    url.searchParams.set('limit','1');
    const r = await request(url,{method:'HEAD', headers:{
      apikey:key, Authorization:'Bearer '+key, Prefer:'count=exact',
    }});
    const n = r.headers.get('content-range')?.match(/\/(\d+)$/);
    if (!n) throw Error();
    counts[period] = Number(n[1]);
  }
  results[label] = counts;
}

async function firebaseCounts() {
  const raw = env.FIREBASE_SERVICE_ACCOUNT_KEY.trim();
  const creds = JSON.parse(raw.startsWith('{') ? raw : Buffer.from(raw,'base64').toString());
  if (creds.project_id !== 'paperpe-in' || creds.project_id !== env.NEXT_PUBLIC_FIREBASE_PROJECT_ID) throw Error();
  const endpoint = 'https://oauth2.googleapis.com/token';
  const assertion = await new SignJWT({scope:'https://www.googleapis.com/auth/identitytoolkit'})
    .setProtectedHeader({alg:'RS256'}).setIssuer(creds.client_email).setAudience(endpoint)
    .setIssuedAt().setExpirationTime('5m').sign(await importPKCS8(creds.private_key.replace(/\\n/g,'\n'),'RS256'));
  const auth = await request(endpoint,{method:'POST',body:new URLSearchParams({
    grant_type:'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion,
  })});
  const token = (await auth.json()).access_token;
  if (!token) throw Error();
  const url = new URL('https://identitytoolkit.googleapis.com/v1/projects/paperpe-in/accounts:batchGet');
  url.searchParams.set('maxResults','1000');
  url.searchParams.set('fields','users(createdAt,lastLoginAt),nextPageToken');
  const counts = Object.fromEntries(windows.map(([name])=>[name,0]));
  let loggedIn = 0;
  for (;;) {
    const page = await (await request(url,{headers:{Authorization:'Bearer '+token}})).json();
    for (const row of page.users || []) {
      const when = Number(row.createdAt);
      if (!Number.isFinite(when)) throw Error();
      for (const [period, from, to] of windows) if (when >= from && when < to) counts[period]++;
      if (Number(row.lastLoginAt) >= start && Number(row.lastLoginAt) < now) loggedIn++;
    }
    if (!page.nextPageToken) break;
    if (page.nextPageToken === url.searchParams.get('nextPageToken')) throw Error();
    url.searchParams.set('nextPageToken',page.nextPageToken);
  }
  results['Firebase new accounts'] = counts;
  console.log('Accounts with a Firebase sign-in today',loggedIn);
}
async function checkAuthDomain() {
  // Same read-only project configuration lookup used by Firebase popup sign-in.
  const url = new URL('https://identitytoolkit.googleapis.com/v1/projects');
  url.searchParams.set('key',env.NEXT_PUBLIC_FIREBASE_API_KEY);
  const response = await request(url,{headers:{Referer:'https://paperpe.in/'}});
  const config = await response.json();
  if (!Array.isArray(config.authorizedDomains)) throw Error();
  const allowed = config.authorizedDomains.includes('paperpe.in');
  console.log('Firebase authorizes paperpe.in for sign-in', allowed ? 'YES' : 'NO');
  if (!allowed) process.exitCode = 1;
}

async function probe(path) {
  const r = await request('https://paperpe.in'+path);
  if (path === '/__/firebase/init.json') {
    const config = await r.json();
    if (config.projectId !== 'paperpe-in' || config.authDomain !== 'paperpe.in' || !config.apiKey || !config.appId) throw Error();
  } else {
    const body = await r.text();
    if (!body || /Application error:|Internal Server Error/i.test(body)) throw Error();
    if (['/login','/signup'].includes(path) && !body.includes('Continue with Google')) throw Error();
    if (path.startsWith('/__/auth/') && (r.headers.get('x-frame-options') === 'DENY' || body.includes('/_next/static/'))) throw Error();
  }
  console.log(path, r.status);
}

await Promise.all([
  check('Firebase authorized domains', checkAuthDomain),
  check('Firebase accounts', firebaseCounts),
  ...[
    ['profiles','Supabase new profiles'],
    ['organic_visits','Page views'],
    ['organic_visits','Signup page views','/signup'],
    ['organic_visits','Login page views','/login'],
    ['paper_trades','Paper trades'],
  ].map(([table,label,path])=>check(label,()=>countRows(table,label,path))),
  ...['/','/login','/signup','/__/auth/iframe','/__/auth/handler','/__/firebase/init.json']
    .map(path=>check(path,()=>probe(path))),
]);
if (Object.keys(results).length) console.table(results);
if (process.exitCode) console.log('Unavailable checks are unknown, not zero.');
