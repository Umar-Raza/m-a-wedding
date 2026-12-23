# M&A Wedding

Mazhar aur Azhan (do bhai) ki shadi ka digital card, **har mehmaan ke liye alag**. Link mein mehmaan ka naam (`/ahmed-482`), card par us ki family ke afraad, kis bhai ka mehmaan hai, aur sirf wahi events jin mein use bulaya gaya hai. Card Urdu mein. Ek chhota admin panel (`/admin`) bhi hai jahan client mehmaan daalta hai aur WhatsApp par link bhejta hai.

Design `D:\Mubashar wedding card` wale card jaisa hai.

| File | Kya hai |
|---|---|
| [plan.md](plan.md) | Kya banana hai, data model, routes, phases, client se sawal |
| [DESIGN-DECISIONS.md](DESIGN-DECISIONS.md) | Har bare faisle ki wajah (database, URL, hosting, login…) |
| [OPERATIONS.md](OPERATIONS.md) | Setup, env vars, mehmaan daalna, backup, masail ka hal |

**Stack:** Next.js 16 (Cache Components) · Tailwind v4 · shadcn/ui (admin) · GSAP · Neon Postgres (free) · Drizzle · Vercel

**Abhi kahan hain:** Phase 0, 1 aur 2 ho chuke. Mehmaan database mein hain, admin panel se bante hain. Neon ke baghair local par PGlite chalta hai (DD-16).

```sh
npm run dev
# http://localhost:3000/admin   password: .env.local ka ADMIN_PASSWORD
# "Naya mehmaan" banayein, phir us ka link kholein (misal /ahmed-482)
# Link ke aakhir mein ?open = lifafa skip
```

| Kya badalna hai | Kahan |
|---|---|
| Tareekh, venue, dulhe ke naam, dawat ke alfaaz, phone, WhatsApp ka paigham | `src/config/wedding.ts` |
| Card ke hisse | `src/components/card/` |
| Admin panel | `src/app/admin/` (shadcn components: `src/components/ui/`) |
| Database: table, queries, connection | `src/db/` (schema badle to `npm run db:generate`) |
| Login | `src/proxy.ts`, `src/lib/auth.ts`, `src/lib/session.ts` |
| Link (slug) ke qaide | `src/lib/slug.ts` |
