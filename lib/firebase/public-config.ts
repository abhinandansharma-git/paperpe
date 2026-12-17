// Only browser-visible settings belong here. The same configuration is served at /__/firebase/init.json.
const clean = (value?: string) => (value || '').replace(/[\uFEFF\r\n]/g, '').trim();

export function publicFirebaseConfig(authDomain: string) {
  return {
    apiKey: clean(process.env.NEXT_PUBLIC_FIREBASE_API_KEY),
    authDomain,
    projectId: clean(process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID),
    storageBucket: clean(process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET),
    messagingSenderId: clean(process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID),
    appId: clean(process.env.NEXT_PUBLIC_FIREBASE_APP_ID),
  };
}
