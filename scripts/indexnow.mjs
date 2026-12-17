// Preview the local production sitemap, or notify IndexNow after deploying.
import { readFile, readdir } from 'node:fs/promises';
import assert from 'node:assert/strict';

const origin = 'https://paperpe.in';
const keys = (await readdir('public')).filter(f => /^[a-f0-9]{32}\.txt$/.test(f));
assert.equal(keys.length, 1, 'Expected one public IndexNow key file');
const key = keys[0].slice(0, -4);
const keyLocation = origin + '/' + keys[0];
assert.equal((await readFile('public/' + keys[0], 'utf8')).trim(), key);

function locations(xml) {
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
  assert.ok(urls.length && urls.length <= 10000 && new Set(urls).size === urls.length);
  for (const item of urls) {
    const url = new URL(item);
    assert.ok(url.origin === origin && !url.search && !url.hash && !url.username && !url.password);
  }
  return urls.sort();
}

const local = locations(await readFile('.next/server/app/sitemap.xml.body', 'utf8'));
const args = process.argv.slice(2);
const send = args.includes('--submit');
const paths = args.filter(arg => arg !== '--submit');
const urlList = paths.length ? [...new Set(paths.map(path => origin + path))] : local;
for (const url of urlList) assert.ok(local.includes(url), 'Missing from sitemap ' + url);
console.log('Selected %d canonical URLs.', urlList.length);

async function get(url) {
  const response = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(15000) });
  assert.equal(response.status, 200, 'Could not verify ' + url);
  return response.text();
}

if (send) {
  assert.equal((await get(keyLocation)).trim(), key, 'Deploy the public verification file first');
  assert.deepEqual(locations(await get(origin + '/sitemap.xml')), local, 'Live and local sitemaps differ');
  const result = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: 'paperpe.in', key, keyLocation, urlList }),
    signal: AbortSignal.timeout(20000),
    redirect: 'error',
  });
  assert.ok([200, 202].includes(result.status), 'IndexNow returned HTTP ' + result.status);
  console.log('IndexNow accepted the request (HTTP %d). Indexing is not guaranteed.', result.status);
} else {
  console.log('Preview only. Nothing submitted.');
  console.log(urlList.join('\n'));
}
