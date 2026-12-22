'use client';

import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { GeometricPattern } from './patterns';
import { InlineScript } from './InlineScript';

/**
 * Bachao: JS der se aaye (slow net) to bhi lifafa dabane par card khul jaye.
 * React ke aane par `data-ready` lagta hai, phir ye kuch nahi karta.
 */
const fallback = `document.querySelector('[data-envelope]').addEventListener('click',function(){var el=this;if(el.dataset.ready)return;setTimeout(function(){if(el.dataset.ready)return;document.documentElement.classList.remove('locked');document.documentElement.classList.add('skip-env')},400)})`;

/** Poori screen ka lifafa: upar mehmaan ka naam, andar dulhe ka naam, mohar par "کھولیں" */
export function Envelope({ guestName, letter }: { guestName: string; letter: string }) {
  const overlay = useRef<HTMLDivElement>(null);
  const opened = useRef(false);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    if (overlay.current) overlay.current.dataset.ready = '1';
  }, []);

  const finish = () => {
    document.documentElement.classList.remove('locked');
    setGone(true);
    window.dispatchEvent(new CustomEvent('card:opened'));
  };

  // Poori screen par kahin bhi dabane se khul jata hai. Timeline khatam hone par hi lifafa hat-ta hai,
  // is liye useGSAP ki safai ki zaroorat nahi.
  const open = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    if (opened.current) return;
    opened.current = true;
    const q = gsap.utils.selector(el);

    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      window.dispatchEvent(new CustomEvent('card:reveal'));
      gsap.to(el, { autoAlpha: 0, duration: 0.4, onComplete: finish });
      return;
    }

    gsap
      .timeline({ onComplete: finish })
      .to(q('[data-env-seal]'), { autoAlpha: 0, duration: 0.35 })
      .to(q('[data-env-flap]'), { rotateX: 180, duration: 0.75, ease: 'power2.inOut' }, '-=0.05')
      .set(q('[data-env-flap]'), { zIndex: 0 }, '-=0.38')
      .to(q('[data-env-letter]'), { yPercent: -60, duration: 0.8, ease: 'power2.out' }, '-=0.15')
      .to(q('[data-env-text]'), { autoAlpha: 0, y: -10, duration: 0.4, stagger: 0.05 }, '<')
      .to(q('[data-env-open]'), { scale: 1.12, autoAlpha: 0, duration: 0.6, ease: 'power2.in' }, '+=0.25')
      .add(() => window.dispatchEvent(new CustomEvent('card:reveal')), '-=0.2')
      .to(el, { autoAlpha: 0, duration: 0.7, ease: 'power1.out' }, '-=0.25');
  };

  if (gone) return null;

  return (
    <>
      <div
        ref={overlay}
        data-envelope
        onClick={open}
        className="fixed inset-0 z-50 flex cursor-pointer flex-col items-center justify-center overflow-hidden bg-maroon-deep px-4 text-center"
      >
        <GeometricPattern id="pat-envelope" opacity={0.13} />

        <div className="relative" data-env-text>
          <p className="text-[1.05rem] leading-loose text-gold">بخدمت</p>
          <p className="text-[clamp(1.6rem,8vw,2.2rem)] leading-[1.9] text-balance text-gold-light">{guestName}</p>
        </div>

        <button type="button" data-env-open className="envelope relative mt-10" aria-label="دعوت نامہ کھولیں">
          {/* Lifafe ka pichla hissa */}
          <span className="env-back" />

          {/* Andar ka card */}
          <span className="env-letter" data-env-letter>
            <span className="text-[clamp(1.15rem,5.6vw,1.45rem)] leading-loose whitespace-nowrap text-maroon">{letter}</span>
          </span>

          {/* Samne wali jeb */}
          <svg className="env-front" viewBox="0 0 300 200" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 0L150 112L300 0V200H0Z" fill="#6a121b" />
            <path d="M0 200L143 101Q150 96 157 101L300 200Z" fill="#731721" />
          </svg>

          {/* Upar ka flap */}
          <span className="env-flap" data-env-flap>
            <svg viewBox="0 0 300 120" preserveAspectRatio="none" aria-hidden="true">
              <path d="M0 0H300L158 115Q150 121 142 115Z" fill="#7c1a25" />
              <path d="M10 0L145 108Q150 112 155 108L290 0" fill="none" stroke="var(--color-gold)" strokeWidth="1" />
            </svg>
          </span>

          {/* Mohar hi button hai */}
          <span className="env-seal" data-env-seal>
            <svg viewBox="0 0 100 100" aria-hidden="true">
              <path
                d="M50 3C62 2 70 7 79 12C90 18 94 28 96 40C99 53 95 63 90 74C84 86 74 92 62 95C50 99 38 97 27 92C14 86 8 77 4 64C1 51 3 40 8 29C14 17 23 9 34 5C39 3 44 4 50 3Z"
                fill="#c5a05a"
              />
              <circle cx="50" cy="50" r="38" fill="#cfad69" stroke="#96732f" strokeWidth="1.2" />
              <circle cx="50" cy="50" r="34.5" fill="none" stroke="#96732f" strokeWidth=".6" />
            </svg>
            <span>کھولیں</span>
          </span>
        </button>
      </div>
      <InlineScript html={fallback} />
    </>
  );
}
