# Operations Runbook: M&A Wedding

Setup, deploy, mehmaan daalna, backup, aur kuch kharab ho to kya karna hai.
Design ki wajahat ke liye [DESIGN-DECISIONS.md](DESIGN-DECISIONS.md) dekhein.

> **Status:** 2026-12-23 · Phase 0, 1 aur 2 ho chuke: card database se, admin panel (login, add/edit/delete, link copy, WhatsApp). Local par database PGlite hai. Neon project ban gaya aur table migrate ho chuki (Singapore). Vercel deploy ho chuka (2026-12-25). 2026-12-26: WhatsApp preview aur CSV import/export ban gaye.

## 1. Mahol (environments)

| Mahol | Site | Admin | Database |
|---|---|---|---|
| Local | `http://localhost:3000` | `http://localhost:3000/admin` | `DATABASE_URL` na ho to **PGlite** (`.pglite/` folder, sirf is computer par). Neon ki `dev` branch bhi jor sakte hain |
| Production | `https://<project>.vercel.app` (ya client ka domain) | `<site>/admin` | Neon ki `main` branch |

Local aur production ka DB alag rakhein (Neon branch), taake test mehmaan asli list mein na aayein.

### Local commands

| Command | Kaam |
|---|---|
| `npm run dev` | Next.js dev server. `/admin` se mehmaan banayein, phir us ka link kholein. `?open` = lifafa skip |
| `npm run build` | Production build |
| `npm run lint` | ESLint |
| `npm test` | Unit tests (Vitest): Urdu waqt, mehmaan ke events, slug, form ki jaanch, WhatsApp number |
| `npm run db:generate` | `src/db/schema.ts` badalne ke baad nayi migration (`drizzle/` folder, commit karein) |
| `npm run db:migrate` | Migrations Neon par lagana (`DATABASE_URL` chahiye). Local PGlite par app khud lagati hai |
| `npm run db:studio` | Neon DB ko browser mein dekhna/badalna |

**Local database (PGlite):** `.pglite/` folder mein, git mein nahi jata. Ek waqt mein **ek hi** server use khol sakta hai: `npm run dev` chalte hue `next start` ya doosra dev server na chalayein, aur server chalte hue `.pglite` delete na karein (database toot jata hai). Sab local mehmaan mitane hon to server band karein, `.pglite` delete karein, dobara chalayein.

## 2. Secrets aur config

Local ke liye `.env.local` (git mein nahi jata; is computer par random `ADMIN_PASSWORD` aur `SESSION_SECRET` ke saath ban chuka hai, password wahin se dekhein). Production ke liye Vercel → Project → Settings → Environment Variables.

| Naam | Kya hai |
|---|---|
| `DATABASE_URL` | Neon connection string. Vercel Marketplace se jorne par khud lag jata hai |
| `ADMIN_PASSWORD` | Admin login ka password, kam se kam 16 huroof (DD-06) |
| `SESSION_SECRET` | Cookie sign karne ki chabi, kam se kam 32 huroof: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`. Badalne se sab log out |
| `NEXT_PUBLIC_SITE_URL` | Asli site URL, misal `https://ma-wedding.vercel.app`. OG preview, CSV export ke link aur admin ke copy/WhatsApp link isi se bante hain. Na ho to Vercel ka production domain (`VERCEL_PROJECT_PRODUCTION_URL`, Vercel khud deta hai), aur admin mein jis domain par khula hai wahi. Apna domain lagayein to ise zaroor set karein |

`DATABASE_URL`, `ADMIN_PASSWORD` aur `SESSION_SECRET` ke aage kabhi `NEXT_PUBLIC_` na lagayein (DD-09).

## 3. Pehli dafa setup

1. ~~Folder ka naam `&` ke baghair karein (§6).~~ Ho gaya: `D:\MA wedding`.
2. ~~`npx create-next-app@latest`~~ Ho gaya (Next 16.5). ~~shadcn init~~ Ho gaya (Phase 2, base-nova); us ka CSS sirf admin par (DD-01).
3. ~~Packages~~ Ho gaya (`@types/node@22`, warna Vitest 5 se takrao): `npm i drizzle-orm @neondatabase/serverless jose gsap @gsap/react` aur `npm i -D drizzle-kit vitest`.
4. ~~Fonts copy~~ Ho gaya: `D:\Mubashar wedding card\src\assets\fonts\*.woff2`, aur Bismillah tasveer `src\assets\bismillah.webp`.
5. GitHub repo, phir Vercel par import (DD-03 ka faisla pehle kar lein: kis ka account).
6. ~~Neon project~~ Ho gaya (2026-12-23): seedha neon.com par bana (Marketplace se nahi), naam `ma-wedding`, region **Singapore (`aws-ap-southeast-1`)**, Postgres 18. `guests` table `main` branch par migrate ho chuki. Is liye Vercel mein `DATABASE_URL` **khud daalna** hoga (Neon → Connect se copy), aur Vercel → Settings → Functions → region **Singapore (`sin1`)** rakhein, warna har DB call door se jayegi.
7. Baaqi env vars (§2) Vercel mein daalein. Schema badle to: `.env.local` mein Neon wali `DATABASE_URL` line (jo `#` ke saath padi hai) ka `#` hata kar `npm run db:migrate`, phir wapas `#` laga dein taake local PGlite par chale.
8. `/admin/login` par password se login karke ek test mehmaan banayein aur us ka link kholein.

> **Dev server chalte hue packages install ya delete na karein.** Pichle project mein isi se dev server atak gaya tha (504, "Outdated Optimize Dep"). Pehle server band karein, phir install, phir dobara chalayein.

## 4. Roz ka kaam: mehmaan aur links

**Ek mehmaan:** `/admin` → "Naya mehmaan" → naam (Urdu, card par aise hi), link ka naam (angrezi, misal `ahmed`; system `-482` jaise 3 hindse lagata hai), afraad, kis ka mehmaan (Mazhar / Azhar / dono), events, WhatsApp number (optional), note → "Mehmaan banayein". Usi waqt WhatsApp aur Copy link button aate hain; "Ek aur mehmaan" se agla.

List mein upar totals (mehmaan, afraad, har event ke afraad), search, aur har mehmaan ke WhatsApp, Copy link, edit aur delete.

**Bahut se mehmaan (CSV):** admin header ka upload button (`/admin/import`). Wahan "Namoona file" bhi hai. Columns:

```csv
name,link_name,family,groom,events,phone,note
جناب احمد رضا صاحب,ahmed-raza,4,mazhar,all,0300 1234567,chacha
محترمہ فاطمہ بی بی,fatima,2,both,"baraat, walima",,
```

- `family`: ginti, ya poori family ke liye `full` (card par "دعوت برائے پوری فیملی"; list ke totals mein alag "+ N family").
- `groom`: `mazhar`, `azhar` ya `both`. `events`: `mehndi`, `baraat`, `walima` (comma, space ya `|` se alag) ya `all`. Urdu (مہندی، ولیمہ) bhi chalta hai.
- Excel mein **"CSV UTF-8"** se save karein, warna Urdu naam kharab hote hain (import page khud bata deta hai). `;` wali CSV bhi chalti hai.
- File chunte hi preview: ghalat rows laal (chhor di jati hain), jo naam pehle se list mein hain un par nishan (checkbox se phir bhi bana sakte hain). Save par server file dobara jaanchta hai.
- Har row wahi qaide jo admin form ke (`parseGuestForm`). Ek dafa mein 1000 tak.

**Link bhejna:** WhatsApp button se pehle se likha message khulta hai (`src/config/wedding.ts` → `share.message`). Number ho to seedha us ki chat, warna WhatsApp contact chunwata hai. Bhejne se pehle ek dafa link khud khol kar dekh lein.

**Mehmaan ka naam ghalat ho gaya:** edit kar dein. Link wahi rahega (DD-04), card par naya naam foran aa jayega.

**Event ki tareekh ya venue badla:** `src/config/wedding.ts` badlein aur push karein (DD-05). Sab mehmaanon ke card khud badal jayenge.

## 5. Backup

- Admin header ka download button (`/admin/export`): saare mehmaan, link ke saath. Excel mein khul jati hai (BOM ke saath UTF-8).
- **Har bara kaam (CSV import, bahut se edits) se pehle aur baad** `/admin/export` se CSV download karein.
- Shadi se ek din pehle aur shadi ke baad ek aakhri export client ko bhi de dein.
- Neon free plan mein purane waqt par wapas jaane ki suhulat mehdood hai. Is par bharosa na karein, CSV hi asal backup hai.
- Wapas laana ho to wahi CSV `/admin/import` se: `slug` column wale mehmaan apne **purane link** ke saath bante hain, aur jo link pehle se hai woh chhor diya jata hai (do dafa import se kuch dohra nahi hota).

## 6. Folder ke naam mein `&`

`D:\M&A wedding` mein npm commands chalayein to har dafa ye error aata hai:

```
'A' is not recognized as an internal or external command,
operable program or batch file.
```

Wajah: npm ke `.cmd` shims `cmd.exe` se chalte hain, aur `cmd` `&` ko do commands samajhta hai (DD-12). **Hal:** folder ka naam badal dein. 2026-12-22 ko `D:\MA wedding` kar diya gaya, ab ye masla nahi.

## 7. Kuch kharab ho to

| Masla | Kya karein |
|---|---|
| Mehmaan kehta hai link nahi khul raha (404) | Admin mein us ka slug dekhein. Link poora copy hua tha? Mehmaan delete to nahi hua? |
| Edit ke baad card par purana naam | Cache saaf nahi hua. `src/app/admin/actions.ts` mein `updateTag(guestTag(slug))` check karein (DD-07) |
| Pehla card der se khulta hai | Neon 5 minute baad so jata hai (DD-02). Thori der normal hai. Bohat zyada ho to Neon dashboard mein compute ka status dekhein |
| WhatsApp preview nahi aa raha | Page ke source mein `og:image` asli domain par hai (localhost nahi)? `<site>/og/both.jpg` browser mein khulti hai? Nahi to `NEXT_PUBLIC_SITE_URL` set karein |
| Preview ki tasveer badalni hai (naam/tareekh) | `tools/og.html` badlein, phir `node tools/make-og.mjs` (Chrome chahiye), `public/og/*.jpg` commit karein |
| WhatsApp purana preview dikha raha hai | WhatsApp preview cache karta hai. Naye chat mein link ke aakhir mein `?v=2` laga kar bhejein |
| Admin login nahi ho raha | Login page par "set nahi" likha aaye to `ADMIN_PASSWORD` (16+) ya `SESSION_SECRET` (32+) chhota/ghaib hai. Vercel mein env var badalne ke baad redeploy kiya? |
| "Bohat dafa ghalat password" | Ek IP se 15 minute mein 5 ghalat password par login 15 minute band hota hai (hifazat). Intezar karein; jaldi ho to Vercel par Redeploy se ginti saaf ho jati hai |
| Phone/laptop gum ho gaya jis par admin login tha | Vercel mein `SESSION_SECRET` naya bana kar Redeploy: sab purane login foran band. Logout sirf usi browser ka cookie mitata hai |
| Admin par "Kuch ghalat ho gaya" | Database tak nahi pahuncha. Vercel ke logs mein wahi code (digest) dhoondein. Local par: kahin do server ek `.pglite` to nahi khol rahe (§1)? |
| DB mein naya mehmaan save nahi ho raha | Neon free plan ki hadd (1 GB, 100 CU-hours mahana) to poori nahi hui? Neon dashboard → Usage |
| Dev server atak gaya (504) | Server band karein, `.next` folder delete karein, dobara `npm run dev` |

## 8. Shadi se pehle checklist

- [ ] Har event ki tareekh, waqt, venue aur map link client se dobara confirm
- [ ] 3 asli mehmaanon ke link asli Android aur iPhone par khol kar dekhe
- [ ] WhatsApp preview asli chat mein check
- [ ] Admin ke totals (har event ke afraad) client ko bata diye
- [ ] CSV backup client ke paas
- [ ] Shadi ke baad: client se poochein site kab tak chalani hai. Band karni ho to Vercel project aur Neon project delete karein (mehmaanon ka data bhi khatam)
