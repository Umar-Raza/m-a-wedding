import { jwtVerify, SignJWT } from 'jose';

/**
 * Admin session ka cookie (DD-06): `jose` se signed, 30 din.
 * Ye file proxy.ts aur auth.ts dono istemal karte hain, is liye is mein `next/headers` nahi.
 */
export const SESSION_COOKIE = 'ma_admin';
export const SESSION_DAYS = 30;

function secretKey(): Uint8Array {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) throw new Error('SESSION_SECRET kam se kam 32 huroof ka hona chahiye (.env.local)');
  return new TextEncoder().encode(secret);
}

export async function signSession(): Promise<string> {
  return new SignJWT({ role: 'admin' })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DAYS}d`)
    .sign(secretKey());
}

/** Ghalat, purana ya bina secret ka cookie: false. Kabhi throw nahi karta. */
export async function verifySession(token: string | undefined): Promise<boolean> {
  if (!token) return false;
  try {
    const { payload } = await jwtVerify(token, secretKey(), { algorithms: ['HS256'] });
    return payload.role === 'admin';
  } catch {
    return false;
  }
}
