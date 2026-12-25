import { wedding, type WeddingEvent } from '@/config/wedding';
import { googleCalendarUrl } from '@/lib/calendar';
import { dateParts, eventStart, formatTimeUr } from '@/lib/time';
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
      when: `${weekday} ${day} ${month}، ${formatTimeUr(start)}`,
      google: googleCalendarUrl(e),
      ics: `/calendar/${e.key}.ics`,
    };
  });

  const first = events[0];
  const { day, month, year, weekday } = dateParts(eventStart(first));
  const summary =
    events.length === 1 ? `${weekday}، ${day} ${month} ${year}` : events.map((e) => e.title).join('، ');

  return (
    <section className="relative px-6 pt-20 pb-16 text-center">
      <Edge color="var(--color-maroon)" />
      <div className="mx-auto max-w-[340px]">
        <CalendarSheet items={items} leaf={{ month, day }} summary={summary} />

        <div className="mt-10" data-reveal>
          <p className="text-[1.15rem]">رابطہ</p>
          <ul className="mt-3 flex flex-col items-center gap-4">
            {wedding.contact.phones.map((p) => (
              <li key={p.number}>
                <p className="text-[1.05rem] text-ink/80">{p.name}</p>
                <a
                  dir="ltr"
                  className="inline-block py-1 font-serif text-[1.2rem] whitespace-nowrap text-maroon underline decoration-gold underline-offset-8"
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
