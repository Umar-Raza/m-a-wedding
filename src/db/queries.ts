import 'server-only';
import { asc, desc, eq } from 'drizzle-orm';
import { cacheLife, cacheTag } from 'next/cache';
import { requireAdmin } from '@/lib/auth';
import type { GuestInput } from '@/lib/guest-form';
import { toGuest, type Guest } from '@/lib/guests';
import { isGuestSlug, makeSlug } from '@/lib/slug';
import { getDb } from './index';
import { guests, type GuestRow } from './schema';

/** Har mehmaan ke card ka cache tag (DD-07). Admin save/delete par `updateTag(guestTag(slug))`. */
export const guestTag = (slug: string) => `guest:${slug}`;

/* ------------------------------ Card (mehmaan) ------------------------------ */

/**
 * Mehmaan ka card. Ghalat shakal ka link DB tak jata hi nahi.
 * Phone aur note card par kabhi nahi jate (DD-09), is liye sirf card ke khane.
 */
export async function getGuest(slug: string): Promise<Guest | null> {
  if (!isGuestSlug(slug)) return null;
  return loadGuest(slug);
}

async function loadGuest(slug: string): Promise<Guest | null> {
  'use cache';
  cacheTag(guestTag(slug));
  // Admin ke edit par tag foran saaf hota hai, is liye khud se purana hone ki zaroorat nahi
  cacheLife('max');
  const db = await getDb();
  const [row] = await db
    .select({ name: guests.name, slug: guests.slug, familyCount: guests.familyCount, grooms: guests.grooms, eventKeys: guests.eventKeys })
    .from(guests)
    .where(eq(guests.slug, slug))
    .limit(1);
  return row ? toGuest(row) : null;
}

/* ------------------------------ Admin ------------------------------ */
// Har function khud login check karta hai (Data Access Layer), chahe page ya action ne pehle kiya ho.

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function listGuests(): Promise<GuestRow[]> {
  await requireAdmin();
  const db = await getDb();
  return db.select().from(guests).orderBy(desc(guests.createdAt), asc(guests.name));
}

export async function getGuestById(id: string): Promise<GuestRow | null> {
  await requireAdmin();
  if (!UUID_RE.test(id)) return null;
  const db = await getDb();
  const [row] = await db.select().from(guests).where(eq(guests.id, id)).limit(1);
  return row ?? null;
}

const SLUG_TRIES = 25;

/** Naya mehmaan. Link: naam + random hindse; pehle se ho to dusra number (DD-04). Null: is naam ke number khatam. */
export async function insertGuest(input: GuestInput, slugBase: string): Promise<string | null> {
  await requireAdmin();
  const db = await getDb();
  for (let i = 0; i < SLUG_TRIES; i++) {
    const [row] = await db
      .insert(guests)
      .values({ ...input, slug: makeSlug(slugBase) })
      .onConflictDoNothing({ target: guests.slug })
      .returning({ slug: guests.slug });
    if (row) return row.slug;
  }
  return null;
}

/** Link (slug) kabhi nahi badalta, sirf baaqi khane. Wapsi: mehmaan ka slug, ya null agar mila nahi. */
export async function updateGuestRow(id: string, input: GuestInput): Promise<string | null> {
  await requireAdmin();
  if (!UUID_RE.test(id)) return null;
  const db = await getDb();
  const [row] = await db.update(guests).set(input).where(eq(guests.id, id)).returning({ slug: guests.slug });
  return row?.slug ?? null;
}

export async function deleteGuestRow(id: string): Promise<string | null> {
  await requireAdmin();
  if (!UUID_RE.test(id)) return null;
  const db = await getDb();
  const [row] = await db.delete(guests).where(eq(guests.id, id)).returning({ slug: guests.slug });
  return row?.slug ?? null;
}
