import { NextRequest } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { SignJWT, createRemoteJWKSet, importPKCS8, jwtVerify } from 'jose';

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
  if (!user || !user.emailVerified || user.email.trim().toLowerCase() !== ADMIN_EMAIL) return null;
  return user;
}

export async function resolveSupabaseProfileWithMeta(user: {
  uid: string;
  email: string;
  fullName?: string | null;
}): Promise<{ profile: any; createdNow: boolean }> {
  const supabaseAdmin = getSupabaseAdmin();
  const normalizedEmail = user.email.trim().toLowerCase();
  const isHardcodedAdmin = normalizedEmail === ADMIN_EMAIL;

  const { data: existingProfile, error: lookupError } = await supabaseAdmin
    .from('profiles')
    .select('*')
    .ilike('email', normalizedEmail.replace(/[\\%_]/g, '\\$&'))
    .maybeSingle();

  if (lookupError) throw new Error('Profile lookup failed');
  if (existingProfile) {
    const needsNameUpdate = Boolean(user.fullName && !existingProfile.full_name);
    const needsAdminUpdate = isHardcodedAdmin && !existingProfile.is_admin;
    if (needsNameUpdate || needsAdminUpdate) {
      const { data: updated, error: updateError } = await supabaseAdmin
        .from('profiles')
        .update({
          ...(needsNameUpdate ? { full_name: user.fullName } : {}),
          ...(needsAdminUpdate ? { is_admin: true } : {}),
        })
        .eq('id', existingProfile.id)
        .select('*')
        .single();
      if (updateError || !updated?.id) throw new Error('Profile update failed');
      return { profile: updated, createdNow: false };
    }
    return { profile: existingProfile, createdNow: false };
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
  // A previous request may have created the auth user before its profile write failed.
  if (!profileId && (createErr?.code === 'email_exists' || createErr?.code === 'user_already_exists' || createErr?.status === 422)) {
    let page = 1;
    while (!profileId) {
      const { data, error } = await supabaseAdmin.auth.admin.listUsers({ page, perPage: 1000 });
      if (error) throw new Error('Profile recovery failed');
      profileId = data.users.find(u => u.email?.trim().toLowerCase() === normalizedEmail)?.id;
      if (!data.nextPage || data.nextPage <= page) break;
      page = data.nextPage;
    }
  }

  if (!profileId) {
    throw new Error('Could not resolve Supabase profile ID');
  }

  const { data: upserted, error: writeError } = await supabaseAdmin
    .from('profiles')
    .upsert(
      {
        id: profileId,
        email: normalizedEmail,
        full_name: user.fullName || null,
        is_admin: isHardcodedAdmin,
      },
      { onConflict: 'id' }
    )
    .select('*')
    .single();

  if (writeError || !upserted?.id) throw new Error('Profile write failed');
  return { profile: upserted, createdNow: true };
}

export async function resolveSupabaseProfile(user: {
  uid: string;
  email: string;
  fullName?: string | null;
}) {
  const { profile } = await resolveSupabaseProfileWithMeta(user);
  return profile;
}

function resolveServiceAccountCreds(): { clientEmail: string; privateKey: string; projectId: string } | null {
  const rawJson = cleanEnv(process.env.FIREBASE_SERVICE_ACCOUNT_KEY);
  if (rawJson) {
    try {
      const parsed = JSON.parse(rawJson.startsWith('{') ? rawJson : Buffer.from(rawJson, 'base64').toString('utf8'));
      if (parsed?.client_email && parsed?.private_key) {
        return {
          clientEmail: String(parsed.client_email).trim(),
          privateKey: String(parsed.private_key).replace(/\\n/g, '\n'),
          projectId: String(parsed.project_id || FIREBASE_PROJECT_ID).trim(),
        };
      }
    } catch {
      // fall through to individual env vars
    }
  }

  const clientEmail = cleanEnv(process.env.FIREBASE_CLIENT_EMAIL);
  const rawKey = (process.env.FIREBASE_PRIVATE_KEY || '').replace(/^\uFEFF/, '').trim();
  if (clientEmail && rawKey) {
    return {
      clientEmail,
      privateKey: rawKey.replace(/\\n/g, '\n'),
      projectId: FIREBASE_PROJECT_ID,
    };
  }
  return null;
}

export function hasFirebaseServiceAccount(): boolean {
  return Boolean(resolveServiceAccountCreds());
}

/**
 * Mints a Firebase PASSWORD_RESET OOB link via Google Identity Toolkit API so the email
 * itself can be rendered and delivered through Resend (noreply@paperpe.in) rather than Firebase's default mailer.
 */
export async function generateFirebasePasswordResetLink(
  email: string,
  appOrigin = 'https://paperpe.in'
): Promise<string | null> {
  const creds = resolveServiceAccountCreds();
  if (!creds) return null;

  const normalizedEmail = email.trim().toLowerCase();
  const key = await importPKCS8(creds.privateKey, 'RS256');
  const nowSec = Math.floor(Date.now() / 1000);
  const assertion = await new SignJWT({
    scope: 'https://www.googleapis.com/auth/identitytoolkit',
  })
    .setProtectedHeader({ alg: 'RS256', typ: 'JWT' })
    .setIssuer(creds.clientEmail)
    .setSubject(creds.clientEmail)
    .setAudience('https://oauth2.googleapis.com/token')
    .setIssuedAt(nowSec)
    .setExpirationTime(nowSec + 300)
    .sign(key);

  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion,
    }),
  });

  if (!tokenRes.ok) {
    throw new Error(`Google OAuth token exchange failed (${tokenRes.status})`);
  }

  const tokenData = (await tokenRes.json()) as { access_token?: string };
  if (!tokenData.access_token) {
    throw new Error('Google OAuth token response missing access_token');
  }

  const cleanOrigin = (appOrigin || 'https://paperpe.in').replace(/\/$/, '');
  const oobRes = await fetch(
    `https://identitytoolkit.googleapis.com/v1/projects/${creds.projectId}/accounts:sendOobCode`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${tokenData.access_token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        requestType: 'PASSWORD_RESET',
        email: normalizedEmail,
        continueUrl: `${cleanOrigin}/login?email=${encodeURIComponent(normalizedEmail)}`,
        returnOobLink: true,
      }),
    }
  );

  const oobData = (await oobRes.json()) as { oobLink?: string; error?: { message?: string } };
  if (!oobRes.ok || !oobData.oobLink) {
    throw new Error(oobData?.error?.message || `Failed to generate reset link (${oobRes.status})`);
  }

  try {
    const parsed = new URL(oobData.oobLink);
    const oobCode = parsed.searchParams.get('oobCode');
    if (oobCode) {
      return `${cleanOrigin}/reset-password?oobCode=${encodeURIComponent(oobCode)}&email=${encodeURIComponent(normalizedEmail)}`;
    }
  } catch {
    // fallback to original oobLink
  }

  return oobData.oobLink;
}
