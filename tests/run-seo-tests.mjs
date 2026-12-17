// Run after next build. Start a local production server on an unused loopback port.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { once } from 'node:events';
import next from 'next';

const server = createServer();
server.listen(0, '127.0.0.1');
await once(server, 'listening');
const { port } = server.address();
const base = 'http://127.0.0.1:' + port;
const app = next({ dev: false, hostname: '127.0.0.1', port });
const root = 'https://' + (process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'paperpe.in');
const failures = [];

async function check(name, run) {
  try {
    await run();
  } catch (error) {
    failures.push(name + ' — ' + error.message.slice(0, 240));
  }
}

async function get(path, host) {
  const response = await fetch(base + path, {
    headers: host ? { 'x-forwarded-host': host } : {},
    redirect: 'manual',
  });
  assert.equal(response.status, 200, path + ' returned ' + response.status);
  return response.text();
}

function decode(text) {
  return text.replaceAll('&amp;', '&').replaceAll('&#x27;', "'").replaceAll('&quot;', '"')
    .replaceAll('&lt;', '<').replaceAll('&gt;', '>');
}

const locs = xml => [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => decode(m[1]));
const schemas = html => [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map(m => JSON.parse(m[1]));
const canonicals = html => [...html.matchAll(/<link rel="canonical" href="([^"]+)"/g)].map(m => m[1]);

try {
  await app.prepare();
  server.on('request', app.getRequestHandler());
  const robots = await get('/robots.txt');
  assert.ok(robots.includes('Sitemap: ' + root + '/sitemap-index.xml'));
  assert.deepEqual(locs(await get('/sitemap-index.xml')), [root + '/sitemap.xml']);
  const xml = await get('/sitemap.xml');
  const urls = locs(xml);
  assert.ok(urls.length > 0 && new Set(urls).size === urls.length);
  assert.ok(urls.includes(root + '/trade') && urls.includes(root + '/tools/sip'));
  const feed = await get('/feed.xml');
  const guides = urls.filter(url => url.includes('/blog/'));
  assert.equal((feed.match(/<item>/g) || []).length, guides.length);
  for (const guide of guides) assert.ok(feed.includes('<link>' + guide + '</link>'));
  assert.ok(urls.includes(root + '/connect'));
  const connect = await get('/connect');
  const sameAs = schemas(connect).find(entity => entity['@type'] === 'Organization').sameAs;
  assert.equal(sameAs.length, 6);
  for (const profile of sameAs) assert.ok(connect.includes('href="' + profile + '"'));
  assert.ok(connect.includes('type="application/rss+xml"'));
  let faqCount = 0;
  let articleCount = 0;
  const titles = new Set();

  for (const url of urls) {
    await check(url, async () => {
      assert.equal(new URL(url).origin, root);
      const html = await get(new URL(url).pathname);
      assert.deepEqual(canonicals(html).map(value => new URL(value).href), [url]);
      const socialUrl = html.match(/property="og:url" content="([^"]+)"/)?.[1];
      assert.equal(new URL(socialUrl).href, url);
      assert.ok(!html.includes('content="noindex'), 'noindex in sitemap');
      const title = html.match(/<title>(.*?)<\/title>/)?.[1];
      assert.ok(title && !titles.has(title), 'missing or duplicate title ' + title);
      titles.add(title);
      assert.match(html.slice(0, 30000), /<meta name="description" content="[^"]+"/, 'missing description');
      assert.equal((html.match(/<h1\b/g) || []).length, 1, 'expected one H1');
      if (url.includes('/blog/') || url.includes('/tools/')) {
        assert.ok(html.includes('https://wa.me/?text='), 'missing sharing links');
        assert.ok(html.includes('utm_source%3Dwhatsapp'), 'missing share attribution');
      }
      const data = schemas(html);
      const text = decode(html.replace(/<script\b[^>]*>.*?<\/script>/gs, '').replace(/<[^>]+>/g, ''));
      const faq = data.filter(x => x['@type'] === 'FAQPage');
      assert.ok(faq.length <= 1, 'duplicate FAQ schema');
      for (const item of faq[0]?.mainEntity || []) {
        assert.ok(text.includes(item.name) && text.includes(item.acceptedAnswer.text), 'missing visible FAQ ' + item.name);
        faqCount++;
      }
      if (url.includes('/blog/')) {
        const post = data.find(x => x['@type'] === 'BlogPosting');
        assert.equal(post?.url, url);
        assert.ok(html.includes('<article lang="' + post.inLanguage + '"'));
        assert.ok(html.includes('dateTime="' + post.datePublished + '"'));
        assert.ok(text.includes(post.description));
        const actions = html.split('data-article-actions')[1]?.split('</div>')[0] || '';
        assert.deepEqual([...actions.matchAll(/href="([^"]+)"/g)].map(m => m[1]),
          ['/signup', '/trade', 'https://t.me/paperpe_in']);
        assert.match(actions, /rh-pill-dark[^>]*>Create Free Account/);
        assert.match(actions, /Try Paper Trading.*Join Telegram/s);
        articleCount++;
      }
    });
  }

  for (const path of ['/admin', '/dashboard', '/login', '/forgot-password', '/reset-password', '/journal', '/news', '/today', '/events', '/insider']) {
    await check(path, async () => {
      assert.ok(!urls.includes(root + path));
      const html = await get(path);
      assert.match(html.slice(0, 30000), /name="robots" content="noindex/, 'missing noindex');
      assert.deepEqual(canonicals(html), []);
    });
  }
  const shortcuts = {
    calculators: '/tools', sip: '/tools/sip', interest: '/tools/interest', fd: '/tools/fd-rd-ppf',
    cagr: '/tools/cagr-xirr', emi: '/tools/emi', swp: '/tools/swp', mtf: '/tools/mtf',
    margin: '/tools/margin', brokerage: '/tools/brokerage', 'position-size': '/tools/position-size',
    'fo-sizing': '/position-sizing-calculator', vix: '/tools/vix-range', pivots: '/tools/pivots',
    mcx: '/tools/mcx-tick', tax: '/tools/tax-turnover', drawdown: '/tools/drawdown-risk',
    expectancy: '/tools/expectancy', averaging: '/tools/averaging', greeks: '/calculator',
    maxpain: '/max-pain', pcr: '/pcr', payoff: '/options-pl-calculator',
  };
  const cases = Object.entries(shortcuts).map(([name, target]) => [name, '/', target]);
  cases.push(['sip', '/trade', '/trade'], ['calculators', '/tools/emi', '/tools/emi']);
  for (const [host, path, target] of cases) {
    await check(host + path, async () => {
      assert.deepEqual(canonicals(await get(path, host + '.' + new URL(root).hostname)), [root + target]);
    });
  }
  for (const path of ['/llms.txt', '/llms-full.txt']) {
    await check(path, async () => {
      const doc = await get(path);
      const links = [...doc.matchAll(/\]\((https:[^)]+)\)/g)].map(m => m[1]);
      assert.ok(links.includes(root + '/about') && links.includes(root + '/trade'));
      for (const link of links) {
        assert.ok(urls.includes(link) || [root + '/sitemap.xml', root + '/llms-full.txt'].includes(link), 'unknown link ' + link);
      }
    });
  }
  console.log('Checked %d sitemap URLs, %d articles and %d FAQ pairs.', urls.length, articleCount, faqCount);
  for (const failure of failures) console.error(failure);
  assert.equal(failures.length, 0);
  assert.ok(articleCount > 0 && faqCount > 0);
  console.log('All SEO checks passed, including %d calculator subdomains.', Object.keys(shortcuts).length);
} catch (error) {
  console.error(error);
  process.exitCode = 1;
} finally {
  server.closeAllConnections();
  server.close();
  await app.close();
}
