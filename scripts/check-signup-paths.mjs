// Read-only comparison of the two IST days through the same time of day.
// Visitor IDs stay in memory. Only aggregate results are printed.
import { fileURLToPath } from 'node:url';

const day = 86_400_000;
const offset = 19_800_000;
const now = Date.now();
const start = Math.floor((now + offset) / day) * day - offset;
const periods = [['Today', start, now], ['Yesterday by now', start - day, now - day]];

async function firebaseConfig(path) {
  const r = await fetch('https://paperpe.in' + path, {redirect:'error', signal:AbortSignal.timeout(12000)});
  if (!r.ok) return 'HTTP ' + r.status;
  const config = await r.json();
  return config.projectId === 'paperpe-in' && config.authDomain === 'paperpe.in' && config.apiKey && config.appId
    ? 'OK' : 'Unexpected settings';
}

async function browserCounts(from, to) {
  const db = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key || db.protocol !== 'https:' || !db.hostname.endsWith('.supabase.co')) throw Error();
  const url = new URL('/rest/v1/organic_visits', db);
  url.searchParams.set('select','visitor_id,path,created_at');
  url.searchParams.set('host','eq.paperpe.in');
  url.searchParams.set('path','not.like./api/*');
  url.searchParams.append('created_at','gte.' + new Date(from).toISOString());
  url.searchParams.append('created_at','lt.' + new Date(to).toISOString());
  url.searchParams.set('order','created_at.asc,id.asc');
  url.searchParams.set('limit','1000');
  const states = new Map();
  let views = 0, missing = 0, logins = 0, signups = 0;
  for (;;) {
    url.searchParams.set('offset', String(views));
    const r = await fetch(url, {
      redirect:'error', signal:AbortSignal.timeout(12000),
      headers:{ apikey:key, Authorization:'Bearer ' + key, Prefer:'count=exact' },
    });
    if (!r.ok) throw Object.assign(new Error(), {status:r.status});
    const total = r.headers.get('content-range')?.match(/\/(\d+)$/);
    const rows = await r.json();
    if (!total || !Array.isArray(rows)) throw Error();
    for (const {visitor_id: id, path, created_at: time} of rows) {
      views++;
      if (path === '/login') logins++;
      if (path === '/signup') signups++;
      if (!id) { missing++; continue; }
      const ms = Date.parse(time);
      const s = states.get(id) || {};
      // Consecutive page views within 30 minutes only suggest a route, not a specific click.
      const nearby = ms >= s.time && ms - s.time <= 30 * 60_000;
      const fromArticle = nearby && s.path?.startsWith('/blog/');
      const fromTrade = nearby && s.path === '/trade';
      if (path?.startsWith('/blog/')) s.article = true;
      if (path === '/login') {
        s.login = true;
        if (fromTrade) s.tradeLogin = true;
        if (fromTrade && s.articleToTrade) s.articleTradeLogin = true;
      }
      if (path === '/signup') {
        s.signup = true;
        if (fromArticle) s.articleSignup = true;
        if (nearby && s.path === '/login') s.loginSignup = true;
      }
      s.articleToTrade = Boolean(fromArticle && path === '/trade');
      if (s.articleToTrade) s.articleTrade = true;
      s.time = ms;
      s.path = path;
      states.set(id,s);
    }
    if (views >= Number(total[1])) break;
    if (!rows.length) throw Error();
  }
  const count = flag => [...states.values()].filter(s => s[flag]).length;
  return {
    'Main site page views': views, 'Views without ID':missing,
    'Login views':logins, 'Signup views':signups,
    'Distinct browser IDs':states.size, 'Browsers on login':count('login'),
    'Browsers on signup':count('signup'), 'Browsers on articles':count('article'),
    'Article -> signup':count('articleSignup'), 'Article -> trade':count('articleTrade'),
    'Trade -> login':count('tradeLogin'), 'Article -> trade -> login':count('articleTradeLogin'),
    'Login -> signup':count('loginSignup'),
  };
}

async function run() {
  process.loadEnvFile(fileURLToPath(new URL('../.env.local', import.meta.url)));
  console.log('paperpe.in through', new Date(now).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'}), 'IST');
  for (const path of ['/__/firebase/init.json','/api/firebase-init']) {
    const status = await firebaseConfig(path).catch(err => err.cause?.code || err.name);
    console.log(path, status);
    if (status !== 'OK') process.exitCode = 1;
  }
  const report = {};
  for (const [period,from,to] of periods) {
    try {
      for (const [metric,n] of Object.entries(await browserCounts(from,to))) {
        (report[metric] ??= {})[period] = n;
      }
    } catch (err) {
      console.log(period, 'UNAVAILABLE', err.status || err.cause?.code || err.name);
      process.exitCode = 1;
    }
  }
  if (Object.keys(report).length) console.table(report);
  console.log('Paths count distinct browser IDs with consecutive views up to 30 minutes apart.');
}
await run();
