import { NextRequest } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { createRemoteJWKSet, jwtVerify } from 'jose';

const cleanEnv = (value?: string) => (value || '').replace(/[\uFEFF\r\n]/g, '').trim();

export const ADMIN_EMAIL = 'data.abhinandan73@gmail.com';
export const FB_SESSION_COOKIE = 'paperpe_fb_token';

const FIREBASE_PROJECT_ID = cleanEnv(process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID) || 'paperpe-in';
const FIREBASE_JWKS = createRemoteJWKSet(
  new URL('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com')
);

export interface VerifiedFirebaseUser {
  uid: string;
  email: string;
  name?: string;
  emailVerified: boolean;
}

export function getSupabaseAdmin() {
  return createClient(
    cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_URL),
    cleanEnv(process.env.SUPABASE_SERVICE_ROLE_KEY)
  );
}

export function extractAuthToken(req: NextRequest): string | null {
  const authHeader = req.headers.get('authorization');
  if (authHeader?.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return req.cookies.get(FB_SESSION_COOKIE)?.value || null;
}

export async function verifyFirebaseToken(token: string): Promise<VerifiedFirebaseUser | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, FIREBASE_JWKS, {
      issuer: `https://securetoken.google.com/${FIREBASE_PROJECT_ID}`,
      audience: FIREBASE_PROJECT_ID,
    });
    const uid = typeof payload.sub === 'string' ? payload.sub : '';
    const email = typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : '';
    if (!uid || !email) return null;
    return {
      uid,
      email,
      name: typeof payload.name === 'string' ? payload.name : undefined,
      emailVerified: Boolean(payload.email_verified),
    };
  } catch {
    return null;
  }
}

export async function verifyRequestUser(req: NextRequest): Promise<VerifiedFirebaseUser | null> {
  const token = extractAuthToken(req);
  if (!token) return null;
  return verifyFirebaseToken(token);
}

export async function verifyAdminUser(req: NextRequest): Promise<VerifiedFirebaseUser | null> {
  const user = await verifyRequestUser(req);
  if (!user || user.email !== ADMIN_EMAIL) return null;
  return user;
}

export async function resolveSupabaseProfile(user: {
  uid: string;
  email: string;
  fullName?: string | null;
}) {
  const supabaseAdmin = getSupabaseAdmin();
  const normalizedEmail = user.email.trim().toLowerCase();

  const { data: existingProfile } = await supabaseAdmin
    .from('profiles')
    .select('*')
    .ilike('email', normalizedEmail)
    .maybeSingle();

  if (existingProfile) {
    if (user.fullName && !existingProfile.full_name) {
      const { data: updated } = await supabaseAdmin
        .from('profiles')
        .update({ full_name: user.fullName })
        .eq('id', existingProfile.id)
        .select('*')
        .single();
      return updated || existingProfile;
    }
    return existingProfile;
  }

  // Create shadow Supabase auth user so UUID foreign keys (profiles/orders/downloads) stay valid
  const { data: createdAuth, error: createErr } = await supabaseAdmin.auth.admin.createUser({
    email: normalizedEmail,
    email_confirm: true,
    user_metadata: {
      full_name: user.fullName || '',
      firebase_uid: user.uid,
    },
  });

  let profileId = createdAuth?.user?.id;
  if (!profileId && createErr) {
    const { data: listed } = await supabaseAdmin.auth.admin.listUsers({ page: 1, perPage: 1000 });
    const match = listed?.users?.find((u) => u.email?.toLowerCase() === normalizedEmail);
    profileId = match?.id;
  }

  if (!profileId) {
    throw new Error(createErr?.message || 'Could not resolve Supabase profile ID');
  }

  const { data: upserted } = await supabaseAdmin
    .from('profiles')
    .upsert(
      {
        id: profileId,
        email: normalizedEmail,
        full_name: user.fullName || null,
      },
      { onConflict: 'id' }
    )
    .select('*')
    .single();

  return upserted || { id: profileId, email: normalizedEmail, full_name: user.fullName || null };
}
