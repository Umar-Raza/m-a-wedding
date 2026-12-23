import type { Metadata } from 'next';
import { AdminHeader } from '../_components/AdminHeader';
import { GuestForm } from '../_components/GuestForm';
import { createGuest } from '../actions';

export const metadata: Metadata = { title: 'Naya mehmaan | M & A Wedding' };

// Form mein koi raaz nahi, is liye page static hai. Login ka pehra proxy.ts, aur save par createGuest khud check karta hai.
export default function NewGuestPage() {
  return (
    <>
      <AdminHeader title="Naya mehmaan" back />
      <main className="mx-auto max-w-3xl p-4 pb-16">
        <GuestForm action={createGuest} />
      </main>
    </>
  );
}
