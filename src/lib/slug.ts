/**
 * Mehmaan ka link: admin ka likha chhota naam + random hindse, misal "ahmed-482" (DD-04).
 * Zyada hifazat chahiye to SLUG_DIGITS 4 kar dein, lekin pehla link bhejne se pehle:
 * baad mein badla to purane (3 hindson wale) links isGuestSlug par 404 denge.
 */
export const SLUG_DIGITS = 3;
const MIN = 10 ** (SLUG_DIGITS - 1); // 100
const SPAN = 9 * MIN; // 900 number: 100-999
export const SLUG_BASE_MAX = 24;

/**
 * "Ahmed Raza" -> "ahmed-raza", "Bilāl" -> "bilal". Sirf a-z, 0-9 aur "-".
 * Urdu huroof (یا کوئی اور) hat jate hain; kuch na bache to "" (form error dega).
 */
export function cleanSlugBase(input: string): string {
  return input
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, SLUG_BASE_MAX)
    .replace(/-+$/, '');
}

/** 100-999 mein se ek random number (crypto, Math.random nahi) */
export function randomSuffix(): string {
  const [n] = crypto.getRandomValues(new Uint32Array(1));
  return String(MIN + (n % SPAN));
}

export function makeSlug(base: string, suffix: string = randomSuffix()): string {
  return `${base}-${suffix}`;
}

const SLUG_RE = new RegExp(`^[a-z0-9]+(?:-[a-z0-9]+)*-\\d{${SLUG_DIGITS}}$`);

/**
 * Kya ye hamare tareeqe ka link hai? Card ka page DB se poochne se pehle yahi dekhta hai,
 * taake `/sw.js`, `/wp-admin` jaisi faltu requests DB tak na jayen.
 */
export function isGuestSlug(slug: string): boolean {
  return slug.length <= SLUG_BASE_MAX + 1 + SLUG_DIGITS && SLUG_RE.test(slug);
}
