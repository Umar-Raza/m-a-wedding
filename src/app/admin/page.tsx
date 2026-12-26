import { Suspense } from 'react';
import { listGuests } from '@/db/queries';
import { eventKeys, groomKeys } from '@/config/wedding';
import { AdminHeader } from './_components/AdminHeader';
import { GuestList, type GuestItem } from './_components/GuestList';
import { ListSkeleton } from './_components/Skeletons';
import { eventLabel, groomLabel } from './_components/labels';
import { isFullFamily } from '@/lib/guest-form';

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
  // "Poori family" ki ginti nahi hoti (familyCount 0): woh alag "+ N family" mein
  const people = (keep: (g: GuestItem) => boolean) => guests.filter(keep).reduce((n, g) => n + g.familyCount, 0);
  const families = (keep: (g: GuestItem) => boolean) => guests.filter((g) => keep(g) && isFullFamily(g.familyCount)).length;
  const stats: { label: string; value: number; families?: number; hint?: string }[] = [
    { label: 'Mehmaan', value: guests.length },
    { label: 'Afraad', value: people(() => true), families: families(() => true) },
    ...eventKeys.map((k) => {
      const keep = (g: GuestItem) => g.eventKeys.includes(k);
      return { label: eventLabel(k), value: people(keep), families: families(keep), hint: 'afraad' };
    }),
  ];
  const byGroom = groomKeys.map((k) => ({ label: groomLabel(k), value: guests.filter((g) => g.grooms.includes(k)).length }));

  return (
    <div className="grid gap-4">
      {/* Mobile: upar 2 total, neeche 3 events ek line mein (6 khanon ka grid). sm se 5 barabar. */}
      <section aria-label="Total" className="grid grid-cols-6 gap-2 sm:grid-cols-5">
        {stats.map((s, i) => (
          <div key={s.label} className={`rounded-xl border bg-card p-3 ${i < 2 ? 'col-span-3' : 'col-span-2'} sm:col-span-1`}>
            <p className="truncate text-xs text-muted-foreground">
              {s.label}
              {s.hint && <span className="sr-only"> {s.hint}</span>}
            </p>
            <p className="text-2xl font-semibold tabular-nums">{s.value}</p>
            {s.families ? <p className="text-xs text-muted-foreground tabular-nums">+ {s.families} family</p> : null}
          </div>
        ))}
        <p className="col-span-full text-xs text-muted-foreground">
          {byGroom.map((g) => `${g.label}: ${g.value} mehmaan`).join(' · ')} (dono ka mehmaan dono mein gina gaya). Event wale number afraad ke hain; &quot;+ family&quot; woh mehmaan jin ki poori family bulayi hai (ginti nahi).
        </p>
      </section>
      <GuestList guests={guests} />
    </div>
  );
}
