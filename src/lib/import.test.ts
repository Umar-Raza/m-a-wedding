import { describe, expect, it } from 'vitest';
import { parseCsv, toCsv, unescapeCell } from './csv';
import { guestsToCsv, parseGuestCsv, sampleCsv } from './guest-import';
import { ogImage } from './og';
import { parseGuestForm } from './guest-form';

describe('csv', () => {
  it('quotes, comma aur nayi line', () => {
    expect(parseCsv('a,b\r\n"x, y","say ""hi"""\n"line1\nline2",\n')).toEqual([
      ['a', 'b'],
      ['x, y', 'say "hi"'],
      ['line1\nline2', ''],
    ]);
  });

  it('BOM hatata hai, ";" aur tab bhi', () => {
    expect(parseCsv('\uFEFFname;family\nاحمد;2')).toEqual([['name', 'family'], ['احمد', '2']]);
    expect(parseCsv('name\tfamily\nx\t3')).toEqual([['name', 'family'], ['x', '3']]);
  });

  it('likh kar wapas parhne par wahi', () => {
    const rows = [['جناب احمد', 'a,b', 'say "x"', '+923001234567', '=SUM(A1)']];
    const back = parseCsv(toCsv(rows)).map((r) => r.map(unescapeCell));
    expect(back).toEqual(rows);
    expect(toCsv([['=1+1']])).toContain("'=1+1"); // Excel formula nahi chalayega
  });
});

describe('guest csv import', () => {
  const header = 'name,link_name,family,groom,events,phone,note\n';

  it('namoona file bina ghalti', () => {
    const r = parseGuestCsv(sampleCsv());
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.rows.map((x) => x.errors)).toEqual([[], [], []]);
    expect(r.rows[0].data).toMatchObject({ familyCount: 4, grooms: ['mazhar'], eventKeys: ['mehndi', 'baraat', 'walima'], phone: '03001234567' });
    expect(r.rows[1].data).toMatchObject({ grooms: ['mazhar', 'azhan'], eventKeys: ['baraat', 'walima'], phone: null });
    expect(r.rows[1].slugBase).toBe('fatima');
    expect(r.rows[2].data).toMatchObject({ familyCount: 0, grooms: ['azhan'], eventKeys: ['walima'] }); // poori family
  });

  it('poori family: form aur CSV', () => {
    const f = new FormData();
    f.set('name', 'x');
    f.set('familyCount', 'abc'); // ginti ghalat ho to bhi farq nahi
    f.set('fullFamily', '1');
    f.append('grooms', 'mazhar');
    f.append('eventKeys', 'walima');
    expect(parseGuestForm(f, false)).toMatchObject({ ok: true, data: { familyCount: 0 } });
    f.delete('fullFamily');
    expect(parseGuestForm(f, false)).toMatchObject({ ok: false, errors: { familyCount: expect.stringContaining('Poori family') } });

    const r = parseGuestCsv(header + 'a,a,Full Family,mazhar,all,,\nb,b,پوری فیملی,mazhar,all,,\nc,c,0,mazhar,all,,\n');
    expect(r.ok && r.rows.map((x) => x.data?.familyCount ?? x.errors.length)).toEqual([0, 0, 1]); // "0" likhna ghalti
    const csv = guestsToCsv('https://x.app', [{ name: 'a', slug: 'a-123', familyCount: 0, grooms: ['mazhar'], eventKeys: ['walima'], phone: null, note: null, createdAt: new Date() }]);
    expect(csv).toContain(',full,');
    const back = parseGuestCsv(csv);
    expect(back.ok && back.rows[0].data?.familyCount).toBe(0);
  });

  it('dulhe aur events ke kai tareeqe', () => {
    const r = parseGuestCsv(header + 'x,x,,Mazhar Hussain and Azhar Hussain,Mehndi / Walima,,\ny,y,1,اظہر,ولیمہ,,\n');
    expect(r.ok && r.rows.map((x) => [x.data?.grooms, x.data?.eventKeys])).toEqual([
      [['mazhar', 'azhan'], ['mehndi', 'walima']],
      [['azhan'], ['walima']],
    ]);
  });

  it('har row ki ghalti alag', () => {
    const r = parseGuestCsv(header + ',ahmed,2,mazhar,all,,\nاحمد,احمد,0,bilal,party,12,\n');
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.rows[0].errors).toHaveLength(1); // naam nahi
    expect(r.rows[0].data).toBeNull();
    const e = r.rows[1].errors.join(' | ');
    expect(e).toContain('Dulha samajh nahi aaya: "bilal"');
    expect(e).toContain('Event samajh nahi aaya: "party"');
    expect(e).toContain('Link'); // link_name angrezi mein nahi
    expect(e).toContain('Afraad');
    expect(e).toContain('Number');
    expect(e).not.toContain('Kam se kam'); // "samajh nahi aaya" kaafi hai
  });

  it('Excel ka khaya hua 0 wapas', () => {
    const r = parseGuestCsv(header + 'x,x,1,mazhar,all,3001234567,\n');
    expect(r.ok && r.rows[0].data?.phone).toBe('03001234567');
  });

  it('zaroori column na hon to saaf batata hai', () => {
    const r = parseGuestCsv('naam,family\nx,1\n');
    expect(r).toEqual({ ok: false, error: expect.stringContaining('groom, events, link_name') });
    expect(parseGuestCsv('name\n')).toMatchObject({ ok: false });
    expect(parseGuestCsv(header + 'ahmed \uFFFD,a,1,mazhar,all,,')).toMatchObject({ ok: false, error: expect.stringContaining('UTF-8') });
  });

  it('export wapas import hota hai, purane link ke saath', () => {
    const csv = guestsToCsv('https://m-a-wedds.vercel.app', [
      { name: 'جناب احمد رضا صاحب', slug: 'ahmed-raza-482', familyCount: 3, grooms: ['azhan'], eventKeys: ['baraat'], phone: '+923001234567', note: 'a, "b"', createdAt: new Date('2026-12-26T10:00:00Z') },
      { name: 'x', slug: 'ahmed-raza-482', familyCount: 1, grooms: ['mazhar'], eventKeys: ['walima'], phone: null, note: null, createdAt: new Date() },
    ]);
    expect(csv).toContain('https://m-a-wedds.vercel.app/ahmed-raza-482');
    const r = parseGuestCsv(csv);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.rows[0]).toMatchObject({
      slug: 'ahmed-raza-482',
      errors: [],
      data: { name: 'جناب احمد رضا صاحب', familyCount: 3, grooms: ['azhan'], eventKeys: ['baraat'], phone: '+923001234567', note: 'a, "b"' },
    });
    expect(r.rows[1].errors[0]).toContain('do dafa');
  });
});

describe('og image', () => {
  it('dulhe ke hisab se tasveer', () => {
    expect(ogImage(['mazhar']).url).toBe('/og/mazhar.jpg');
    expect(ogImage(['azhan']).url).toBe('/og/azhar.jpg');
    expect(ogImage(['mazhar', 'azhan']).url).toBe('/og/both.jpg');
  });
});
