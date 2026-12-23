import { eventKeys, groomKeys, wedding, type EventKey, type GroomKey, type WeddingEvent } from '@/config/wedding';
import { eventStart } from './time';

/** Card ko mehmaan ka itna hi pata hota hai. DB se src/db/queries.ts `getGuest` laata hai. */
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

/** DB ki row se card ka mehmaan. DB mein koi purani/ghalat key ho (misal event config se hata diya) to chhod di jati hai. */
export function toGuest(row: { name: string; slug: string; familyCount: number; grooms: string[]; eventKeys: string[] }): Guest {
  return {
    name: row.name,
    slug: row.slug,
    familyCount: row.familyCount,
    grooms: groomKeys.filter((k) => row.grooms.includes(k)),
    eventKeys: eventKeys.filter((k) => row.eventKeys.includes(k)),
  };
}

/** Mehmaan ke events, config ki tarteeb mein nahi balke tareekh ke hisab se */
export function guestEvents(guest: Guest): WeddingEvent[] {
  return wedding.events
    .filter((e) => guest.eventKeys.includes(e.key))
    .sort((a, b) => eventStart(a).getTime() - eventStart(b).getTime());
}

/** Mehmaan jis bhai (ya dono) ka hai, un ke naam config ki tarteeb mein */
export function guestGrooms(guest: Guest) {
  return groomKeys.filter((k) => guest.grooms.includes(k)).map((k) => wedding.grooms[k]);
}
