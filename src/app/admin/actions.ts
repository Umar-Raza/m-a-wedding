'use server';

import { updateTag } from 'next/cache';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { clearLoginFailures, loginBlockedFor, recordLoginFailure } from '@/lib/login-limit';
import { checkPassword, endSession, requireAdmin, startSession } from '@/lib/auth';
import { deleteGuestRow, existingNamesAndSlugs, guestTag, insertGuest, insertGuestsBulk, normalName, updateGuestRow } from '@/db/queries';
import { parseGuestCsv, type ImportRow } from '@/lib/guest-import';
import { formValues, parseGuestForm, type GuestField, type GuestFormValues } from '@/lib/guest-form';

/* Har action pehle `requireAdmin()`: proxy ke baghair bhi koi action nahi chalta (DD-06, plan §9.4). */

export type LoginState = { error?: string };

/** Vercel asli IP `x-forwarded-for` ke pehle hisse mein deta hai */
async function clientIp(): Promise<string> {
  const h = await headers();
  return h.get('x-forwarded-for')?.split(',')[0].trim() || h.get('x-real-ip') || 'unknown';
}

export async function login(_: LoginState, form: FormData): Promise<LoginState> {
  const ip = await clientIp();
  const wait = loginBlockedFor(ip);
  if (wait) return { error: `Bohat dafa ghalat password. ${Math.ceil(wait / 60)} minute baad dobara koshish karein.` };

  const result = checkPassword(String(form.get('password') ?? ''));
  if (result === 'not-configured') {
    return { error: 'Server par ADMIN_PASSWORD (16+ huroof) aur SESSION_SECRET (32+) set nahi. OPERATIONS §3 dekhein.' };
  }
  if (result === 'wrong') {
    recordLoginFailure(ip);
    // Andaze se password aazmane walon ko dheema karne ke liye
    await new Promise((r) => setTimeout(r, 1000));
    return { error: 'Password ghalat hai.' };
  }
  clearLoginFailures(ip);
  await startSession();
  redirect('/admin');
}

export async function logout(): Promise<void> {
  await endSession();
  redirect('/admin/login');
}

export type GuestFormState =
  | { status: 'idle' }
  | { status: 'error'; errors: Partial<Record<GuestField | 'form', string>>; values: GuestFormValues; at: number }
  | { status: 'created'; slug: string; name: string; phone: string | null };

/** `at`: har jawab naya, taake form isi values se dobara bane (GuestForm ka key) */
function failed(form: FormData, errors: Partial<Record<GuestField | 'form', string>>): GuestFormState {
  return { status: 'error', errors, values: formValues(form), at: Date.now() };
}

export async function createGuest(_: GuestFormState, form: FormData): Promise<GuestFormState> {
  await requireAdmin();
  const parsed = parseGuestForm(form, true);
  if (!parsed.ok) return failed(form, parsed.errors);

  const slug = await insertGuest(parsed.data, parsed.slugBase);
  if (!slug) {
    return failed(form, { slugBase: 'Is naam ke links bohat ban chuke. Thora alag naam likhein, misal "ahmed-raza".' });
  }
  // Agar kisi ne ye link pehle khola tha to "nahi mila" cache mein ho sakta hai
  updateTag(guestTag(slug));
  return { status: 'created', slug, name: parsed.data.name, phone: parsed.data.phone };
}

export async function updateGuest(id: string, _: GuestFormState, form: FormData): Promise<GuestFormState> {
  await requireAdmin();
  const parsed = parseGuestForm(form, false);
  if (!parsed.ok) return failed(form, parsed.errors);

  const slug = await updateGuestRow(id, parsed.data);
  if (!slug) return failed(form, { form: 'Ye mehmaan nahi mila. Shayad delete ho chuka hai.' });
  // Card par naya naam foran (plan §9.5)
  updateTag(guestTag(slug));
  redirect('/admin');
}

export async function deleteGuest(id: string): Promise<{ ok: boolean }> {
  await requireAdmin();
  const slug = await deleteGuestRow(id);
  if (slug) updateTag(guestTag(slug));
  return { ok: Boolean(slug) };
}

/* ------------------------------ CSV import ------------------------------ */

export interface PreviewRow {
  line: number;
  name: string;
  /** "/ahmed-482" (backup) ya "/ahmed-###" (naya) */
  link: string;
  familyCount: number | null;
  grooms: string[];
  eventKeys: string[];
  phone: string | null;
  errors: string[];
  /** Ye naam (ya backup ka link) pehle se list mein hai */
  duplicate: 'name' | 'slug' | null;
}

export type ImportPreview = { ok: true; rows: PreviewRow[] } | { ok: false; error: string };

function markDuplicates(rows: ImportRow[], existing: { names: Set<string>; slugs: Set<string> }) {
  return rows.map((r) => ({
    row: r,
    duplicate: r.slug && existing.slugs.has(r.slug) ? ('slug' as const) : existing.names.has(normalName(r.name)) ? ('name' as const) : null,
  }));
}

/** Pehle sirf dikhana: kaun se mehmaan banenge, kis mein ghalti hai, kaun pehle se hai. Kuch save nahi hota. */
export async function previewImport(text: string): Promise<ImportPreview> {
  await requireAdmin();
  const parsed = parseGuestCsv(String(text));
  if (!parsed.ok) return parsed;
  const marked = markDuplicates(parsed.rows, await existingNamesAndSlugs());
  return {
    ok: true,
    rows: marked.map(({ row: r, duplicate }) => ({
      line: r.line,
      name: r.name,
      link: r.slug ? `/${r.slug}` : r.slugBase ? `/${r.slugBase}-###` : '',
      familyCount: r.data?.familyCount ?? null,
      grooms: r.data?.grooms ?? [],
      eventKeys: r.data?.eventKeys ?? [],
      phone: r.data?.phone ?? null,
      errors: r.errors,
      duplicate,
    })),
  };
}

export type ImportResult = { ok: true; created: number; skipped: number; failed: number } | { ok: false; error: string };

/**
 * Asal save. File dobara yahin jaanchi jati hai (browser ke preview par bharosa nahi).
 * Ghalti wali rows aur backup ke pehle se maujood links hamesha chhor diye jate hain;
 * jin ka naam pehle se hai woh sirf `withDuplicateNames` par.
 */
export async function importGuests(text: string, withDuplicateNames: boolean): Promise<ImportResult> {
  await requireAdmin();
  const parsed = parseGuestCsv(String(text));
  if (!parsed.ok) return parsed;
  const marked = markDuplicates(parsed.rows, await existingNamesAndSlugs());
  const take = marked.filter(({ row, duplicate }) => row.data && duplicate !== 'slug' && (duplicate !== 'name' || withDuplicateNames));

  const slugs = await insertGuestsBulk(take.map(({ row }) => ({ data: row.data!, slugBase: row.slugBase, slug: row.slug })));
  const created = slugs.filter((s): s is string => Boolean(s));
  // Kisi ne ye link pehle khola ho to "nahi mila" cache mein ho sakta hai
  created.forEach((s) => updateTag(guestTag(s)));
  return { ok: true, created: created.length, skipped: marked.length - take.length, failed: take.length - created.length };
}
