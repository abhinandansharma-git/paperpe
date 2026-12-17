import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import ts from 'typescript';

const require = createRequire(import.meta.url);
// Load pure app helpers without starting any publishing jobs.
function load(file) {
  const source = readFileSync(file, 'utf8');
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const exports = {};
  const resolve = name => name === '../seo/subdomains' ? load('lib/seo/subdomains.ts') : require(name);
  new Function('exports', 'require', outputText)(exports, resolve);
  return exports;
}

const { campaignLink, topicLink, facebookCaption } = load('lib/social/links.ts');
const { summarizeCampaigns } = load('lib/analytics/campaigns.ts');
const { SCHEDULED_REELS } = load('lib/instagram/reels.ts');
const { IG_POST_TEMPLATES } = load('lib/instagram/content.ts');
const sitemap = readFileSync('.next/server/app/sitemap.xml.body', 'utf8');
const slugs = [...IG_POST_TEMPLATES, ...SCHEDULED_REELS].map(item => item.slug);
for (const slug of slugs) {
  const url = new URL(topicLink(slug, 'facebook'));
  assert.ok(sitemap.includes('<loc>' + url.origin + url.pathname + '</loc>'), slug);
  assert.equal(url.searchParams.get('utm_source'), 'facebook');
  assert.equal(url.searchParams.get('utm_campaign'), slug);
  assert.ok(facebookCaption('Post body', slug).includes(url.href));
}
assert.equal(new URL(topicLink('day-5-position-sizing', 'telegram')).pathname, '/tools/position-size');
assert.equal(new URL(topicLink('day-1-nifty-theta', 'telegram')).pathname, '/blog/theta-decay-options');
assert.equal(new URL(campaignLink('/tools', 'x', 'share', 'a&b')).searchParams.get('utm_campaign'), 'a&b');
const visit = { utm_campaign: 'a', utm_medium: 'profile', utm_source: 'instagram', visitor_id: 'one' };
const rows = summarizeCampaigns([visit, visit, { ...visit, visitor_id: 'two' }, { ...visit, utm_source: 'x' }, { ...visit, utm_campaign: null }]);
assert.deepEqual(rows, [
  { campaign: 'a', source: 'instagram', medium: 'profile', views: 3, visitors: 2 },
  { campaign: 'a', source: 'x', medium: 'profile', views: 1, visitors: 1 },
]);
console.log('Verified campaign attribution and %d post and reel destinations.', slugs.length);
