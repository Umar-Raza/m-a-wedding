import { describe, expect, it } from 'vitest';
import { wedding, type WeddingEvent } from '@/config/wedding';
import { eventEnd, eventStart, formatTimeEn } from './time';
import { guestEvents, guestGrooms, toGuest, type Guest } from './guests';

const at = (hhmm: string) => new Date(`2027-02-20T${hhmm}:00+05:00`);

describe('formatTimeEn', () => {
  it('Pakistan time, 12 ghante, AM/PM', () => {
    expect(formatTimeEn(at('20:00'))).toBe('8:00 PM');
    expect(formatTimeEn(at('18:30'))).toBe('6:30 PM');
    expect(formatTimeEn(at('12:00'))).toBe('12:00 PM');
    expect(formatTimeEn(at('00:05'))).toBe('12:05 AM');
  });
});

describe('eventEnd', () => {
  it('aadhi raat ke baad khatam ho to agla din', () => {
    // config `as const` hai, is liye waqt badalne ke liye unknown se cast
    const e = { ...wedding.events[0], time: '20:00', endTime: '01:00' } as unknown as WeddingEvent;
    expect(eventEnd(e).getTime() - eventStart(e).getTime()).toBe(5 * 3_600_000);
  });
});

describe('guest', () => {
  const guest: Guest = { name: 'x', slug: 'x-123', familyCount: 2, grooms: ['azhan', 'mazhar'], eventKeys: ['walima', 'mehndi'] };

  it('sirf us ke events, tareekh ke hisab se', () => {
    expect(guestEvents(guest).map((e) => e.key)).toEqual(['mehndi', 'walima']);
  });

  it('dulhe config ki tarteeb mein', () => {
    expect(guestGrooms(guest).map((g) => g.en)).toEqual(['Mazhar', 'Azhar']);
  });
});

describe('toGuest', () => {
  it('DB ki anjaan keys chhod deta hai', () => {
    const g = toGuest({ name: 'x', slug: 'x-123', familyCount: 2, grooms: ['azhan', 'zzz'], eventKeys: ['old', 'walima'] });
    expect(g.grooms).toEqual(['azhan']);
    expect(g.eventKeys).toEqual(['walima']);
  });
});
