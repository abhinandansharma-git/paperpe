'use client';

import ProfileSyncRetry from '@/components/ProfileSyncRetry';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { subscribeAuthState, syncFirebaseSession } from '@/lib/firebase/client';

export default function AuthCallbackPage() {
  const router = useRouter();
  const [retryPath, setRetryPath] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const requestedRedirect = params.get('redirect') || params.get('next') || '/trade';
    const safeRedirect = /^\/(?![\\/])/.test(requestedRedirect) ? requestedRedirect : '/trade';

    const unsub = subscribeAuthState(async (user) => {
      if (user) {
        try {
          await syncFirebaseSession(user);
          router.replace(safeRedirect);
        } catch {
          setRetryPath(safeRedirect);
        }
      } else {
        router.replace('/login');
      }
    });

    return () => unsub();
  }, [router]);

  if (retryPath) return <ProfileSyncRetry destination={retryPath} />;

  return (
    <div className="flex min-h-[calc(100vh-4.5rem)] items-center justify-center bg-theme-bg text-theme-ink">
      <div className="text-center">
        <Loader2 className="mx-auto mb-3 h-8 w-8 animate-spin text-[#009E04] dark:text-[#CCFF00]" />
        <p className="text-sm text-theme-muted">Completing sign-in...</p>
      </div>
    </div>
  );
}
