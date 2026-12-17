'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { getFirebaseAuth, signOutFirebase, syncFirebaseSession } from '@/lib/firebase/client';

/** Retry with the existing Firebase account instead of submitting signup again. */
export default function ProfileSyncRetry({ destination }: { destination: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('You’re signed in, but your PaperPe profile couldn’t load.');

  async function retry() {
    const user = getFirebaseAuth()?.currentUser;
    if (!user) return router.replace('/login');
    setBusy(true);
    try {
      await syncFirebaseSession(user);
      router.replace(destination);
    } catch {
      setMessage('Your profile is still unavailable. Try again in a few minutes.');
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto my-16 max-w-md rounded-2xl bg-theme-card p-8 text-theme-ink">
      <h1 className="text-xl font-semibold">Finish signing in</h1>
      <p role="alert" className="mt-3">{message} You don’t need to create another account.</p>
      <button className="rh-pill-dark mt-6 px-5 py-3" disabled={busy} onClick={retry}>
        {busy ? 'Retrying…' : 'Retry profile sync'}
      </button>
      <button className="ml-4 underline" disabled={busy} onClick={async () => {
        await signOutFirebase();
        window.location.replace('/login');
      }}>Sign out</button>
    </div>
  );
}
