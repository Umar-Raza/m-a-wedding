# M&A Wedding

Mazhar aur Azhan (do bhai) ki shadi ka digital card, **har mehmaan ke liye alag**. Link mein mehmaan ka naam (`/ahmed-482`), card par us ki family ke afraad, kis bhai ka mehmaan hai, aur sirf wahi events jin mein use bulaya gaya hai. Card Urdu mein. Ek chhota admin panel bhi hoga (Phase 2) jahan client mehmaan daalta hai aur WhatsApp par link bhejta hai.

Design `D:\Mubashar wedding card` wale card jaisa hai.

| File | Kya hai |
|---|---|
| [plan.md](plan.md) | Kya banana hai, data model, routes, phases, client se sawal |
| [DESIGN-DECISIONS.md](DESIGN-DECISIONS.md) | Har bare faisle ki wajah (database, URL, hosting, login…) |
| [OPERATIONS.md](OPERATIONS.md) | Setup, env vars, mehmaan daalna, backup, masail ka hal |

**Stack:** Next.js 16 (Cache Components) · Tailwind v4 · shadcn/ui (admin) · GSAP · Neon Postgres (free) · Drizzle · Vercel

**Abhi kahan hain:** Phase 0 aur 1 ho chuke. Card 3 fake mehmaanon ke saath chalta hai:

```sh
npm run dev
# http://localhost:3000/ahmed-482   (dono bhai, 3 events, 5 afraad)
# http://localhost:3000/bilal-317   (Mazhar, sirf walima, 1 fard)
# http://localhost:3000/samina-905  (Azhan, baraat + walima, 8 afraad)
# Link ke aakhir mein ?open = lifafa skip
```

| Kya badalna hai | Kahan |
|---|---|
| Tareekh, venue, dulhe ke naam, dawat ke alfaaz, phone | `src/config/wedding.ts` |
| Fake mehmaan (Phase 2 mein DB) | `src/lib/guests.ts` |
| Card ke hisse | `src/components/card/` |
