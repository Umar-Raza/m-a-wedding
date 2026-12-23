import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  // Band: mehmaan sirf apna ek link kholta hai, pages ke beech navigation nahi. Is ke baghair
  // naye slug ka pehla render poora hota hai, phir cache; aur ghalat slug par asli 404 (plan §9.3).
  partialPrefetching: false,
  // Local database (src/db/index.ts): apni .wasm files khud dhoondta hai, bundle karne se toot jata hai
  serverExternalPackages: ["@electric-sql/pglite"],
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
