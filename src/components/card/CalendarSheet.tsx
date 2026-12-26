'use client';

import { useEffect, useRef, useState } from 'react';

export interface CalendarItem {
  key: string;
  title: string;
  /** "اتوار 31 جنوری" */
  date: string;
  /** "8:00 PM", Urdu jumle ke andar alag (bdi) taake ulta "PM 8:00" na ho */
  time: string;
  google: string;
  ics: string;
}

function When({ item }: { item: CalendarItem }) {
  return (
    <>
      {item.date}، <bdi lang="en">{item.time}</bdi>
    </>
  );
}

/**
 * "Add to Calendar": dabane par neeche se sheet. Section ka ek hi ishara (DD-10).
 * JS na ho to link seedha pehle event ka Google Calendar kholta hai.
 */
export function CalendarSheet({
  items,
  leaf,
  summary,
}: {
  items: CalendarItem[];
  leaf: { month: string; day: string };
  summary: string;
}) {
  const sheet = useRef<HTMLDialogElement>(null);
  // iPhone / Mac par Apple wala option pehle
  const [appleFirst, setAppleFirst] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- browser ka pata sirf yahan chalta hai
    setAppleFirst(/iPhone|iPad|iPod|Macintosh/i.test(navigator.userAgent));
  }, []);

  const open = (e: React.MouseEvent) => {
    if (!sheet.current?.showModal) return;
    e.preventDefault();
    sheet.current.showModal();
  };

  // Pas-e-manzar (backdrop) ya kisi option par dabane se band
  const onSheetClick = (e: React.MouseEvent) => {
    const t = e.target as HTMLElement;
    if (t === sheet.current || t.closest('[data-cal]')) sheet.current?.close();
  };

  // Kai events hon to button chhote (do ek line mein), is liye label bhi chhote
  const short = items.length > 1;
  const options = (item: CalendarItem) => {
    const google = (
      <a key="g" className="btn btn-solid" href={item.google} target="_blank" rel="noopener" data-cal>
        <span lang="en">{short ? 'Google' : 'Google Calendar'}</span>
      </a>
    );
    const apple = (
      <a key="a" className="btn btn-solid" href={item.ics} data-cal>
        <span lang="en">{short ? 'Apple' : 'Apple / Outlook'}</span>
      </a>
    );
    return appleFirst ? [apple, google] : [google, apple];
  };

  return (
    <>
      <a className="cal" href={items[0].google} target="_blank" rel="noopener" onClick={open} data-reveal>
        <span className="leaf" aria-hidden="true">
          <span lang="en">{leaf.month}</span>
          <b>{leaf.day}</b>
        </span>
        <span>
          <b lang="en" className="block text-[1.2rem] leading-[1.9] text-maroon">
            Add to Calendar
          </b>
          <span lang="en" className="mt-1 block text-[0.85rem] leading-snug text-ink/80">
            {summary}
          </span>
        </span>
      </a>

      <dialog ref={sheet} className="sheet" aria-label="Add to Calendar" onClick={onSheetClick}>
        <p lang="en" className="text-[1.3rem] text-maroon">
          Add to Calendar
        </p>

        {items.length === 1 ? (
          <>
            <p className="text-[1rem] text-ink/80">
              {items[0].title}، <When item={items[0]} />
            </p>
            <div className="mt-5 space-y-3">{options(items[0])}</div>
          </>
        ) : (
          <ul className="mt-2 divide-y divide-gold/50">
            {items.map((item) => (
              <li key={item.key} className="py-4">
                <p className="text-[1.15rem] text-maroon">
                  {item.title}{' '}
                  <span className="text-[0.9rem] text-ink/80">
                    · <When item={item} />
                  </span>
                </p>
                <div className="mt-2 grid grid-cols-2 gap-2 [&_.btn]:h-12 [&_.btn]:text-[0.95rem]">{options(item)}</div>
              </li>
            ))}
          </ul>
        )}

        <button type="button" className="btn mt-3" data-cal>
          بند کریں
        </button>
      </dialog>
    </>
  );
}
