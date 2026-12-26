import { describe, expect, it } from 'vitest';
import { clearLoginFailures, LOGIN_MAX_FAILS, LOGIN_WINDOW_MS, loginBlockedFor, recordLoginFailure } from './login-limit';

describe('login limit', () => {
  it('5 ghalat password ke baad band, waqt guzarne par khul jata hai', () => {
    const ip = '1.2.3.4';
    const t = 1_000_000;
    for (let i = 0; i < LOGIN_MAX_FAILS - 1; i++) recordLoginFailure(ip, t);
    expect(loginBlockedFor(ip, t)).toBe(0);
    recordLoginFailure(ip, t);
    expect(loginBlockedFor(ip, t + 1000)).toBe((LOGIN_WINDOW_MS - 1000) / 1000);
    expect(loginBlockedFor('5.6.7.8', t)).toBe(0);
    expect(loginBlockedFor(ip, t + LOGIN_WINDOW_MS)).toBe(0);
  });

  it('sahi password par ginti saaf', () => {
    const ip = '9.9.9.9';
    for (let i = 0; i < LOGIN_MAX_FAILS; i++) recordLoginFailure(ip, 0);
    expect(loginBlockedFor(ip, 1)).toBeGreaterThan(0);
    clearLoginFailures(ip);
    expect(loginBlockedFor(ip, 1)).toBe(0);
  });
});
