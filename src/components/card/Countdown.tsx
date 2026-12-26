'use client';

import { useEffect, useRef } from 'react';

interface Target {
  title: string;
  /** ISO waqt */
  start: string;
  end: string;
}

const units = [
  { key: 'd', label: 'Days' },
  { key: 'h', label: 'Hours' },
  { key: 'm', label: 'Minutes' },
  { key: 's', label: 'Seconds' },
];
// Har hindse ke gird chhoti mehrab. Lakeer choti se shuru ho kar ghari ki tarah ghoomti hai.
const arch = 'M40 2C42 9 46 12.5 52 15C62 19 78 24 78 42V97H2V42C2 24 18 19 28 15C34 12.5 38 9 40 2Z';
// React in hindson ke andar kabhi haath nahi lagata; neeche wala code inhein khud badalta hai
const zero = { __html: '<b>0</b>' };

/**
 * Mehmaan ke pehle aane wale event tak countdown (plan §6.5).
 * Kaun sa event, ye browser mein tay hota hai (server par "abhi" ka waqt nahi lete), is liye sab DOM se.
 */
export function Countdown({ targets }: { targets: Target[] }) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !targets.length) return;

    const grid = root.querySelector<HTMLElement>('[data-countdown-grid]')!;
    const done = root.querySelector<HTMLElement>('[data-countdown-done]')!;
    const showDone = (title: string) => {
      done.textContent = `الحمدللہ، آج ${title} ہے`;
      grid.hidden = true;
      done.hidden = false;
    };

    // Pehla event jo abhi khatam nahi hua. Sab ho chuke hon to aakhri.
    const now = Date.now();
    const next = targets.find((t) => Date.parse(t.end) > now) ?? targets[targets.length - 1];
    const target = Date.parse(next.start);

    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const tiles = Array.from(root.querySelectorAll<HTMLElement>('[data-unit]')).map((el) => ({
      key: el.dataset.unit!,
      run: el.querySelector<SVGPathElement>('[data-run]')!,
      digits: Array.from(el.querySelectorAll<HTMLElement>('[data-digit]')),
    }));
    const timers = new Set<ReturnType<typeof setTimeout>>();
    const later = (fn: () => void, ms: number) => {
      const id = setTimeout(() => {
        timers.delete(id);
        fn();
      }, ms);
      timers.add(id);
    };

    /** Purana hinda neeche utar jata hai, naya upar se aata hai */
    const roll = (cell: HTMLElement, value: string, duration = 520) => {
      if (cell.dataset.value === value) return;
      cell.dataset.value = value;
      const old = cell.lastElementChild as HTMLElement;
      if (still || document.hidden) {
        cell.replaceChildren(old);
        old.textContent = value;
        return;
      }
      const fresh = document.createElement('b');
      fresh.textContent = value;
      cell.replaceChildren(old, fresh);
      old.animate(
        [
          { transform: 'none', opacity: 1, filter: 'blur(0)' },
          { transform: 'translateY(110%) scale(.8)', opacity: 0, filter: 'blur(3px)' },
        ],
        { duration: duration * 0.7, easing: 'cubic-bezier(.5,0,.8,.4)', fill: 'forwards' },
      ).onfinish = () => old.remove();
      fresh.animate(
        [
          { transform: 'translateY(-110%) scale(.8)', opacity: 0, filter: 'blur(3px)' },
          { transform: 'none', opacity: 1, filter: 'blur(0)' },
        ],
        { duration, easing: 'cubic-bezier(.2,1.35,.4,1)' },
      );
    };

    const read = () => {
      const left = Math.max(0, target - Date.now());
      const s = Math.floor(left / 1000) % 60;
      return {
        left,
        text: {
          d: Math.floor(left / 86_400_000),
          h: Math.floor(left / 3_600_000) % 24,
          m: Math.floor(left / 60_000) % 60,
          s,
        } as Record<string, number>,
        // Sirf second wali mehrab ki lakeer chalti hai, har minute mein ek chakkar
        part: { d: 1, h: 1, m: 1, s: (s + 1) / 60 } as Record<string, number>,
      };
    };

    let started = false;
    let tickTimer: ReturnType<typeof setTimeout> | undefined;

    const tick = () => {
      const now = read();
      if (now.left <= 0) return showDone(next.title);
      if (started) {
        for (const t of tiles) {
          const text = String(now.text[t.key]).padStart(2, '0');
          t.digits.forEach((cell, i) => roll(cell, text[i]));
          t.run.style.strokeDashoffset = String(1 - now.part[t.key]);
        }
      }
      // Agle second ke theek shuru mein
      tickTimer = setTimeout(tick, (now.left % 1000) + 5);
    };
    const restart = () => {
      clearTimeout(tickTimer);
      tick();
    };

    /** Pehli dafa nazar aane par: hindse tezi se ghoom kar apni jagah rukte hain */
    const spin = () => {
      const now = read();
      tiles.forEach((t, ti) => {
        t.run.style.transition = 'stroke-dashoffset 1.6s cubic-bezier(.3,0,.2,1)';
        t.run.style.strokeDashoffset = String(1 - now.part[t.key]);
        later(() => (t.run.style.transition = ''), 1700);
        const text = String(now.text[t.key]).padStart(2, '0');
        t.digits.forEach((cell, i) => {
          const steps = 5 + ti * 2 + i * 2;
          for (let n = 0; n < steps; n++) {
            later(() => roll(cell, String((Number(text[i]) + steps - 1 - n) % 10), n === steps - 1 ? 650 : 170), n * 95);
          }
        });
      });
      later(() => {
        started = true;
        restart();
      }, 1700);
    };

    let io: IntersectionObserver | undefined;
    tick();
    if (still) {
      started = true;
      restart();
    } else {
      io = new IntersectionObserver(
        (entries) => {
          if (!entries.some((x) => x.isIntersecting)) return;
          io?.disconnect();
          spin();
        },
        { threshold: 0.5 },
      );
      io.observe(grid);
    }

    const onVisible = () => {
      if (!document.hidden && started) restart();
    };
    document.addEventListener('visibilitychange', onVisible);

    return () => {
      clearTimeout(tickTimer);
      timers.forEach(clearTimeout);
      io?.disconnect();
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [targets]);

  if (!targets.length) return null;

  return (
    <div ref={rootRef} className="relative mt-14 text-gold-light" data-reveal>
      <div data-countdown-grid role="timer" aria-label="Countdown">
        <p lang="en" className="text-[1.4rem] tracking-wide">
          Countdown
        </p>
        {/* Labels English mein hain, is liye tarteeb bhi English wali: Days baayein, Seconds daayein */}
        <div dir="ltr" className="mx-auto mt-4 grid max-w-[360px] grid-cols-4 gap-2.5">
          {units.map((u) => (
            <div key={u.key}>
              <div className="tile" data-unit={u.key}>
                <svg viewBox="0 0 80 99" aria-hidden="true">
                  <path d={arch} className="track" />
                  <path d={arch} className="run" pathLength="1" data-run />
                </svg>
                <div className="digits">
                  <span className="digit" data-digit dangerouslySetInnerHTML={zero} />
                  <span className="digit" data-digit dangerouslySetInnerHTML={zero} />
                </div>
              </div>
              <p lang="en" className="mt-1.5 text-[0.85rem] tracking-wide">
                {u.label}
              </p>
            </div>
          ))}
        </div>
      </div>
      <p className="text-[1.3rem]" data-countdown-done hidden />
    </div>
  );
}
