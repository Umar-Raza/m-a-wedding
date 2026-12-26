# Project Plan: M&A Wedding (har mehmaan ka apna card)

> **Status:** 2026-12-26 · Phase 0, 1 aur 2 mukammal, live (Vercel + Neon). Phase 3: WhatsApp preview aur CSV import/export ban gaye. Baaqi: asli Android/iPhone aur WhatsApp par test.
>
> **Client ke faisle (2026-12-22):** do bhaiyon **Mazhar** aur **Azhar** ki shadi ("M & A"). Card par sirf dulhe ka naam. Saare events saanjhe. Har mehmaan Mazhar, Azhar ya dono ka (DD-13). Link `/ahmed-482` (DD-04). Card Urdu mein (DD-14).
> **Related:** [DESIGN-DECISIONS.md](DESIGN-DECISIONS.md) · [OPERATIONS.md](OPERATIONS.md)
> **Pichla project:** `D:\Mubashar wedding card` (Astro, ek hi card sab ke liye). Design wahin se aayega.

## 1. Maqsad

Pichle project mein sab mehmaanon ko ek hi link jata tha. Is dafa har mehmaan ka **apna link** hoga. Link kholne par card usi mehmaan ke liye bana hua nazar aaye.

### Client ki 4 shartein aur un ka hal

| # | Shart | Hal |
|---|---|---|
| 1 | Jise invite karein us ka naam card par ho | Lifafe aur dawat mein mehmaan ka naam, misal "جناب احمد رضا صاحب و اہلِ خانہ" ("و اہلِ خانہ" sirf 1 se zyada afraad par) |
| 2 | Kitne family members invite hain | Card par ek saaf line: "دعوت برائے 5 افراد". Admin har mehmaan ke liye number daalega |
| 3 | Kin kin events mein invite hai | Admin mehmaan ke liye events chunega (Mehndi, Baraat, Walima…). Card par sirf wahi events, countdown aur calendar bhi sirf unhi ke |
| 4 | Link (domain) mein mehmaan ka naam ho | URL: `<site>/ahmed-482`. Admin link ke liye chhota naam likhta hai, system 3 random hindse lagata hai (DD-04) |

**Natija:** ye ab static site nahi. Mehmaanon ki list kahin save karni hai aur client ko use badalne ka tareeqa chahiye. Is liye Next.js full stack, free database aur ek chhota admin panel.

## 2. v1 ka scope

| Shaamil hai | Shaamil nahi (baad mein, agar client maange) |
|---|---|
| Har mehmaan ka apna card aur link | RSVP / "Will attend" (DD-11) |
| Admin panel: mehmaan add, edit, delete | Mehmaan ka login |
| Mehmaan ke events aur family count | Kai shadiyon ke liye ek hi system (SaaS) |
| Admin se link copy aur WhatsApp par bhejne ka button | Card kab khola gaya, is ki tracking (Phase 4, optional) |
| Bulk CSV import (sau do sau naam ek saath) | Photo gallery |
| Har mehmaan ka apna WhatsApp preview (naam ke saath) | Background music (pichle client ne hatwa diya tha) |

## 3. Tech stack

| Kaam | Tool | Faisla |
|---|---|---|
| Framework | Next.js (App Router) + TypeScript | DD-01 |
| Styling | Tailwind CSS v4. shadcn/ui **sirf admin panel** mein | DD-01, DD-10 |
| Animations | GSAP + `@gsap/react` (`useGSAP`) | DD-10 |
| Database | **Neon Postgres (free plan)** + Drizzle ORM | DD-02 |
| Hosting | Vercel (Hobby) | DD-03 |
| Admin login | Ek password (env var) + signed cookie (`jose`) | DD-06 |
| WhatsApp preview | Har mehmaan ka title; Urdu tasveer pehle se bani (`tools/make-og.mjs`) | DD-08 |
| Fonts | `next/font/local`: pichle project wali woff2 files | DD-10 |

## 4. Data model

Events code mein rehte hain (DD-05), mehmaan database mein.

**Shadi ki details:** `src/config/wedding.ts` (ban chuki hai; "PLACEHOLDER" wali cheezein client se aani hain):

```ts
export const wedding = {
  grooms: { mazhar: { name: 'مظہر حسین', en: 'Mazhar' }, azhan: { name: 'اظہر حسین', en: 'Azhar' } }, // key `azhan` purani, na badlein
  host: '…',
  invite: { before: 'اپنے پیارے {beta}', after: '…' }, // {beta} = بیٹے / بیٹوں
  events: [
    { key: 'mehndi', title: 'مہندی', date: '2027-..-..', time: '19:00', endTime: '23:00', meal: 'عشائیہ', venue: '…', address: '…', mapUrl: '' },
    { key: 'baraat', title: 'بارات', … },
    { key: 'walima', title: 'ولیمہ', … },
  ],
  contact: { phones: ['…'] },
} as const;
export type EventKey = (typeof wedding.events)[number]['key'];
```

**Database:** ek hi table (Drizzle):

```ts
export const guests = pgTable('guests', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),                 // "جناب احمد رضا صاحب": card par bilkul aise hi
  slug: text('slug').notNull().unique(),        // "ahmed-482": ek baar bana, phir kabhi nahi badlega
  familyCount: integer('family_count').notNull().default(1),
  grooms: text('grooms').array().notNull(),     // ['mazhar'], ['azhan'] ya dono (DD-13)
  eventKeys: text('event_keys').array().notNull(), // ['baraat','walima']
  phone: text('phone'),                         // optional, WhatsApp par bhejne ke liye
  note: text('note'),                           // sirf admin ke liye, misal "dulhan ki khala"
  createdAt: timestamp('created_at').defaultNow().notNull(),
  openedAt: timestamp('opened_at'),             // Phase 4, optional
});
```

Ek mehmaan ki row ~200 bytes hai. 1,000 mehmaan bhi 1 MB se kam hain, free plan ka 1 GB kaafi se zyada hai.

## 5. Routes

| Route | Kaun dekhta hai | Kaam |
|---|---|---|
| `/` | Koi bhi | Sada page: "Ye dawat naam se bheji gayi hai, apna link kholein". Mehmaanon ki list kabhi nahi dikhayega |
| `/[slug]` | Mehmaan | Us ka card. Slug na mile to shaistagi wala 404 |
| `/og/*.jpg` | WhatsApp | Preview ki tasveer (pehle se bani, DD-08). Mehmaan ka naam preview ke title mein |
| `/admin/login` | Client / aap | Password |
| `/admin` | Client / aap | Mehmaanon ki list, search, totals, delete, link copy, WhatsApp button |
| `/admin/new` | Client / aap | Naya mehmaan; save ke baad usi waqt WhatsApp/copy |
| `/admin/edit/[id]` | Client / aap | Mehmaan badalna (link nahi badalta) |
| `/admin/import` | Client / aap | CSV upload, pehle preview, phir save |
| `/admin/export` | Client / aap | CSV download (backup) |

Admin ke kaam Server Actions se honge. Alag API ki zaroorat nahi.

## 6. Mehmaan ka card (upar se neeche)

Pichle card ka design wahi hai, zubaan Urdu (DD-14). Ye cheezein mehmaan ke hisab se badalti hain (`src/components/card/`):

1. **Lifafa:** upar "بخدمت" aur mehmaan ka naam. Andar ke card par dulhe ka naam (ya "مظہر حسین و اظہر حسین"). Mohar par "کھولیں".
2. **Hero:** Bismillah mehrab, ayat aur tarjuma (pichle jaisa).
3. **Dawat:** "بخدمت {naam} و اہلِ خانہ", phir "دعوت برائے 5 افراد". Neeche "اپنے پیارے بیٹے/بیٹوں" aur us mehmaan ke dulhe ka naam (DD-13).
4. **Events:** sirf us mehmaan ke events, tareekh ke hisab se. Har event ek mehrab, ek "لوکیشن دیکھیں" button.
5. **Countdown:** us mehmaan ke **pehle aane wale** event tak ("مہندی میں باقی وقت"). Event browser mein chuna jata hai.
6. **Save the date:** ek "کیلنڈر میں شامل کریں". Sheet mein har event ke liye Google aur Apple. Contact numbers.
7. **Footer:** dua, "منتظرِ نگاہ / اہلِ خانہ …", "Designed & developed by Muhammad Umar ↗".

Testing ke liye link ke aakhir mein `?open` lagane se lifafa skip ho jata hai.

Har section ka sirf ek CTA. Ek hi baat do teen tareeqon se nahi dikhani (DD-10).

## 7. Admin panel (shadcn/ui)

- **List:** naam, members, events (chhote badges), link copy button, WhatsApp button, edit.
- **Upar:** total mehmaan, total afraad, har event ke total afraad (catering ke liye kaam ka hai).
- **Add/Edit form:** naam (Urdu, card par aise hi), **link ka naam** (angrezi, misal "ahmed"; system `-482` jaise 3 hindse lagata hai), family count, kis ka mehmaan (Mazhar / Azhar / dono), events (checkbox), phone (optional), note.
- **WhatsApp button:** `https://wa.me/<phone>?text=<message + link>`. Phone na ho to `wa.me/?text=` khulega aur client khud contact chunega.
- **Naam badalne par slug nahi badlega,** kyunke link bheja ja chuka ho sakta hai.
- Mobile par bhi chale, kyunke client zyada tar phone se kaam karega.

## 8. Phases

### Phase 0: Setup
- [x] Client se sawalon ke jawab (Section 10): naam, URL, zubaan. Tareekh/venue abhi baaqi
- [x] Folder ka naam `&` ke baghair: ab `D:\MA wedding` (OPERATIONS §6)
- [x] `create-next-app` (Next 16.5, `cacheComponents`), Tailwind v4, Drizzle, `@neondatabase/serverless`, `jose`, GSAP, Vitest
- [x] shadcn init: Phase 2 mein kiya, us ka CSS sirf admin par (DD-01)
- [ ] Vercel project + Neon (Vercel Marketplace se), env vars: aap ke account se, DD-03 ka faisla pehle
- [x] `src/config/wedding.ts` placeholders ke saath

### Phase 1: Card (static data par)
- [x] Astro components React mein: `patterns.tsx`, `Envelope`, `Hero`, `Dawat` (pehle `Couple`), `Events`, `Countdown`, `SaveDate` + `CalendarSheet`, `Footer`, `CardMotion`
- [x] Fonts `next/font/local` se, GSAP animations `useGSAP` se
- [x] 3 fake mehmaan (`src/lib/guests.ts`) se `/[slug]` page
- [x] 320, 360, 390, 430 aur 1280 par check (Playwright screenshots, koi cheez bahar nahi)
- [x] `/` aur 404 page, `noindex` + `robots.txt` (Phase 3 se pehle hi, DD-09)

### Phase 2: Database aur admin
- [x] Drizzle schema (`grooms` column samet), pehli migration `drizzle/0000_init.sql`. Local par PGlite khud lagata hai, Neon par `npm run db:migrate`
- [x] `getGuest` DB se (`src/db/queries.ts`), `'use cache'` + `cacheTag('guest:<slug>')` + `cacheLife('max')` (DD-07). Card ke components nahi badle; fake mehmaan hata diye
- [x] shadcn init, sirf `/admin` ke liye
- [x] Admin login (`proxy.ts` + har action/query mein `requireAdmin`), list + totals + search, add/edit/delete, link copy, WhatsApp button
- [x] Slug: admin ka likha naam saaf karna + 3 random hindse, takrao par dobara (`onConflictDoNothing`) + tests
- [x] Verification (§9) 2-5 local production build par: Playwright se 26 checks (login, ghalat password, bina login action, add/edit/delete, edit ke baad card par naya naam, delete ke baad 404, card mein phone nahi)
- [x] Neon project (Singapore) + `guests` table migrate (2026-12-23)
- [x] Vercel par deploy (2026-12-25). Baaqi: function region `sin1` aur `NEXT_PUBLIC_SITE_URL` confirm, DD-03 (Hobby ya client ka account) asli launch se pehle

### Phase 3: Share aur polish
- [x] WhatsApp preview (DD-08, 2026-12-26): har mehmaan ka title + Urdu tasveer (dulhe ke hisab se). Baaqi: WhatsApp par asli test
- [x] CSV import/export (2026-12-26): `/admin/import` (preview, phir save; backup wapas purane link ke saath), `/admin/export`
- [ ] Asli Android + iPhone par test

### Phase 4 (optional)
- [ ] `openedAt`: admin mein dikhe ke kis ne card khola
- ~~RSVP~~: nahi banana (faisla 2026-12-23)

## 9. Verification

1. `npm run build` + `npm run lint` bina error.
2. Teen fake mehmaan banayein: ek event wala, teen events wala, family count 1 aur 8. Har link par sirf us ke events aur sahi count.
3. Ghalat slug par 404, `/` par kisi mehmaan ka naam nahi.
4. Admin ke baghair login `/admin` par jaane se login page aaye. Server Actions bhi login ke baghair na chalein.
5. Naam edit karne ke baad purana link wahi rahe aur card par naya naam foran aaye.
6. WhatsApp par link bhej kar preview mein mehmaan ka naam.
7. 320, 360, 390, 430 aur 1280 chaurai par koi cheez bahar na nikle.
8. Neon idle hone ke baad pehla card kitni der mein khulta hai (cold start), naap kar OPERATIONS mein likhein.

## 10. Client se poochna hai

**Jawab mil gaye (2026-12-22):**
- ~~Naam~~: do bhai, Mazhar aur Azhar. Sirf dulhe ka naam, dulhan ka nahi (DD-13).
- ~~Events~~: saare saanjhe. Har mehmaan Mazhar, Azhar ya dono ka.
- ~~Zubaan~~: filhal Urdu, baad mein dekhenge (DD-14). Family count: "دعوت برائے 5 افراد".
- ~~URL~~: admin ka likha chhota naam + 3 random hindse, `/ahmed-482` (DD-04).

**Jawab mil gaye (2026-12-25):**
- ~~Poore naam~~: **مظہر حسین** aur **اظہر حسین** (pehle "Azhan" samjha tha; code ki andar ki key `azhan` hi rakhi, kyunke DB mein mehmaan isi key se save hain).
- ~~Tareekhein~~: مہندی 31 جنوری 2027، بارات 1 فروری، ولیمہ 2 فروری.
- ~~Venue~~:
  - Mehndi: رہائش گاہ، بدر کالونی، گلی نمبر 3، نزد ثانی چوک.
  - Baraat: usi ghar se rawana hogi (card par "رہائش گاہ سے روانگی")، khana عشائیہ.
  - Walima: جنت فارم ہاؤس, "Bari 79 Metro Pul Road Furniture Market Fsd." (card par "بڑی اناسی، میٹرو پل روڈ، فرنیچر مارکیٹ، فیصل آباد").
- ~~Walidain~~: محمد نعیم اور اہلِ خانہ.

**Abhi baaqi:**
1. ~~Waqt aur map link~~ (2026-12-26): Mehndi "Dinner: 8:00 PM", Baraat "Departure: 6:00 PM" (ghar se), Walima "Dinner: 8:00 PM"; ghar aur Jannat Farm House ke Google Maps links. Khatam hone ka waqt (23:30) andaza hai, sirf calendar ke liye.
2. ~~Rabte ke numbers~~: افضال حسین، اظہر حسین (2026-12-26: Mazhar ka number hataya; naam aur number ek line mein). Countdown, "Add to Calendar", "View Location" English mein. (Footer: "محمد نعیم اور اہلِ خانہ"; WhatsApp message: "آپ کے لیے شادی کا دعوت نامہ" — dono ho gaye, 2026-12-25.)
3. ~~Waqt ka tareeqa~~: English "8:00 PM" (2026-12-26).
4. Apna domain chahiye (misal `ma-wedding.com`, ~$10-15 saal)? Ya free `*.vercel.app` kaafi hai?
5. Mehmaan list kaun daalega: client khud (admin panel) ya aap (CSV)?
6. ~~RSVP~~: nahi chahiye (2026-12-23).
7. Tareekh/deadline: shadi kab hai, aur card kab tak bhejna hai?
