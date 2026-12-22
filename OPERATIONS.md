# Operations Runbook: M&A Wedding

Setup, deploy, mehmaan daalna, backup, aur kuch kharab ho to kya karna hai.
Design ki wajahat ke liye [DESIGN-DECISIONS.md](DESIGN-DECISIONS.md) dekhein.

> **Status:** 2026-12-22 · Phase 0 aur 1 ho chuke: `dev`, `build`, `lint`, `test` asli hain aur chal rahe hain. Neon, Vercel, admin aur CSV wale hisse abhi **mansooba** hain (Phase 2/3).

## 1. Mahol (environments)

| Mahol | Site | Admin | Database |
|---|---|---|---|
| Local | `http://localhost:3000` | `http://localhost:3000/admin` | Neon ki `dev` branch |
| Production | `https://<project>.vercel.app` (ya client ka domain) | `<site>/admin` | Neon ki `main` branch |

Local aur production ka DB alag rakhein (Neon branch), taake test mehmaan asli list mein na aayein.

### Local commands

| Command | Kaam |
|---|---|
| `npm run dev` | Next.js dev server. Card: `/ahmed-482`, `/bilal-317`, `/samina-905`. `?open` = lifafa skip |
| `npm run build` | Production build |
| `npm run lint` | ESLint |
| `npm test` | Unit tests (Vitest): Urdu waqt, mehmaan ke events. Phase 2 mein slug bhi |
| `npx drizzle-kit push` | Schema DB par lagana |
| `npx drizzle-kit studio` | DB ko browser mein dekhna/badalna |

## 2. Secrets aur config

Local ke liye `.env.local` (git mein nahi jata). Production ke liye Vercel → Project → Settings → Environment Variables.

| Naam | Kya hai |
|---|---|
| `DATABASE_URL` | Neon connection string. Vercel Marketplace se jorne par khud lag jata hai |
| `ADMIN_PASSWORD` | Admin login ka password, kam se kam 16 huroof (DD-06) |
| `SESSION_SECRET` | Cookie sign karne ki chabi: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
| `NEXT_PUBLIC_SITE_URL` | Asli site URL, misal `https://ma-wedding.vercel.app`. OG preview isi se banta hai (DD-08) |

`DATABASE_URL`, `ADMIN_PASSWORD` aur `SESSION_SECRET` ke aage kabhi `NEXT_PUBLIC_` na lagayein (DD-09).

## 3. Pehli dafa setup

1. ~~Folder ka naam `&` ke baghair karein (§6).~~ Ho gaya: `D:\MA wedding`.
2. ~~`npx create-next-app@latest`~~ Ho gaya (Next 16.5). `npx shadcn@latest init` Phase 2 mein, admin ke saath.
3. ~~Packages~~ Ho gaya (`@types/node@22`, warna Vitest 5 se takrao): `npm i drizzle-orm @neondatabase/serverless jose gsap @gsap/react` aur `npm i -D drizzle-kit vitest`.
4. ~~Fonts copy~~ Ho gaya: `D:\Mubashar wedding card\src\assets\fonts\*.woff2`, aur Bismillah tasveer `src\assets\bismillah.webp`.
5. GitHub repo, phir Vercel par import (DD-03 ka faisla pehle kar lein: kis ka account).
6. Vercel → Storage / Marketplace → Neon → project se jorein. `DATABASE_URL` khud aa jayega.
7. Baaqi env vars (§2) daalein, `npx drizzle-kit push`.
8. `/admin/login` par password se login karke ek test mehmaan banayein aur us ka link kholein.

> **Dev server chalte hue packages install ya delete na karein.** Pichle project mein isi se dev server atak gaya tha (504, "Outdated Optimize Dep"). Pehle server band karein, phir install, phir dobara chalayein.

## 4. Roz ka kaam: mehmaan aur links

**Ek mehmaan:** `/admin` → "Add guest" → naam, family count, events, phone (optional) → Save. List mein link copy ya WhatsApp button.

**Bahut se mehmaan (CSV):** `/admin/import` par file upload. Columns:

```csv
name,family_count,events,phone,note
Ahmed Raza,5,baraat|walima,03001234567,dulhan ke chacha
Bilal Khan,2,walima,,
```

- `events` mein keys `|` se alag hon, aur wahi hon jo `src/config/wedding.ts` mein hain.
- Save se pehle preview mein ghalat rows laal dikhengi. Sab theek ho tabhi save karein.

**Link bhejna:** WhatsApp button se pehle se likha message khulta hai. Bhejne se pehle ek dafa link khud khol kar dekh lein.

**Mehmaan ka naam ghalat ho gaya:** edit kar dein. Link wahi rahega (DD-04), card par naya naam foran aa jayega.

**Event ki tareekh ya venue badla:** `src/config/wedding.ts` badlein aur push karein (DD-05). Sab mehmaanon ke card khud badal jayenge.

## 5. Backup

- **Har bara kaam (CSV import, bahut se edits) se pehle aur baad** `/admin/export` se CSV download karein.
- Shadi se ek din pehle aur shadi ke baad ek aakhri export client ko bhi de dein.
- Neon free plan mein purane waqt par wapas jaane ki suhulat mehdood hai. Is par bharosa na karein, CSV hi asal backup hai.
- Wapas laana ho to wahi CSV `/admin/import` se.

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
| Edit ke baad card par purana naam | Cache saaf nahi hua. Server Action mein `revalidateTag('guest:<slug>')` check karein (DD-07) |
| Pehla card der se khulta hai | Neon 5 minute baad so jata hai (DD-02). Thori der normal hai. Bohat zyada ho to Neon dashboard mein compute ka status dekhein |
| WhatsApp preview nahi aa raha | `NEXT_PUBLIC_SITE_URL` / `metadataBase` asli URL par hai? `<site>/<slug>/opengraph-image` browser mein khul rahi hai? |
| WhatsApp purana preview dikha raha hai | WhatsApp preview cache karta hai. Naye chat mein link ke aakhir mein `?v=2` laga kar bhejein |
| Admin login nahi ho raha | Vercel mein `ADMIN_PASSWORD` aur `SESSION_SECRET` lage hain? Env var badalne ke baad redeploy kiya? |
| DB mein naya mehmaan save nahi ho raha | Neon free plan ki hadd (1 GB, 100 CU-hours mahana) to poori nahi hui? Neon dashboard → Usage |
| Dev server atak gaya (504) | Server band karein, `.next` folder delete karein, dobara `npm run dev` |

## 8. Shadi se pehle checklist

- [ ] Har event ki tareekh, waqt, venue aur map link client se dobara confirm
- [ ] 3 asli mehmaanon ke link asli Android aur iPhone par khol kar dekhe
- [ ] WhatsApp preview asli chat mein check
- [ ] Admin ke totals (har event ke afraad) client ko bata diye
- [ ] CSV backup client ke paas
- [ ] Shadi ke baad: client se poochein site kab tak chalani hai. Band karni ho to Vercel project aur Neon project delete karein (mehmaanon ka data bhi khatam)
