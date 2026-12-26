import { groomKeys, wedding, type EventKey, type GroomKey } from '@/config/wedding';
import { parseCsv, toCsv, unescapeCell } from './csv';
import { isFullFamily, parseGuestForm, type GuestInput } from './guest-form';
import { guestUrl } from './whatsapp';
import { isGuestSlug, SLUG_DIGITS } from './slug';

/*
 * CSV import/export (plan §5: /admin/import, /admin/export).
 * Export wali file hi import ho sakti hai (backup wapas lana): `slug` wale mehmaan apne purane link ke saath aate hain.
 * Har row usi `parseGuestForm` se jaanchi jati hai jo admin form chalata hai, is liye qaide ek hi jagah hain.
 */

export const IMPORT_MAX_ROWS = 1000;
export const IMPORT_MAX_BYTES = 1_000_000;

/** Export ke column, isi tarteeb mein. Import inhi naamon (aur neeche ke aliases) ko pehchanta hai. */
export const CSV_COLUMNS = ['name', 'link_name', 'family', 'groom', 'events', 'phone', 'note', 'slug', 'link', 'created_at'] as const;
type Column = 'name' | 'link_name' | 'family' | 'groom' | 'events' | 'phone' | 'note' | 'slug';

const HEADER_ALIASES: Record<Column, string[]> = {
  name: ['name', 'naam', 'نام', 'guest', 'guest_name'],
  link_name: ['link_name', 'linkname', 'short_name', 'english_name', 'slug_base'],
  family: ['family', 'family_count', 'afraad', 'members', 'count', 'persons'],
  groom: ['groom', 'grooms', 'dulha', 'dulhe'],
  events: ['events', 'event', 'taqreeb', 'functions'],
  phone: ['phone', 'number', 'mobile', 'whatsapp', 'phone_number'],
  note: ['note', 'notes', 'remarks'],
  slug: ['slug'],
};

const headerKey = (h: string) => h.trim().toLowerCase().replace(/[\s-]+/g, '_');

/** Dulhe ke liye kya kya likha ja sakta hai. Key `azhan` purani hai (wedding.ts dekhein). */
const GROOM_WORDS: Record<string, GroomKey[]> = {
  mazhar: ['mazhar'],
  مظہر: ['mazhar'],
  azhar: ['azhan'],
  azhan: ['azhan'],
  اظہر: ['azhan'],
  both: [...groomKeys],
  dono: [...groomKeys],
  دونوں: [...groomKeys],
  all: [...groomKeys],
};
/** Bhar-ti ke lafz jo chhor diye jate hain: "Mazhar Hussain and Azhar Hussain" */
const FILLER = new Set(['hussain', 'husain', 'hussein', 'حسین', 'and', 'aur', 'اور', 'و', '&']);

const EVENT_WORDS: Record<string, EventKey[]> = {
  ...Object.fromEntries(wedding.events.flatMap((e) => [[e.key, [e.key]], [e.en.toLowerCase(), [e.key]], [e.title, [e.key]]])),
  mehendi: ['mehndi'],
  mehandi: ['mehndi'],
  barat: ['baraat'],
  waleema: ['walima'],
  valima: ['walima'],
  all: wedding.events.map((e) => e.key),
  sab: wedding.events.map((e) => e.key),
  سب: wedding.events.map((e) => e.key),
  تمام: wedding.events.map((e) => e.key),
};

const words = (s: string) =>
  s
    .toLowerCase()
    .split(/[\s,;|/+&،]+/)
    .filter((w) => w && !FILLER.has(w));

function pick<K extends string>(value: string, table: Record<string, K[]>): { keys: Set<K>; unknown: string[] } {
  const keys = new Set<K>();
  const unknown: string[] = [];
  for (const w of words(value)) {
    const found = table[w];
    if (found) found.forEach((k) => keys.add(k));
    else unknown.push(w);
  }
  return { keys, unknown };
}

/** "Poori family" ke liye family column mein ye bhi chalta hai */
const FULL_FAMILY_WORDS = new Set(['full', 'full family', 'family', 'poori', 'poori family', 'puri family', 'all', 'پوری', 'پوری فیملی', 'اہلِ خانہ', 'اہل خانہ']);

/** Excel "03001234567" ko number samajh kar shuru ka 0 kha jata hai: "3001234567" */
function fixPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  return digits.length === 10 && digits.startsWith('3') && !raw.trim().startsWith('+') ? `0${digits}` : raw;
}

export interface ImportRow {
  /** File mein line number (header 1 hai), ghalti batane ke liye */
  line: number;
  name: string;
  /** Pehle se tay link (backup se), warna null: naya link `slugBase` se banega */
  slug: string | null;
  slugBase: string;
  data: GuestInput | null;
  errors: string[];
}

export type ParsedImport = { ok: true; rows: ImportRow[] } | { ok: false; error: string };

export function parseGuestCsv(text: string): ParsedImport {
  if (text.length > IMPORT_MAX_BYTES) return { ok: false, error: 'File bohat bari hai (1 MB se zyada).' };
  if (text.includes('\uFFFD')) {
    return { ok: false, error: 'File UTF-8 mein nahi. Excel mein "Save As" > "CSV UTF-8 (Comma delimited)" chunein.' };
  }

  const table = parseCsv(text).filter((r) => r.some((c) => c.trim()));
  if (table.length < 2) return { ok: false, error: 'File mein header ke baad koi mehmaan nahi.' };
  if (table.length - 1 > IMPORT_MAX_ROWS) return { ok: false, error: `Ek dafa mein ${IMPORT_MAX_ROWS} mehmaan tak.` };

  // Header ki har line ka index
  const header = table[0].map(headerKey);
  const col = {} as Record<Column, number>;
  for (const [c, aliases] of Object.entries(HEADER_ALIASES) as [Column, string[]][]) col[c] = header.findIndex((h) => aliases.includes(h));
  const missing: string[] = (['name', 'groom', 'events'] as const).filter((c) => col[c] < 0);
  if (col.link_name < 0 && col.slug < 0) missing.push('link_name');
  if (missing.length) return { ok: false, error: `Ye column nahi mile: ${missing.join(', ')}. Namoona file dekhein.` };

  const seenSlugs = new Set<string>();
  const rows = table.slice(1).map((cells, i): ImportRow => {
    const get = (c: Column) => (col[c] >= 0 ? unescapeCell((cells[col[c]] ?? '').trim()) : '');
    const errors: string[] = [];

    let slug: string | null = get('slug').toLowerCase() || null;
    if (slug && !isGuestSlug(slug)) {
      errors.push(`slug "${slug}" sahi nahi (misal ahmed-482). Naye mehmaan ke liye slug khaali chhor kar link_name likhein.`);
      slug = null;
    } else if (slug && seenSlugs.has(slug)) {
      errors.push(`slug "${slug}" file mein do dafa hai.`);
    }
    if (slug) seenSlugs.add(slug);

    const grooms = pick(get('groom'), GROOM_WORDS);
    if (grooms.unknown.length) errors.push(`Dulha samajh nahi aaya: "${grooms.unknown.join(' ')}" (mazhar, azhar ya both likhein).`);
    const events = pick(get('events'), EVENT_WORDS);
    if (events.unknown.length) errors.push(`Event samajh nahi aaya: "${events.unknown.join(' ')}" (mehndi, baraat, walima ya all).`);

    const form = new FormData();
    form.set('name', get('name'));
    // Backup wale mehmaan ka link pehle se hai; link_name sirf jaanch ke liye uske slug se
    form.set('slugBase', slug ? slug.slice(0, -(SLUG_DIGITS + 1)) : get('link_name'));
    const family = get('family');
    if (FULL_FAMILY_WORDS.has(family.toLowerCase().replace(/\s+/g, ' '))) form.set('fullFamily', '1');
    else form.set('familyCount', family || '1');
    grooms.keys.forEach((k) => form.append('grooms', k));
    events.keys.forEach((k) => form.append('eventKeys', k));
    form.set('phone', fixPhone(get('phone')));
    form.set('note', get('note'));

    const parsed = parseGuestForm(form, true);
    if (!parsed.ok) {
      // Dulha/event ka "samajh nahi aaya" pehle aa chuka ho to "kam se kam ek chunein" dobara nahi
      if (grooms.unknown.length) delete parsed.errors.grooms;
      if (events.unknown.length) delete parsed.errors.eventKeys;
      errors.push(...Object.values(parsed.errors));
    }
    return {
      line: i + 2,
      name: get('name'),
      slug,
      slugBase: parsed.ok ? parsed.slugBase : '',
      data: parsed.ok && !errors.length ? parsed.data : null,
      errors,
    };
  });
  return { ok: true, rows };
}

/** Admin list ki export (backup). Wapas import ho sakti hai. */
export function guestsToCsv(
  siteUrl: string,
  guests: { name: string; slug: string; familyCount: number; grooms: string[]; eventKeys: string[]; phone: string | null; note: string | null; createdAt: Date }[],
): string {
  const groomName = (k: string) => (wedding.grooms[k as GroomKey]?.en ?? k).toLowerCase();
  const eventName = (k: string) => wedding.events.find((e) => e.key === k)?.en.toLowerCase() ?? k;
  return toCsv([
    [...CSV_COLUMNS],
    ...guests.map((g) => [
      g.name,
      g.slug.slice(0, -(SLUG_DIGITS + 1)),
      isFullFamily(g.familyCount) ? 'full' : g.familyCount,
      g.grooms.map(groomName).join(', '),
      g.eventKeys.map(eventName).join(', '),
      g.phone,
      g.note,
      g.slug,
      guestUrl(siteUrl, g.slug),
      g.createdAt.toISOString(),
    ]),
  ]);
}

/** Import page ka namoona: do mehmaan */
export function sampleCsv(): string {
  return toCsv([
    ['name', 'link_name', 'family', 'groom', 'events', 'phone', 'note'],
    ['جناب احمد رضا صاحب', 'ahmed-raza', 4, 'mazhar', 'all', '0300 1234567', 'chacha'],
    ['محترمہ فاطمہ بی بی', 'fatima', 2, 'both', 'baraat, walima', '', ''],
    ['جناب بلال صاحب', 'bilal', 'full', 'azhar', 'walima', '', 'poori family'],
  ]);
}
