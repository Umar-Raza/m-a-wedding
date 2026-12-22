import type { WeddingEvent } from '@/config/wedding';
import { dateParts, eventEnd, eventStart, formatTimeUr, mapLink } from '@/lib/time';
import { Edge, GeometricPattern } from './patterns';
import { Countdown } from './Countdown';

/** Sirf mehmaan ke events, tareekh ke hisab se (shart 3). Har event ek mehrab, har mehrab mein ek hi button. */
export function Events({ events }: { events: WeddingEvent[] }) {
  return (
    <section className="relative bg-maroon px-5 pt-24 pb-16 text-center">
      <GeometricPattern id="pat-events" opacity={0.14} />
      <Edge color="var(--color-cream)" />

      {events.map((event) => {
        const start = eventStart(event);
        const { weekday, day, month, year } = dateParts(start);
        return (
          <article key={event.key} className="mehrab" data-reveal>
            {/* Mehrab ki chhat; neeche wala hissa .mehrab-body hai */}
            <svg className="block w-full" viewBox="0 0 300 120" aria-hidden="true">
              <path
                d="M1 121V104C1 64 58 48 104 38C128 32 142 22 150 4C158 22 172 32 196 38C242 48 299 64 299 104V121"
                fill="var(--color-cream)"
                stroke="var(--color-gold)"
                strokeWidth="1.6"
              />
              <path
                d="M8 121V106C8 70 64 55 108 45C130 40 143 31 150 18C157 31 170 40 192 45C236 55 292 70 292 106V121"
                fill="none"
                stroke="var(--color-gold)"
                strokeWidth="0.8"
              />
            </svg>

            <div className="mehrab-body">
              <h2 className="text-[2.6rem] leading-[1.9] text-maroon">{event.title}</h2>

              <p className="mt-4 text-[1.2rem]">{weekday}</p>
              <p className="font-serif text-[4rem] leading-[1.1] text-maroon">{day}</p>
              <p className="text-[1.2rem]">
                {month} {year}
              </p>
              <p className="mt-2 text-[1.15rem]">
                {event.meal && `${event.meal}، `}
                {formatTimeUr(start)}
              </p>

              <hr className="mx-auto my-6 w-24 border-gold" />

              <p className="text-[1.35rem] text-maroon">{event.venue}</p>
              <p className="mx-auto max-w-[17rem] text-[1rem] text-balance text-ink/85">{event.address}</p>

              <a className="btn btn-solid mt-6" href={mapLink(event)} target="_blank" rel="noopener" data-unroll>
                <svg className="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <path d="M12 21.5s-7-6.4-7-12a7 7 0 0 1 14 0c0 5.6-7 12-7 12z" />
                  <circle cx="12" cy="9.5" r="2.4" />
                </svg>
                لوکیشن دیکھیں
              </a>
            </div>
          </article>
        );
      })}

      <Countdown
        targets={events.map((e) => ({
          title: e.title,
          start: eventStart(e).toISOString(),
          end: eventEnd(e).toISOString(),
        }))}
      />
    </section>
  );
}
