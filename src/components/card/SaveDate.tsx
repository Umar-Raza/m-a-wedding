import { wedding, type WeddingEvent } from '@/config/wedding';
import { googleCalendarUrl } from '@/lib/calendar';
import { dateParts, eventStart, formatTimeEn } from '@/lib/time';
import { Edge } from './patterns';
import { CalendarSheet, type CalendarItem } from './CalendarSheet';

const tel = (n: string) => `tel:+92${n.replace(/\D/g, '').replace(/^0/, '')}`;

/** Calendar mein sirf mehmaan ke events (plan §6.6), aur rabte ke numbers */
export function SaveDate({ events }: { events: WeddingEvent[] }) {
  const items: CalendarItem[] = events.map((e) => {
    const start = eventStart(e);
    const { weekday, day, month } = dateParts(start);
    return {
      key: e.key,
      title: e.title,
      date: `${weekday} ${day} ${month}`,
      time: formatTimeEn(start),
      google: googleCalendarUrl(e),
      ics: `/calendar/${e.key}.ics`,
    };
  });

  const first = events[0];
  const { day } = dateParts(eventStart(first));
  // Calendar ke patte par angrezi mahina, jaise phone ke calendar mein: "JAN"
  const month = new Intl.DateTimeFormat('en-GB', { month: 'short', timeZone: 'Asia/Karachi' }).format(eventStart(first));
  // English mein: "Mehndi & Walima", "Mehndi, Baraat & Walima", ek ho to "Walima · 2 February 2027"
  const names = events.map((e) => e.en);
  const summary =
    names.length === 1
      ? `${names[0]} · ${new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Karachi' }).format(eventStart(first))}`
      : `${names.slice(0, -1).join(', ')} & ${names.at(-1)}`;

  return (
    <section className="relative px-6 pt-20 pb-16 text-center">
      <Edge color="var(--color-maroon)" />
      <div className="mx-auto max-w-[340px]">
        <CalendarSheet items={items} leaf={{ month, day }} summary={summary} />

        <div className="mt-10" data-reveal>
          <p lang="en" className="text-[1.2rem] tracking-wide text-maroon">
            Contact
          </p>
          {/* Sab numbers ek line mein, har naam ke neeche us ka number. Jagah kam ho to agli line. */}
          <ul className="mt-3 flex flex-wrap items-start justify-center gap-x-6 gap-y-3">
            {wedding.contact.phones.map((p) => (
              <li key={p.number} className="flex flex-col items-center">
                <span className="text-[1.05rem] text-ink/80">{p.name}</span>
                <a
                  dir="ltr"
                  className="inline-block py-1 font-serif text-[1.1rem] whitespace-nowrap text-maroon underline decoration-gold underline-offset-8"
                  href={tel(p.number)}
                  aria-label={`${p.name} کو کال کریں ${p.number}`}
                >
                  {p.number}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
