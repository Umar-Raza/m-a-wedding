import type { Metadata } from 'next';
import { AdminHeader } from '../_components/AdminHeader';
import { ImportForm } from '../_components/ImportForm';

export const metadata: Metadata = { title: 'CSV import | M & A Wedding' };

// Page mein koi raaz nahi. Login ka pehra proxy.ts, aur preview/save ke actions khud check karte hain.
export default function ImportPage() {
  return (
    <>
      <AdminHeader title="CSV se mehmaan" back />
      <main className="mx-auto max-w-3xl p-4 pb-16">
        <ImportForm />
      </main>
    </>
  );
}
