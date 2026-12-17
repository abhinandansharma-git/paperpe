import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { renderToStaticMarkup } from 'react-dom/server';
import ts from 'typescript';

const require = createRequire(import.meta.url);
const firebase = require('firebase/auth');

// Exercise the real provider and UI without opening a popup or contacting Firebase.
function load(file, env, dependencies = {}, fetch, extra = "") {
  const { outputText } = ts.transpileModule(readFileSync(file, 'utf8') + extra, {
    fileName: file,
    compilerOptions: {
      jsx: ts.JsxEmit.ReactJSX,
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  });
  const exports = {};
  const resolve = name => {
    if (name === '@/lib/analytics/blog-actions') return load('lib/analytics/blog-actions.ts', env);
    if (name === './public-config' || name === '@/lib/firebase/public-config') {
      return load('lib/firebase/public-config.ts', env);
    }
    return dependencies[name] ?? require(name);
  };
  new Function('exports', 'require', 'process', 'window', 'fetch', outputText)(
    exports, resolve, { env }, { location: { hostname: 'paperpe.in' } }, fetch
  );
  return exports;
}

const publicEnv = {
  NEXT_PUBLIC_FIREBASE_API_KEY: 'web-test-key',
  NEXT_PUBLIC_FIREBASE_APP_ID: 'web-test-app',
  NEXT_PUBLIC_FIREBASE_PROJECT_ID: 'paperpe-in',
  FIREBASE_SERVICE_ACCOUNT_KEY: 'private-test-value',
  SUPABASE_SERVICE_ROLE_KEY: 'private-test-value',
};
const init = load('app/api/firebase-init/route.ts', publicEnv).GET();
assert.equal(init.status, 200);
assert.deepEqual(await init.json(), {
  apiKey: 'web-test-key', appId: 'web-test-app', projectId: 'paperpe-in', authDomain: 'paperpe.in',
  storageBucket: '', messagingSenderId: '',
});
assert.equal(load('app/api/firebase-init/route.ts', {}).GET().status, 503);
const routes = await require('../next.config.js').rewrites();
assert.equal(routes.find(r => r.source === '/__/firebase/init.json')?.destination, '/api/firebase-init');

for (const flag of ['true', 'false', undefined]) {
  const buttons = load('components/OAuthButtons.tsx', { NEXT_PUBLIC_ENABLE_FACEBOOK_OAUTH: flag });
  let selected;
  const render = loadingProvider => buttons.default({ loadingProvider, onSelect: p => { selected = p; } });
  const html = renderToStaticMarkup(render(null));
  assert.match(html, /Continue with Google/);
  assert.equal(html.includes('Continue with Facebook'), flag === 'true');
  if (flag === 'true') {
    render(null).props.children[1].props.onClick();
    assert.equal(selected, 'facebook');
    assert.equal(renderToStaticMarkup(render('facebook')).match(/disabled=/g)?.length, 2);
  }
}

const account = {
  displayName: 'Test User', email: 'user@example.com', metadata: {},
  getIdToken: async () => 'test-firebase-token',
};
const requests = [];
let notify, current, failure, provider, signedOut = false;
const client = load('lib/firebase/client.ts', {
  NEXT_PUBLIC_FIREBASE_API_KEY: 'test',
  NEXT_PUBLIC_FIREBASE_APP_ID: 'test',
  NEXT_PUBLIC_FIREBASE_PROJECT_ID: 'test',
}, {
  'firebase/app': { getApps: () => [], initializeApp: config => config },
  'firebase/auth': {
    ...firebase,
    getAuth: config => config,
    onAuthStateChanged: (_, fn) => { notify = fn; },
    signInWithPopup: async (auth, selected) => {
      assert.equal(auth.authDomain, 'paperpe.in');
      provider = selected;
      if (failure) throw { code: failure };
      notify(current);
      return { user: current };
    },
    signOut: async () => { signedOut = true; notify(null); },
  },
}, async (url, options) => {
  requests.push({ url, ...options });
  return Response.json({ profile: { id: 'test-id' } });
});

const states = [];
client.subscribeAuthState(user => states.push(user));
current = account;
assert.equal(await client.signInWithFacebook(), account);
assert.equal(provider.providerId, 'facebook.com');
assert.ok(provider.getScopes().includes('email'));
assert.deepEqual(states, [account]);
assert.equal(requests.length, 1);
assert.equal(requests[0].url, '/api/auth/sync');
assert.equal(requests[0].method, 'POST');
assert.equal(requests[0].headers.Authorization, 'Bearer test-firebase-token');

current = { ...account, email: null };
await assert.rejects(client.signInWithFacebook(), { code: 'paperpe/facebook-email-required' });
assert.ok(signedOut);
assert.ok(states.slice(1).every(user => user === null));
assert.deepEqual(requests.map(r => r.method), ['POST', 'DELETE']);

for (const [code, message] of [
  ['auth/popup-blocked', /Allow pop-ups/],
  ['auth/popup-closed-by-user', /closed/],
  ['auth/account-exists-with-different-credential', /another sign-in method/],
  ['auth/operation-not-allowed', /Google or email/],
  ['auth/invalid-credential', /Facebook sign-in is unavailable/],
]) {
  failure = code;
  await assert.rejects(client.signInWithFacebook(), error => {
    assert.match(client.formatFirebaseAuthError(error), message);
    return true;
  });
}
assert.equal(requests.length, 2);
current = account;
failure = undefined;
assert.equal(await client.signInWithGoogle(), account);
assert.equal(provider.providerId, 'google.com');
assert.match(client.formatFirebaseAuthError({ code: 'auth/invalid-credential' }), /password/);
// A retry must never create another Firebase account or resend verification.
let created = 0, verified = 0;
const refreshes = [];
const savedUser = { ...account, getIdToken: async force => {
  refreshes.push(force);
  return force ? 'fresh' : 'initial';
} };
const replies = [];
const synced = [];
const syncClient = load('lib/firebase/client.ts', {
  NEXT_PUBLIC_FIREBASE_API_KEY: 'test',
  NEXT_PUBLIC_FIREBASE_APP_ID: 'test',
  NEXT_PUBLIC_FIREBASE_PROJECT_ID: 'test',
}, {
  'firebase/app': { getApps: () => [], initializeApp: config => config },
  'firebase/auth': {
    ...firebase, getAuth: config => config,
    createUserWithEmailAndPassword: async () => { created++; return { user: savedUser }; },
    signInWithEmailAndPassword: async () => ({ user: savedUser }),
    signInWithPopup: async () => ({ user: savedUser }),
    updateProfile: async () => {},
    sendEmailVerification: async () => { verified++; },
  },
}, async (_, options) => {
  synced.push(options.headers.Authorization);
  const status = replies.shift();
  if (!status) throw new Error('offline');
  return Response.json(status === 200 ? {profile: {id:'saved'}} : {}, {status});
});
const syncError = { code: 'paperpe/profile-sync' };
replies.push(503, 503);
await assert.rejects(syncClient.signUpWithEmail('Test', account.email, 'example'), syncError);
assert.equal(synced.length, 2);
replies.push(401, 200);
assert.equal(await syncClient.syncFirebaseSession(savedUser), 'fresh');
assert.deepEqual(refreshes.slice(-2), [false, true]);
assert.deepEqual(synced.slice(-2), ['Bearer initial', 'Bearer fresh']);
assert.equal(created, 1);
assert.equal(verified, 1);
replies.push(401, 401);
await assert.rejects(syncClient.signInWithEmail(account.email, 'example'), syncError);
replies.push(500, 500);
await assert.rejects(syncClient.signInWithGoogle(), syncError);
replies.push(403);
await assert.rejects(syncClient.signInWithFacebook(), syncError);
replies.push(null, 200);
assert.equal(await syncClient.syncFirebaseSession(savedUser), 'initial');
assert.equal(replies.length, 0);

const failureResult = {error:{code:'TEST',message:'private failure'},count:null,data:null};
const profile = {id:'one',email:account.email};
let mode = 'lookup-error';
let creates = 0;
const db = {
  auth: {admin: {
    createUser: async () => {
      creates++;
      return mode === 'recover' ? {error:{code:'email_exists'}} : {data:{user:profile}};
    },
    listUsers: async ({page}) => ({data:page === 1 ? {users:[],nextPage:2} : {users:[profile]}}),
  }},
  from: table => {
    let offset = 0;
    return {
      select(){return this}, ilike(){return this}, eq(){return this}, gte(){return this},
      order(){return this}, upsert(){return this}, update(){return this},
      range(start){offset = start;return this},
      maybeSingle:async () => mode === 'lookup-error' ? failureResult : {data:mode === 'update-error' ? profile : null},
      single:async () => mode === 'recover' ? {data:profile} : failureResult,
      then(resolve){
        if (table === 'profiles' && mode === 'lookup-error') return resolve(failureResult);
        if (mode === 'pages' && table === 'profiles') {
          return resolve({data:[{created_at:new Date(Date.now()-offset*86400000).toISOString()}],count:2});
        }
        return resolve({data:[],count:0});
      },
    };
  },
};
const server = load('lib/firebase/server.ts', {}, { '@supabase/supabase-js':{createClient:()=>db} });
const identity = {uid:'one', email:account.email, fullName:'Test'};
await assert.rejects(server.resolveSupabaseProfileWithMeta(identity), /lookup failed/);
assert.equal(creates,0);
mode = 'update-error';
await assert.rejects(server.resolveSupabaseProfileWithMeta(identity), /update failed/);
mode = 'write-error';
await assert.rejects(server.resolveSupabaseProfileWithMeta(identity), /write failed/);
mode = 'recover';
assert.deepEqual((await server.resolveSupabaseProfileWithMeta(identity)).profile, profile);

const dependencies = {
  '@/lib/firebase/server': { ...server, verifyAdminUser:async()=>true, verifyFirebaseToken:async()=>identity },
  '@/lib/email/resend': {}, '@/lib/email/templates': {}, './campaigns': {},
};
const stats = load('app/api/admin/stats/route.ts', {}, dependencies);
const sync = load('app/api/auth/sync/route.ts', {}, dependencies);
const visibility = load('lib/analytics/visibility.ts', {}, dependencies, undefined, '\nexport {fetchProductFunnel};');
const req = {headers:new Headers({authorization:'Bearer test'}),json:async()=>({})};
mode = 'lookup-error';
const expectedErrors = [];
const log = console.error;
try {
  console.error = (...args) => expectedErrors.push(args);
  const unavailable = await stats.GET(req);
  assert.equal(unavailable.status,503);
  assert.equal((await unavailable.json()).stats,undefined);
  await assert.rejects(visibility.fetchProductFunnel(), /unavailable/);
  mode = 'write-error';
  const failedSync = await sync.POST(req);
  assert.equal(failedSync.status,503);
  assert.equal(failedSync.headers.get('set-cookie'),null);
  assert.doesNotMatch(await failedSync.text(),/private failure/);
} finally {
  console.error = log;
}
assert.doesNotMatch(JSON.stringify(expectedErrors),/private failure/);
mode = 'empty';
assert.equal((await (await stats.GET(req)).json()).stats.totalUsers,0);
assert.equal((await visibility.fetchProductFunnel()).signups24h,0);
mode = 'pages';
assert.equal((await visibility.fetchProductFunnel()).signups7d,2);
mode = 'recover';
const ok = await sync.POST(req);
assert.equal(ok.status,200);
assert.equal((await ok.json()).profile.id,profile.id);
assert.ok(ok.headers.get('set-cookie'));
console.log('Auth, profile recovery, admin stats, zero counts and paginated signup tests passed.');
