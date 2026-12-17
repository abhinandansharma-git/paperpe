import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import ts from 'typescript';

const require = createRequire(import.meta.url);
const deps = {};
const session = new Map();
const window = {
  location: { hostname: 'paperpe.in' }, crypto,
  sessionStorage: {
    getItem: key => session.get(key),
    setItem: (key, value) => session.set(key, value),
    removeItem: key => session.delete(key),
  },
};
const sent = [];
const navigator = { sendBeacon: (_, blob) => { sent.push(blob); return true; } };
function load(path, append = '') {
  const { outputText } = ts.transpileModule(readFileSync(path, 'utf8') + append, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const out = {};
  new Function('exports', 'require', 'window', 'navigator', 'process', outputText)(
    out, name => deps[name] ?? require(name), window, navigator, { env: {} }
  );
  return out;
}

const actions = load('lib/analytics/blog-actions.ts');
deps['@/lib/analytics/blog-actions'] = actions;
deps['@/app/blog/posts'] = load('app/blog/posts.ts');
const events = new Map();
let fresh = false;
let failUpdate = false;
const db = {
  from(table) {
    assert.equal(table, 'organic_visits');
    const filters = [];
    return {
      upsert(row, opts) {
        assert.ok(opts.ignoreDuplicates);
        if (!events.has(row.id)) events.set(row.id, { ...row, created_at: new Date().toISOString() });
        return {};
      },
      update(change) { this.change = change; return this; },
      eq(k,v) { filters.push(r => r[k] === v); return this; },
      in(k,vs) { filters.push(r => vs.includes(r[k])); return this; },
      gte(k,v) { filters.push(r => r[k] >= v); return this; },
      not(k,op,v) {
        assert.equal(op,'like');
        assert.equal(v,'/api/%');
        filters.push(r => !r[k].startsWith('/api/'));
        return this;
      },
      rows() { return [...events.values()].filter(r => filters.every(test => test(r))); },
      abortSignal() {
        if (failUpdate) throw new Error('analytics offline');
        for (const row of this.rows()) Object.assign(row, this.change);
        return {};
      },
      order() { return this; },
      select() { return this; },
      range(offset) { return { data: this.rows().slice(offset,offset+1), count: this.rows().length }; },
      limit() { return { data: this.rows() }; },
    };
  },
};
deps['@/lib/firebase/server'] = {
  getSupabaseAdmin: () => db, FB_SESSION_COOKIE: 'test',
  extractAuthToken: () => 'test', verifyFirebaseToken: async () => ({uid:'test'}),
  resolveSupabaseProfileWithMeta: async () => ({profile:{id:'test'}, createdNow:fresh}),
};
deps['@/lib/email/resend'] = {};
deps['@/lib/email/templates'] = {};
deps['./campaigns'] = load('lib/analytics/campaigns.ts');
const visit = load('app/api/analytics/visit/route.ts');
const auth = load('app/api/auth/sync/route.ts');
const report = load('lib/analytics/visibility.ts', '\nexport {fetchWebsiteTraffic};');
const request = data => ({headers: new Headers({origin:'https://paperpe.in'}),json: async () => data});
const click = async action => {
  actions.trackArticleClick('nifty-options-trading', action);
  const payload = JSON.parse(await sent.pop().text());
  assert.equal((await visit.POST(request(payload))).status,200);
  return payload;
};
const sync = async id => {
  const res = await auth.POST(request({articleClick:id, isNew:true}));
  assert.equal(res.status,200);
};

const signup = await click('signup');
assert.equal(actions.pendingArticleClick(),signup.id);
await sync(signup.id);
assert.equal(events.get(signup.id).path,actions.clickPath, 'existing profile ignored');
const trade = await click('trade');
const telegram = await click('telegram');
assert.equal(actions.pendingArticleClick(),trade.id);
fresh = true;
await sync(telegram.id);
assert.equal(events.get(telegram.id).path,actions.clickPath);
await sync(trade.id);
await sync(trade.id);
await visit.POST(request(trade));
assert.equal(events.get(trade.id).path,actions.registeredPath);
actions.clearArticleClick(trade.id);
assert.equal(actions.pendingArticleClick(),undefined);
assert.equal((await visit.POST(request({...trade,action:'invalid'}))).status,400);
assert.equal((await visit.POST(request({...trade,slug:'unknown'}))).status,400);
const expired = await click('signup');
events.get(expired.id).created_at = new Date(Date.now()-31*60000).toISOString();
await sync(expired.id);
assert.equal(events.get(expired.id).path,actions.clickPath);
const completed = await click('signup');
await sync(completed.id);
const metrics = await report.fetchWebsiteTraffic();
assert.equal(metrics.views7d,0);
assert.equal(metrics.campaigns.length,0);
assert.deepEqual(metrics.articleActions.map(r=>[r.action,r.clicks,r.registrations]),[
  ['signup',3,1],['trade',1,1],['telegram',1,0],
]);
failUpdate = true;
const warn = console.warn;
try {
  console.warn = () => {};
  await sync(signup.id);
} finally {
  console.warn = warn;
}
console.log('Article actions passed: valid clicks, unique registrations, 30-minute expiry, page-view isolation and offline analytics.');
