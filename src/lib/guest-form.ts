import { eventKeys, groomKeys, type EventKey, type GroomKey } from '@/config/wedding';
import { cleanSlugBase } from './slug';

/** Admin form ke khane (src/app/admin/GuestForm.tsx) */
export type GuestField = 'name' | 'slugBase' | 'familyCount' | 'grooms' | 'eventKeys' | 'phone' | 'note';

export interface GuestInput {
  name: string;
  familyCount: number;
  grooms: GroomKey[];
  eventKeys: EventKey[];
  phone: string | null;
  note: string | null;
}

export type ParseResult =
  | { ok: true; data: GuestInput; slugBase: string }
  | { ok: false; errors: Partial<Record<GuestField, string>> };

export const FAMILY_MAX = 50;
/**
 * "Poori family": ginti nahi, card par "دعوت برائے پوری فیملی". DB mein `family_count = 0`,
 * taake naya column (aur Neon par migration) na chahiye.
 */
export const FULL_FAMILY = 0;
export const isFullFamily = (familyCount: number) => familyCount === FULL_FAMILY;
const NAME_MAX = 120;
const NOTE_MAX = 300;

const text = (v: FormDataEntryValue | null) => (typeof v === 'string' ? v.trim() : '');

/**
 * Form ka data jaanch kar saaf karta hai. Server Action yahi chalata hai, browser par bharosa nahi.
 * `withSlug`: naya mehmaan (link ka naam chahiye). Edit mein link nahi badalta (DD-04).
 */
export function parseGuestForm(form: FormData, withSlug: boolean): ParseResult {
  const errors: Partial<Record<GuestField, string>> = {};

  const name = text(form.get('name')).replace(/\s+/g, ' ');
  if (!name) errors.name = 'Naam likhein (card par bilkul aise hi aayega).';
  else if (name.length > NAME_MAX) errors.name = `Naam ${NAME_MAX} huroof se chhota rakhein.`;

  let slugBase = '';
  if (withSlug) {
    slugBase = cleanSlugBase(text(form.get('slugBase')));
    if (!slugBase) errors.slugBase = 'Link ke liye angrezi mein chhota naam likhein, misal "ahmed".';
  }

  // "Poori family" chuni ho to ginti nahi dekhte
  const fullFamily = form.get('fullFamily') != null;
  const familyCount = fullFamily ? FULL_FAMILY : Number(text(form.get('familyCount')));
  if (!fullFamily && (!Number.isInteger(familyCount) || familyCount < 1 || familyCount > FAMILY_MAX)) {
    errors.familyCount = `Afraad 1 se ${FAMILY_MAX} tak, ya "Poori family" chunein.`;
  }

  // Sirf config wali keys, aur config ki tarteeb mein
  const pickedGrooms = new Set(form.getAll('grooms'));
  const grooms = groomKeys.filter((k) => pickedGrooms.has(k));
  if (!grooms.length) errors.grooms = 'Kis ka mehmaan hai? Kam se kam ek chunein.';

  const pickedEvents = new Set(form.getAll('eventKeys'));
  const events = eventKeys.filter((k) => pickedEvents.has(k));
  if (!events.length) errors.eventKeys = 'Kam se kam ek event chunein.';

  const phoneRaw = text(form.get('phone'));
  const phone = phoneRaw ? phoneRaw.replace(/[^\d+]/g, '') : '';
  if (phoneRaw && !/^\+?\d{10,15}$/.test(phone)) errors.phone = 'Number sahi nahi lagta, misal 0300 1234567.';

  const note = text(form.get('note'));
  if (note.length > NOTE_MAX) errors.note = `Note ${NOTE_MAX} huroof se chhota rakhein.`;

  if (Object.keys(errors).length) return { ok: false, errors };
  return {
    ok: true,
    slugBase,
    data: { name, familyCount, grooms, eventKeys: events, phone: phone || null, note: note || null },
  };
}

/** Ghalti par form dobara inhi values se banta hai, taake client ka likha na mite */
export interface GuestFormValues {
  name: string;
  slugBase: string;
  familyCount: string;
  fullFamily: boolean;
  grooms: string[];
  eventKeys: string[];
  phone: string;
  note: string;
}

export function formValues(form: FormData): GuestFormValues {
  const str = (k: string) => (typeof form.get(k) === 'string' ? (form.get(k) as string) : '');
  const list = (k: string) => form.getAll(k).filter((v): v is string => typeof v === 'string');
  return {
    name: str('name'),
    slugBase: str('slugBase'),
    familyCount: str('familyCount'),
    fullFamily: form.get('fullFamily') != null,
    grooms: list('grooms'),
    eventKeys: list('eventKeys'),
    phone: str('phone'),
    note: str('note'),
  };
}
