/**
 * Login par andaze se password aazmane walon ko rokna: ek IP se 15 minute mein 5 ghalat password,
 * phir 15 minute band. Ginti server ki memory mein hai (database nahi): Vercel ka har instance apni
 * alag ginti rakhta hai, is liye ye poori deewar nahi, lekin lambe (16+) password ke saath kaafi hai.
 */
export const LOGIN_MAX_FAILS = 5;
export const LOGIN_WINDOW_MS = 15 * 60 * 1000;
/** Memory bhar na jaye: is se zyada IP hon to purane mita do */
const MAX_KEYS = 5000;

const fails = new Map<string, { count: number; first: number }>();

function current(key: string, now: number) {
  const entry = fails.get(key);
  if (entry && now - entry.first >= LOGIN_WINDOW_MS) {
    fails.delete(key);
    return undefined;
  }
  return entry;
}

/** Kitne second baad dobara koshish ho sakti hai; 0 = abhi ho sakti hai */
export function loginBlockedFor(key: string, now = Date.now()): number {
  const entry = current(key, now);
  if (!entry || entry.count < LOGIN_MAX_FAILS) return 0;
  return Math.ceil((entry.first + LOGIN_WINDOW_MS - now) / 1000);
}

export function recordLoginFailure(key: string, now = Date.now()): void {
  const entry = current(key, now);
  if (entry) {
    entry.count++;
    return;
  }
  if (fails.size >= MAX_KEYS) {
    for (const [k, v] of fails) if (now - v.first >= LOGIN_WINDOW_MS) fails.delete(k);
    if (fails.size >= MAX_KEYS) fails.delete(fails.keys().next().value!);
  }
  fails.set(key, { count: 1, first: now });
}

export function clearLoginFailures(key: string): void {
  fails.delete(key);
}
