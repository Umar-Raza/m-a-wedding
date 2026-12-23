import { describe, expect, it } from 'vitest';
import { cleanSlugBase, isGuestSlug, makeSlug, randomSuffix } from './slug';
import { parseGuestForm } from './guest-form';
import { guestUrl, whatsappLink, whatsappNumber } from './whatsapp';

describe('slug', () => {
  it('link ka naam saaf karta hai', () => {
    expect(cleanSlugBase('Ahmed')).toBe('ahmed');
    expect(cleanSlugBase('  Ahmed Raza ')).toBe('ahmed-raza');
    expect(cleanSlugBase('Bilāl_Khan!!')).toBe('bilal-khan');
    expect(cleanSlugBase('احمد')).toBe('');
    expect(cleanSlugBase('a'.repeat(40))).toHaveLength(24);
    expect(cleanSlugBase('abcdefghijklmnopqrstuvw-xyz')).toBe('abcdefghijklmnopqrstuvw'); // "-" par khatam nahi
  });

  it('hamesha 100-999', () => {
    for (let i = 0; i < 2000; i++) {
      const n = Number(randomSuffix());
      expect(n).toBeGreaterThanOrEqual(100);
      expect(n).toBeLessThanOrEqual(999);
    }
  });

  it('sirf hamare tareeqe ke link maanta hai', () => {
    expect(isGuestSlug(makeSlug('ahmed', '482'))).toBe(true);
    expect(isGuestSlug('ahmed-raza-482')).toBe(true);
    expect(isGuestSlug('ahmed')).toBe(false);
    expect(isGuestSlug('ahmed-48')).toBe(false);
    expect(isGuestSlug('Ahmed-482')).toBe(false);
    expect(isGuestSlug('sw.js')).toBe(false);
    expect(isGuestSlug('__placeholder__')).toBe(false);
    expect(isGuestSlug(`${'a'.repeat(40)}-482`)).toBe(false);
  });
});

function form(fields: Record<string, string | string[]>) {
  const f = new FormData();
  for (const [k, v] of Object.entries(fields)) for (const x of [v].flat()) f.append(k, x);
  return f;
}

describe('parseGuestForm', () => {
  const good = {
    name: '  جناب احمد   رضا صاحب ',
    slugBase: 'Ahmed',
    familyCount: '5',
    grooms: ['azhan', 'mazhar'],
    eventKeys: ['walima', 'mehndi', 'nope'],
    phone: '0300-123 4567',
    note: '',
  };

  it('saaf data deta hai, config ki tarteeb mein', () => {
    const r = parseGuestForm(form(good), true);
    expect(r).toEqual({
      ok: true,
      slugBase: 'ahmed',
      data: {
        name: 'جناب احمد رضا صاحب',
        familyCount: 5,
        grooms: ['mazhar', 'azhan'],
        eventKeys: ['mehndi', 'walima'],
        phone: '03001234567',
        note: null,
      },
    });
  });

  it('ghaltiyan har khane par', () => {
    const r = parseGuestForm(form({ name: ' ', slugBase: 'احمد', familyCount: '0', phone: '12' }), true);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(Object.keys(r.errors).sort()).toEqual(['eventKeys', 'familyCount', 'grooms', 'name', 'phone', 'slugBase']);
  });

  it('edit mein link ka naam nahi maangta', () => {
    const rest: Record<string, string | string[]> = { ...good };
    delete rest.slugBase;
    expect(parseGuestForm(form(rest), false).ok).toBe(true);
  });
});

describe('whatsapp', () => {
  it('number mulk ke code ke saath', () => {
    expect(whatsappNumber('0300-1234567')).toBe('923001234567');
    expect(whatsappNumber('+92 300 1234567')).toBe('923001234567');
    expect(whatsappNumber('00447700900123')).toBe('447700900123');
    expect(whatsappNumber('')).toBeNull();
    expect(whatsappNumber('123')).toBeNull();
  });

  it('number na ho to contact WhatsApp chunwata hai', () => {
    expect(whatsappLink(null, 'a b')).toBe('https://wa.me/?text=a%20b');
    expect(whatsappLink('03001234567', 'x')).toBe('https://wa.me/923001234567?text=x');
  });

  it('site ke aakhir ka / nahi dohrata', () => {
    expect(guestUrl('https://x.com/', 'ahmed-482')).toBe('https://x.com/ahmed-482');
  });
});
