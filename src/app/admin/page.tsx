import { Suspense } from 'react';
import { listGuests } from '@/db/queries';
import { eventKeys, groomKeys } from '@/config/wedding';
import { AdminHeader } from './_components/AdminHeader';
import { GuestList, type GuestItem } from './_components/GuestList';
import { ListSkeleton } from './_components/Skeletons';
import { eventLabel, groomLabel } from './_components/labels';

export default function AdminPage() {
  return (
    <>
      <AdminHeader title="Mehmaan" />
      <main className="mx-auto max-w-3xl p-4 pb-16">
        {/* Login (cookie) aur DB request ke waqt hi, is liye Suspense ke andar (Cache Components) */}
        <Suspense fallback={<ListSkeleton />}>
          <Guests />
        </Suspense>
      </main>
    </>
  );
}

async function Guests() {
  const rows = await listGuests();
  const guests: GuestItem[] = rows.map((r) => ({
    id: r.id,
    name: r.name,
    slug: r.slug,
    familyCount: r.familyCount,
    grooms: r.grooms,
    eventKeys: r.eventKeys,
    phone: r.phone,
    note: r.note,
  }));

  // Catering ke liye: har event mein kitne afraad (plan §7)
  const people = (keep: (g: GuestItem) => boolean) => guests.filter(keep).reduce((n, g) => n + g.familyCount, 0);
  const stats: { label: string; value: number; hint?: string }[] = [
    { label: 'Mehmaan', value: guests.length },
    { label: 'Afraad', value: people(() => true) },
    ...eventKeys.map((k) => ({ label: eventLabel(k), value: people((g) => g.eventKeys.includes(k)), hint: 'afraad' })),
  ];
  const byGroom = groomKeys.map((k) => ({ label: groomLabel(k), value: guests.filter((g) => g.grooms.includes(k)).length }));

  return (
    <div className="grid gap-4">
      <section aria-label="Total" className="grid grid-cols-2 gap-2 sm:grid-cols-5">
        {stats.map((s) => (
          <div key={s.label} className="rounded-xl border bg-card p-3">
            <p className="text-xs text-muted-foreground">
              {s.label}
              {s.hint && <span className="sr-only"> {s.hint}</span>}
            </p>
            <p className="text-2xl font-semibold tabular-nums">{s.value}</p>
          </div>
        ))}
        <p className="col-span-full text-xs text-muted-foreground">
          {byGroom.map((g) => `${g.label}: ${g.value} mehmaan`).join(' · ')} (dono ka mehmaan dono mein gina gaya). Event wale number afraad ke hain.
        </p>
      </section>
      <GuestList guests={guests} />
    </div>
  );
}
