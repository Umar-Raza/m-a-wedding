import { integer, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';

/** Mehmaanon ki table (plan.md §4). Events code mein hain (DD-05), yahan sirf un ki keys. */
export const guests = pgTable('guests', {
  id: uuid('id').primaryKey().defaultRandom(),
  /** Card par bilkul aise hi: "جناب احمد رضا صاحب" */
  name: text('name').notNull(),
  /** "ahmed-482": ek baar banta hai, naam badalne par bhi nahi badalta (DD-04) */
  slug: text('slug').notNull().unique(),
  /** Kitne afraad. 0 = "poori family" (ginti nahi, card par "دعوت برائے پوری فیملی"), src/lib/guest-form.ts FULL_FAMILY */
  familyCount: integer('family_count').notNull().default(1),
  /** ['mazhar'], ['azhan'] ya dono (DD-13) */
  grooms: text('grooms').array().notNull(),
  /** ['baraat', 'walima'] */
  eventKeys: text('event_keys').array().notNull(),
  /** Optional, WhatsApp par bhejne ke liye */
  phone: text('phone'),
  /** Sirf admin ke liye, misal "dulhan ki khala" */
  note: text('note'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  /** Phase 4 (optional): card pehli dafa kab khula */
  openedAt: timestamp('opened_at', { withTimezone: true }),
});

export type GuestRow = typeof guests.$inferSelect;
export type NewGuestRow = typeof guests.$inferInsert;
