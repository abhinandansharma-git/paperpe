import { publicFirebaseConfig } from '@/lib/firebase/public-config';

// PaperPe uses a custom Firebase Auth domain and is hosted by Vercel.
export function GET() {
  const config = publicFirebaseConfig('paperpe.in');
  if (!config.apiKey || !config.appId || config.projectId !== 'paperpe-in') {
    return Response.json({ error: 'Firebase settings unavailable' }, { status: 503 });
  }
  return Response.json(config);
}
