import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  // Band: mehmaan sirf apna ek link kholta hai, pages ke beech navigation nahi. Is ke baghair
  // naye slug ka pehla render poora hota hai, phir cache; aur ghalat slug par asli 404 (plan §9.3).
  partialPrefetching: false,
  // Local database (src/db/index.ts): apni .wasm files khud dhoondta hai, bundle karne se toot jata hai
  serverExternalPackages: ["@electric-sql/pglite"],
  poweredByHeader: false,
  // Hifazati headers, har page par
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          // Koi doosri site card ya admin ko <iframe> mein chhupa kar click na karwa sake
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          // Google Maps / Calendar ko mehmaan ka link (slug) na jaye
          { key: "Referrer-Policy", value: "same-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
        ],
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
