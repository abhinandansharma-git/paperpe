import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { renderToStaticMarkup } from 'react-dom/server';
import ts from 'typescript';

const require = createRequire(import.meta.url);
const firebase = require('firebase/auth');

// Exercise the real provider and UI without opening a popup or contacting Firebase.
function load(file, env, dependencies = {}, fetch) {
  const { outputText } = ts.transpileModule(readFileSync(file, 'utf8'), {
    fileName: file,
    compilerOptions: {
      jsx: ts.JsxEmit.ReactJSX,
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  });
  const exports = {};
  const resolve = name => dependencies[name] ?? require(name);
  new Function('exports', 'require', 'process', 'window', 'fetch', outputText)(
    exports, resolve, { env }, { location: { hostname: 'paperpe.in' } }, fetch
  );
  return exports;
}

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
  return { ok: true };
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
console.log('Facebook sign-in, session sync, recovery and Google regression tests passed.');
