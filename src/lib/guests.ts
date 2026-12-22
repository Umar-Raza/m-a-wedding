import { wedding, type EventKey, type GroomKey, type WeddingEvent } from '@/config/wedding';
import { eventStart } from './time';

/** Ek mehmaan. Phase 2 mein ye Drizzle ki `guests` table se aayega (plan.md §4). */
export interface Guest {
  /** Card par aise hi likha jayega, misal "جناب احمد رضا صاحب" */
  name: string;
  /** Link: admin ka likha chhota naam + 3 random hindse, misal "ahmed-482" (DD-04) */
  slug: string;
  familyCount: number;
  /** Kis bhai ka mehmaan: ek ya dono (DD-13) */
  grooms: GroomKey[];
  eventKeys: EventKey[];
}

/**
 * PHASE 1: fake mehmaan, sirf card check karne ke liye (plan.md §9 ke teen case).
 * Phase 2 mein ye file DB se padhegi, baaqi card waisa hi rahega.
 */
const fakeGuests: Guest[] = [
  { name: 'جناب احمد رضا صاحب', slug: 'ahmed-482', familyCount: 5, grooms: ['mazhar', 'azhan'], eventKeys: ['mehndi', 'baraat', 'walima'] },
  { name: 'جناب بلال خان صاحب', slug: 'bilal-317', familyCount: 1, grooms: ['mazhar'], eventKeys: ['walima'] },
  { name: 'محترمہ ثمینہ بیگم', slug: 'samina-905', familyCount: 8, grooms: ['azhan'], eventKeys: ['baraat', 'walima'] },
];

export async function getGuest(slug: string): Promise<Guest | null> {
  return fakeGuests.find((g) => g.slug === slug) ?? null;
}

export async function getSampleSlugs(): Promise<string[]> {
  return fakeGuests.map((g) => g.slug);
}

/** Mehmaan ke events, config ki tarteeb mein nahi balke tareekh ke hisab se */
export function guestEvents(guest: Guest): WeddingEvent[] {
  return wedding.events
    .filter((e) => guest.eventKeys.includes(e.key))
    .sort((a, b) => eventStart(a).getTime() - eventStart(b).getTime());
}

/** Mehmaan jis bhai (ya dono) ka hai, un ke naam config ki tarteeb mein */
export function guestGrooms(guest: Guest) {
  return (Object.keys(wedding.grooms) as GroomKey[]).filter((k) => guest.grooms.includes(k)).map((k) => wedding.grooms[k]);
}
