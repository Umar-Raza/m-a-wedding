# Design Decisions: M&A Wedding

Har faisla ek mukhtasar record hai, jaisa ADR (Architecture Decision Record) hota hai:
- **Faisla:** kya chuna gaya
- **Wajah:** kyun chuna gaya
- **Natija / qeemat:** is ki kya qeemat hai

Naya faisla neeche aakhri number ke baad jor dein. Purana faisla badle to us ka status "Badal diya: DD-xx" kar dein.
**Tajweez** ka matlab hai ke client ya aap ki manzoori baaqi hai.

| # | Faisla | Status |
|---|---|---|
| DD-01 | Next.js App Router + Tailwind v4, shadcn sirf admin mein | Manzoor |
| DD-02 | Database: Neon Postgres free plan + Drizzle | Tajweez |
| DD-03 | Hosting: Vercel | Tajweez |
| DD-04 | Mehmaan ka URL: `/ahmed-482` (chhota naam + 3 random hindse) | Manzoor (client, 2026-12-22) |
| DD-05 | Events code mein, mehmaan DB mein (`event_keys` array) | Manzoor |
| DD-06 | Admin login: ek password + signed cookie | Manzoor |
| DD-07 | Card server par banta hai, cache ke saath | Manzoor |
| DD-08 | Har mehmaan ka apna WhatsApp preview, English mein | Manzoor |
| DD-09 | Privacy: koi public list nahi, `noindex` | Manzoor |
| DD-10 | Design pichle card (Mubashar wedding card) se | Manzoor |
| DD-11 | v1 mein RSVP nahi | Tajweez (client) |
| DD-12 | Code wale folder ke naam mein `&` nahi | Manzoor (ho gaya: `D:\MA wedding`) |
| DD-13 | Do dulhe (Mazhar, Azhar), saanjhe events, mehmaan ek ya dono ka | Manzoor (client) |
| DD-14 | Card Urdu mein, hindse angrezi (Lora) | Manzoor (client: "filhal") |
| DD-15 | `partialPrefetching` band | Manzoor |
| DD-16 | Local database PGlite, production Neon | Manzoor |
| DD-17 | Admin angrezi/Roman Urdu mein, shadcn ka CSS sirf admin body par | Manzoor |

---

## DD-01: Next.js App Router + Tailwind v4, shadcn sirf admin mein

**Faisla:** Next.js (App Router, TypeScript). Card ke liye Tailwind se apna design, admin panel ke liye shadcn/ui.

**Wajah:**
- Pichla card Astro mein static tha. Ab har mehmaan ka data database se aana hai aur admin panel chahiye, is liye server wala framework.
- Next.js aur shadcn aap ka roz ka stack hai, is liye kaam tez hoga.
- Server Actions se admin ke form bina alag API ke chal jate hain.

**Natija / qeemat:**
- Astro components React mein badalne honge (Phase 1).
- shadcn ka "default" look card mein **nahi** aana chahiye. Mehmaan ko royal card dikhe, dashboard nahi. Phase 2 mein ye kaise kiya: DD-17.

## DD-02: Database: Neon Postgres free plan + Drizzle

**Faisla:** Neon (serverless Postgres) ka free plan, Drizzle ORM ke saath. Vercel Marketplace se jorna, taake `DATABASE_URL` khud lag jaye.

**Wajah:**
- **Hamesha ke liye free** hai, trial nahi, card ki zaroorat nahi. 2026-11 mein free plan: 100 projects, har project 1 GB storage aur 100 CU-hours compute mahana. Hamare 1,000 mehmaan bhi 1 MB se kam hain.
- **Project kabhi band (pause) nahi hota.** 5 minute khamoshi ke baad compute so jata hai aur agli request par khud jaag jata hai.
- Asal Postgres hai, is liye baad mein kahin bhi le ja sakte hain.

**Doosre options kyun nahi:**

| Option | Masla |
|---|---|
| Supabase free | Hafte bhar kam activity ho to **project pause** ho jata hai aur dashboard se haath se chalana parta hai. Card hafton pehle bheje jate hain. Beech mein pause hua to sab mehmaanon ke links toot jayenge. Free mein sirf 2 active projects. |
| Turso (SQLite) | Free plan acha hai (5 GB), lekin hamare kaam ke liye Postgres ke muqable koi faida nahi, aur company ka mustaqbil abhi badal raha hai (Supabase ke saath mil rahi hai). |
| Firebase Firestore | Aap ke projects ki hadd poori ho chuki hai. NoSQL mein admin ki totals/filters likhna bhi mushkil hai. |
| JSON file repo mein (bina DB) | Har naye mehmaan par aap ko code push karna parega. Client khud naam nahi daal sakega. |

**Natija / qeemat:**
- **Cold start:** 5 minute khamoshi ke baad pehli request thodi der (andaza: aadha se ek second) leti hai. Cache (DD-07) ki wajah se zyada tar mehmaanon ko DB tak jana hi nahi parega. Asli waqt Phase 3 mein naap kar OPERATIONS mein likhein.
- Free plan mein purane waqt par wapas jaane (restore) ki suhulat mehdood hai. Is liye admin ka **CSV export** apna backup hai (OPERATIONS §5).
- Hadein badalti rehti hain. Setup se pehle neon.com/pricing dekh lein.

## DD-03: Hosting: Vercel

**Faisla:** Vercel par deploy, GitHub push se auto deploy, jaisa pichle card mein tha.

**Wajah:**
- Next.js ka sab kuch (Server Actions, `next/og`, cache) bina extra setup ke chalta hai.
- Neon Marketplace integration se DB ek click mein jurta hai.
- Pichla card bhi yahin hai, tareeqa aap ko maloom hai.

**Natija / qeemat:**
- **Vercel ka Hobby (free) plan sirf ghair-tijarati (non-commercial) kaam ke liye hai.** Ye client ka paid kaam hai. Do raste hain:
  1. Client ke apne Vercel account par deploy karein (shadi ka card un ka zaati kaam hai).
  2. Cloudflare Workers + OpenNext par deploy karein. Free plan tijarati kaam ki ijazat deta hai, aur ye setup aap MCP project mein pehle hi kar chuke hain. Is ke liye Neon ka `@neondatabase/serverless` (HTTP) driver zaroori hai, jo hum waise bhi use karenge.
- Faisla Phase 0 mein karein. Code dono par ek jaisa rahega.

## DD-04: Mehmaan ka URL: `/ahmed-482`

**Faisla (client, 2026-12-22):** `https://<site>/ahmed-482`. Admin form mein "link ka naam" alag khana hai jahan client naam ka ek chhota hissa angrezi mein likhta hai (misal "ahmed"). System us ke saath **3 random hindse** lagata hai. Path mein, subdomain mein nahi.

*Pehli tajweez* `/ahmed-raza-k7p2` (poora naam + 4 huroof) thi. Client ne chhota link maanga: naam ka sirf ek hissa, saath number.

**Wajah:**
- Client ki shart: "link mein mehmaan ka naam ho". Ye poori hoti hai, aur link chhota hai.
- **Silsilewar number** (`ahmed-1`, `ahmed-2`) ya bina number ke koi bhi link badal kar dusre ka card dekh sakta hai: kis ko kitne afraad ke saath aur kin events mein bulaya gaya. Shadiyon mein ye naraazi ka sabab ban sakta hai. Random hindse andaza mushkil karte hain.
- Card Urdu mein hai, lekin URL mein Urdu huroof WhatsApp par `%D8%A7…` ban jate hain. Is liye link ka naam alag, angrezi mein.
- **Subdomain** ke liye apna domain (paisa) aur wildcard DNS chahiye. Faida koi nahi.

**Qaide (Phase 2):**
- Link ka naam: sirf `a-z`, `0-9` aur `-`, chhote huroof. Hindse: `100`–`999`, random. Agar wo slug pehle se ho to dusra number.
- Slug sirf banate waqt banta hai. **Naam edit karne se slug nahi badalta**, warna bheja hua link toot jayega.

**Natija / qeemat:** 3 hindse = 900 number har naam par. Koi "ahmed" ke saare 900 link aazma sakta hai, lekin us ke liye jaan boojh kar mehnat chahiye, aur `noindex` ki wajah se list kahin nahi milti (DD-09). Zyada hifazat chahiye ho to 4 hindse kar dein, code mein ek number badalna hai.

## DD-05: Events code mein, mehmaan DB mein

**Faisla:** events (tareekh, venue, waqt) `src/config/wedding.ts` mein. Har mehmaan ke paas sirf events ki keys ka array (`['baraat','walima']`).

**Wajah:**
- 3-4 events hain jo shayad hi badlein. Un ke liye admin form aur DB table banana faltu kaam hai.
- Ek hi table, koi join nahi. Code sada rehta hai.
- TypeScript `EventKey` type se ghalat key pakri jati hai.

**Natija / qeemat:** event ki tareekh ya venue badle to aap code badal kar push karenge. Agar client khud events badalna chahe to `events` table bana lein (chhota kaam).

## DD-06: Admin login: ek password + signed cookie

**Faisla:** `ADMIN_PASSWORD` env var. Sahi password par `jose` se signed, `httpOnly` cookie (30 din). `/admin` ko middleware (Next.js 16 mein `proxy.ts`) bachata hai, aur **har Server Action** bhi khud cookie check karta hai.

**Wajah:**
- Admin ek ya do log hain (client aur aap). Users table, sign-up, Google login: sab faltu.
- Koi third-party auth service nahi, is liye koi aur free plan ki hadd bhi nahi.

**Natija / qeemat:**
- Password badalna ho to env var badal kar redeploy. `SESSION_SECRET` badalne se sab log out ho jayenge.
- Password lamba ho (kam se kam 16 huroof). Ghalat koshish par thori der (delay).
- Sirf middleware par bharosa nahi: Server Actions alag se bhi chal sakte hain, is liye check dono jagah.

**Phase 2 mein bana:** `src/proxy.ts` (pehla pehra), `src/lib/session.ts` (jose, HS256, 30 din), `src/lib/auth.ts` (`requireAdmin`, password ka sha256 + `timingSafeEqual`, ghalat par 1 second deri). Cookie `ma_admin`, `httpOnly`, `sameSite=lax`, sirf `/admin` raste par. `requireAdmin()` har Server Action **aur** `src/db/queries.ts` ki har admin query mein. Playwright se check kiya: bina cookie action dobara bheja to koi mehmaan nahi bana.

## DD-07: Card server par banta hai, cache ke saath

**Faisla:** `/[slug]` Server Component hai jo DB se mehmaan laata hai. Nateeja cache hota hai (tag: `guest:<slug>`). Admin edit/delete par `revalidateTag` se cache saaf.

**Wajah:**
- Saikron mehmaanon ke liye build par pages banana (static) bekar hai, kyunke naya mehmaan aate hi dobara build karna parega.
- Cache ki wajah se DB par bojh aur Neon ka cold start dono kam.
- Countdown aur animations client par hi chalte hain, jaisa pichle card mein tha.

**Natija / qeemat:** cache ke tag ka khayal rakhna hai. Edit ke baad agar purana naam nazar aaye to sab se pehle `revalidateTag` check karein.

**Next 16 (Cache Components) ke qaide, Phase 1 mein seekhe:**
- `generateStaticParams` ko **kam se kam ek** slug dena zaroori hai, khaali array par build fail. Phase 2 mein: hamesha `__placeholder__`, jo `isGuestSlug` par hi 404 ho jata hai. Is tarah **build ko DB ki zaroorat nahi**, aur har asli card pehli visit par bana kar cache hota hai.
- `params` page ke upar hi `await` hote hain (Suspense ke andar nahi). Is se har naye slug ka pehla render poora hota hai aur phir cache (ISR) hota hai.
- Server par "abhi ka waqt" (`Date.now()`, `new Date()`) render mein mana hai. Countdown ka event browser mein chuna jata hai, `.ics` ka DTSTAMP pakka hai.
- Phase 2 mein: `src/db/queries.ts` ka `getGuest` (`'use cache'`, `cacheTag('guest:<slug>')`, `cacheLife('max')`). Ghalat shakal ke link (`/sw.js`, `/wp-admin`) `isGuestSlug` par ruk jate hain, DB tak nahi jate. Card ko sirf naam, slug, afraad, dulhe aur events milte hain; phone aur note kabhi nahi (DD-09).
- Admin save/delete par `updateTag` (Next 16 mein Server Action ke liye; `revalidateTag` ka purana ek-argument wala tareeqa deprecated hai). Naye mehmaan par bhi, kyunke us link ka "nahi mila" pehle cache ho sakta hai.

## DD-08: Har mehmaan ka apna WhatsApp preview, English mein

**Faisla (badla, 2026-12-26):** preview ka **title** har mehmaan ka ("جناب احمد رضا صاحب | دعوتِ شادی ...") aur neeche us ke events ("آپ بارات اور ولیمہ میں مدعو ہیں"). **Tasveer** Urdu mein pehle se bani: `public/og/both.jpg`, `mazhar.jpg`, `azhar.jpg`, mehmaan ke dulhe ke hisab se (`src/lib/og.ts`). `tools/make-og.mjs` inhein Chrome se banata hai (pichle card wala tareeqa).

**Pehle socha tha:** `app/[slug]/opengraph-image.tsx` (`next/og`) par angrezi mein "Ahmed Raza & Family, you are invited". Nahi kiya: mehmaan ka naam Urdu mein hai, angrezi naam sirf link (`ahmed-482`) se milta jo aksar adhoora hota hai. Aur 2026-12-26 ko aazmaya: Satori Urdu par **crash** karta hai (`lookupType: 7 - substFormat: 1 is not yet supported`), Nastaliq aur Naskh dono.

**Wajah:**
- WhatsApp par link bhejte hi mehmaan ko apna naam nazar aaye. Shart #4 ka asal maza yahi hai.
- Pichle card mein OG tasveer haath se banayi thi. Yahan har mehmaan ki alag chahiye, is liye code se.

**Natija / qeemat:**
- Tasveer mein mehmaan ka naam nahi (sirf title mein). Naam tasveer mein chahiye to server par Urdu jorne wala kuch (misal harfbuzz) lagana parega.
- Tasveer bhi har mehmaan ki ek hi URL par hai, is liye WhatsApp ek dafa cache kar leta hai aur jaldi khulti hai.
- `metadataBase` asli URL par ho, warna preview nahi aayega (pichle card mein yahi galti hui thi).
- WhatsApp preview cache karta hai. Design badalne ke baad purana preview dikhe to OPERATIONS §7 dekhein.

## DD-09: Privacy: koi public list nahi, `noindex`

**Faisla:**
- Koi page ya API mehmaanon ki list public nahi dikhati. `/` par koi naam nahi.
- Tamam pages par `noindex, nofollow`, aur `robots.txt` mein sab disallow.
- DB ka URL aur admin password sirf server env vars mein. Koi `NEXT_PUBLIC_` nahi.

**Wajah:** mehmaanon ke naam aur phone numbers client ka zaati data hain. Google par kisi ka card nahi aana chahiye.

**Natija / qeemat:** koi nahi.

## DD-10: Design pichle card se

**Faisla:** `D:\Mubashar wedding card` ka poora design wapis use hoga: maroon/gold, lifafa, Bismillah mehrab, kangoora, countdown ki tiles, fonts.

**Wajah:** client ne kaha "design kuch isi terha ka". Pichle card par jo seekha (neeche) wo yahan shuru se lagu hoga.

**Pichle card se seekhi baatein:**
- Asli website ka mahol rakhein. Chhapa hua card website par copy nahi karna (wo design rad hua tha).
- AI jaisi lagne wali cheez dikhe to sirf **wahi** cheez badlein, poora design nahi.
- Har jagah **ek** ishara/CTA. Ek hi baat do teen tareeqon se nahi ("tuky na lgao").
- Mobile pehle: 320 se 430px par sab check karein. Hero ek screen mein poora aaye.
- Fonts: Bodoni Moda (English, weight 500), Great Vibes (naam), Al Qalam Quran (ayat), Mehr Nastaliq (Urdu), Lora sirf hindson ke liye (Bodoni ke hindse saaf nahi parhe jate).
- Lifafa poori screen par tap se khule. JS der se load ho to bhi khul jaye (fallback).
- Music nahi (pichle client ne hatwa diya).

**Natija / qeemat:** Astro se React mein badalna parega (plan §8, Phase 1). GSAP ke liye `useGSAP`, taake page badalne par animations saaf hon.

## DD-11: v1 mein RSVP nahi

**Faisla (tajweez):** client ki 4 sharton mein RSVP nahi, is liye v1 mein nahi.

**Wajah:** pichle card mein RSVP form bana kar hatwaya gaya tha. Har cheez jo maangi nahi gayi, card ko bhaari karti hai.

**Natija / qeemat:** client maange to aasan hai: `guests` mein `rsvp` aur `rsvpAt` columns aur card par ek button. Phase 4.

## DD-12: Code wale folder ke naam mein `&` nahi

**Faisla:** docs `D:\M&A wedding` mein hain, lekin Next.js project shuru karne se pehle folder ka naam badal dein, misal `D:\MA-wedding`.

**Wajah:** 2026-12-22 ko test kiya. Folder ke naam mein `&` ho to Windows par har `npm run` / `npx` command `'A' is not recognized as an internal or external command` error deti hai. Wajah ye hai ke npm ke `.cmd` shims path ko `cmd.exe` se chalate hain aur `cmd` `&` ko do commands ka jor samajhta hai.

**Natija / qeemat:** folder ka naam "M&A" nahi rahega. Site par "M & A" jaisa chahein likh sakte hain. 2026-12-22 ko folder `D:\MA wedding` ho gaya. Space ke saath npm theek chal raha hai.

## DD-13: Do dulhe, saanjhe events, mehmaan ek ya dono ka

**Faisla (client, 2026-12-22):** ye do bhaiyon, **Mazhar** aur **Azhar**, ki shadi hai ("M & A"). Card par sirf dulhe ka naam, dulhan ka nahi. Saare events (Mehndi, Baraat, Walima) dono ke saanjhe hain. Har mehmaan ke paas `grooms` array hai: `['mazhar']`, `['azhan']` ya dono.

**Card par asar:**
- Ek bhai ka mehmaan: "اپنے پیارے بیٹے" aur sirf us ka naam. Lifafe ke andar bhi wahi naam.
- Dono ka mehmaan: "اپنے پیارے بیٹوں" aur "مظہر حسین اور اظہر حسین".
- Events aur calendar mein farq nahi, kyunke events saanjhe hain. `.ics` mein dono naam.

**Wajah:** client ne kaha "dono ke apne apne mehmaan honge". Events saanjhe hain, is liye har event ke saath bhai likhne ki zaroorat nahi. Ek mehmaan ka ek hi link aur card rahe.

**Natija / qeemat:** DB mein ek column (`grooms text[]`) zyada. Agar baad mein kisi bhai ka alag event bane (misal alag Walima), to event mein `grooms` jor kar card par sirf wahi events dikhayein.

## DD-14: Card Urdu mein

**Faisla (client: "filhal Urdu rakho, baad mein dekhte hain"):** poora card Urdu (Mehr Nastaliq), `<html lang="ur" dir="rtl">`. Ayat Al Qalam mein. Sirf footer mein "Designed & developed by" angrezi.

**Tafseel:**
- **Hindse angrezi** (20, 2027, 0300-…) Lora font mein, jaisa Pakistan mein `ur-PK` ka default hai. Nastaliq ke hindse aur countdown ki tiles mein Urdu hindse saaf nahi parhe jaate.
- **Waqt:** card par English mein, "Dinner: 8:00 PM" (`formatTimeEn`, `src/lib/time.ts`). Pehle Urdu "شام 7 بجے" tha; client ne 2026-12-26 ko English maanga. Countdown ("Countdown", Days/Hours/Minutes/Seconds), "Add to Calendar", "View Location" aur "Contact" bhi English mein. Rabte ke numbers ek line mein, har naam ke neeche number. Scrollbar bareek, sunehri (gold) maroon par.
- Mehmaan ka naam admin jaisa likhe waisa hi (misal "جناب احمد رضا صاحب"). Card khud "جناب" ya "صاحب" nahi lagata. "و اہلِ خانہ" sirf 1 se zyada afraad par.
- Naam likhne wali animation dayen se bayen (RTL). Countdown ke hindse `direction: ltr`, warna "05" ulta "50" ban jata hai.
- Urdu ke beech angrezi lafz (Google, Apple) Bodoni mein aate hain (`--font-urdu` mein fallback).

**Natija / qeemat:** WhatsApp preview (DD-08) ki tasveer pehle se bani Urdu hai, kyunke `next/og` Nastaliq nahi jor sakta. Client angrezi ya dono zubaanein maange to `wedding.ts` mein text aur components ki labels badalni hongi.

## DD-15: `partialPrefetching` band

**Faisla:** `next.config.ts` mein `partialPrefetching: false` (create-next-app ne `true` diya tha).

**Wajah:** on hone par ghalat slug par pehle khaali shell **200** status ke saath jata tha, aur 404 baad mein stream hota tha (plan §9.3 fail). Is app mein pages ke beech navigation hai hi nahi: mehmaan sirf apna ek link kholta hai, is liye prefetch ka faida nahi.

**Natija / qeemat:** naye slug ki pehli visit poore render ka intezar karti hai (Phase 2 mein Neon cold start samet). Phir wo page cache se aata hai.

## DD-16: Local database PGlite, production Neon

**Faisla:** `DATABASE_URL` ho to Neon (HTTP driver). Na ho to, sirf local par, **PGlite**: Postgres jo WebAssembly mein project ke `.pglite/` folder mein chalta hai. Dono par ek hi Drizzle code. Vercel par `DATABASE_URL` na ho to saaf error, PGlite nahi.

**Wajah:**
- Neon account aur Vercel ka faisla (DD-03) abhi baaqi hai. Is ke baghair bhi admin aur card poore chal kar test ho gaye.
- Local mein kiya kaam production DB ko nahi chhoota.
- Migrations (`drizzle/`) ek hi hain: PGlite par app khud lagati hai, Neon par `npm run db:migrate`.

**Natija / qeemat:**
- PGlite ek waqt mein ek hi process mein khulta hai. Do server (misal `npm run dev` aur `next start`) ek saath na chalayein, aur server chalte hue `.pglite` delete na karein (OPERATIONS §1).
- `@electric-sql/pglite` sirf devDependency hai aur `serverExternalPackages` mein, taake bundle mein na aaye.
- Local mehmaan sirf is computer par hain; Neon jorne par wahan dobara banane honge (ya Phase 3 ka CSV).

## DD-17: Admin angrezi/Roman Urdu mein, shadcn ka CSS sirf admin body par

**Faisla:**
- Admin ki labels angrezi aur Roman Urdu mein ("Naya mehmaan", "Copy link"), `dir="ltr"`. Mehmaan ka naam ka khana `dir="rtl"`.
- shadcn (base-nova, Base UI) ke rang `body:has(> .admin)` par, `:root` par nahi. Card ke `:lang(en)` ko `[lang='en']` kiya, warna admin ka har lafz Bodoni mein aata.
- `dark:` variant sirf `.dark` class se, jo kahin nahi lagti: phone ka dark mode admin ko aadha kaala nahi karta. Sonner se `next-themes` hata diya.
- Admin mein system font (Geist nahi), taake dialog (jo body mein portal se khulta hai) mein bhi wahi font aaye aur kuch download na ho.
- Form `<form action>` (Server Action) se: JS load hone se pehle bhi chalta hai. Ghalti par server likhi hui values wapas bhejta hai aur form unhi se dobara banta hai, warna React 19 form khaali kar deta.

**Wajah:** client zyada tar phone se, Roman Urdu mein kaam karta hai. Card par shadcn ka koi asar nahi hona chahiye (DD-01): card ke screenshots Phase 1 jaise hi hain.

**Natija / qeemat:** `shadcn add` naya component laye aur wo `:root` ya `.dark` ke variables maange to globals.css ke admin hisse mein jorne honge. `shadcn init` dobara na chalayein, wo globals.css aur root layout badal deta hai.
