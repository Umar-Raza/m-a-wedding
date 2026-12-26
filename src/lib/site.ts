/**
 * Site ka asli pata, server par (WhatsApp preview ki tasveer aur CSV ke links ke liye, DD-08).
 * NEXT_PUBLIC_SITE_URL na ho to Vercel ka production domain (Vercel khud deta hai), warna local.
 */
export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000');
