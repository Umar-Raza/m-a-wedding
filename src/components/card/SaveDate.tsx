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
          <p className="flex flex-wrap justify-center gap-x-7 text-[1.2rem]">
            {wedding.contact.phones.map((n) => (
              <a
                key={n}
                dir="ltr"
                className="py-1 font-serif whitespace-nowrap text-maroon underline decoration-gold underline-offset-8"
                href={tel(n)}
                aria-label={`کال کریں ${n}`}
              >
                {n}
              </a>
            ))}
          </p>
        </div>
      </div>
    </section>
  );
}
