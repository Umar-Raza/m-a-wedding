import 'server-only';
import { createHash, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { SESSION_COOKIE, SESSION_DAYS, signSession, verifySession } from './session';

/** Cookie sirf /admin ke raste par jata hai, mehmaan ke card par nahi */
const COOKIE_PATH = '/admin';
export const PASSWORD_MIN = 16;

export async function isAdmin(): Promise<boolean> {
  return verifySession((await cookies()).get(SESSION_COOKIE)?.value);
}

/**
 * Har admin page aur **har Server Action** ke shuru mein (DD-06).
 * Sirf proxy par bharosa nahi, kyunke Server Action alag se bhi chalaya ja sakta hai.
 */
export async function requireAdmin(): Promise<void> {
  if (!(await isAdmin())) redirect('/admin/login');
}

export type PasswordCheck = 'ok' | 'wrong' | 'not-configured';

export function checkPassword(input: string): PasswordCheck {
  const expected = process.env.ADMIN_PASSWORD;
  const secret = process.env.SESSION_SECRET;
  if (!expected || expected.length < PASSWORD_MIN || !secret || secret.length < 32) return 'not-configured';
  // Dono ka hash barabar lambai ka hota hai, is liye timingSafeEqual (waqt se andaza nahi lagta)
  const a = createHash('sha256').update(input).digest();
  const b = createHash('sha256').update(expected).digest();
  return timingSafeEqual(a, b) ? 'ok' : 'wrong';
}

export async function startSession(): Promise<void> {
  (await cookies()).set(SESSION_COOKIE, await signSession(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: COOKIE_PATH,
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  });
}

export async function endSession(): Promise<void> {
  (await cookies()).delete({ name: SESSION_COOKIE, path: COOKIE_PATH });
}
