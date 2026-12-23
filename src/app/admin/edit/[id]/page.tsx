import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { getGuestById } from '@/db/queries';
import { AdminHeader } from '../../_components/AdminHeader';
import { GuestForm } from '../../_components/GuestForm';
import { FormSkeleton } from '../../_components/Skeletons';
import { updateGuest } from '../../actions';

export const metadata: Metadata = { title: 'Edit | M & A Wedding' };

export default function EditGuestPage({ params }: PageProps<'/admin/edit/[id]'>) {
  return (
    <>
      <AdminHeader title="Mehmaan edit" back />
      <main className="mx-auto max-w-3xl p-4 pb-16">
        {/* Login (cookie) aur DB request ke waqt hi, is liye Suspense ke andar (Cache Components) */}
        <Suspense fallback={<FormSkeleton />}>
          <EditGuest params={params} />
        </Suspense>
      </main>
    </>
  );
}

async function EditGuest({ params }: Pick<PageProps<'/admin/edit/[id]'>, 'params'>) {
  const { id } = await params;
  const guest = await getGuestById(id);
  if (!guest) notFound();
  return (
    <GuestForm
      action={updateGuest.bind(null, guest.id)}
      slug={guest.slug}
      defaults={{
        name: guest.name,
        familyCount: guest.familyCount,
        grooms: guest.grooms,
        eventKeys: guest.eventKeys,
        phone: guest.phone,
        note: guest.note,
      }}
    />
  );
}
