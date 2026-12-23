'use server';

import { updateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { checkPassword, endSession, requireAdmin, startSession } from '@/lib/auth';
import { deleteGuestRow, guestTag, insertGuest, updateGuestRow } from '@/db/queries';
import { formValues, parseGuestForm, type GuestField, type GuestFormValues } from '@/lib/guest-form';

/* Har action pehle `requireAdmin()`: proxy ke baghair bhi koi action nahi chalta (DD-06, plan §9.4). */

export type LoginState = { error?: string };

export async function login(_: LoginState, form: FormData): Promise<LoginState> {
  const result = checkPassword(String(form.get('password') ?? ''));
  if (result === 'not-configured') {
    return { error: 'Server par ADMIN_PASSWORD (16+ huroof) aur SESSION_SECRET (32+) set nahi. OPERATIONS §3 dekhein.' };
  }
  if (result === 'wrong') {
    // Andaze se password aazmane walon ko dheema karne ke liye
    await new Promise((r) => setTimeout(r, 1000));
    return { error: 'Password ghalat hai.' };
  }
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
