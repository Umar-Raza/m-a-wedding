'use client';

import { useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { useGSAP } from '@gsap/react';
import { petals } from '@/lib/petals';

gsap.registerPlugin(useGSAP, ScrollTrigger, DrawSVGPlugin);

/**
 * Card ki saari scroll/reveal animations (pichle card ka animations.ts).
 * useGSAP page chhorne par sab khud saaf kar deta hai. Selectors sirf is wrapper ke andar dhoondte hain.
 */
export function CardMotion({ children }: { children: React.ReactNode }) {
  const scope = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      // "Reduce motion" wale phones par koi animation nahi: sab seedha dikhega
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const root = scope.current!;
        const hero = root.querySelector<HTMLElement>('[data-hero]');
        const heroDraw = hero ? gsap.utils.toArray<SVGPathElement>(hero.querySelectorAll('[data-draw]')) : [];
        const heroFade = hero ? hero.querySelectorAll('[data-fade]') : [];
        const heroItems = hero ? hero.querySelectorAll('[data-hero-item]') : [];
        const heroWipe = hero ? hero.querySelectorAll('[data-wipe]') : [];

        /* ---------- 1. Hero: lifafa khulte hi mehrab draw ho aur Bismillah ubhre ---------- */
        gsap.set(heroDraw, { drawSVG: '50% 50%' });
        gsap.set([heroFade, heroItems], { autoAlpha: 0 });
        gsap.set(heroWipe, { clipPath: 'inset(-5% 0% -5% 100%)' });

        const heroTl = gsap
          .timeline({ paused: true })
          .to(heroDraw, { drawSVG: '0% 100%', duration: 2, ease: 'power2.inOut', stagger: 0.25 })
          // Bismillah dayen se bayen, jaise likhi ja rahi ho
          .to(heroWipe, { clipPath: 'inset(-5% 0% -5% 0%)', duration: 1.8, ease: 'power1.inOut' }, '-=1.3')
          .to(heroFade, { autoAlpha: 1, duration: 0.8 }, '-=1.2')
          .fromTo(heroItems, { autoAlpha: 0 }, { autoAlpha: 1, duration: 1, stagger: 0.3 }, '-=1.4');

        const reveal = () => {
          heroTl.play();
          petals(34);
        };
        // Lifafa skip hua ho (?open ya JS der se aayi) to seedha chala do
        if (document.documentElement.classList.contains('skip-env')) heroTl.play();
        else window.addEventListener('card:reveal', reveal, { once: true });

        /* ---------- 2. Scroll par sections ubharte hain ---------- */
        gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((el) => {
          gsap.from(el, { autoAlpha: 0, duration: 0.9, scrollTrigger: { trigger: el, start: 'top 92%', once: true } });
        });

        /* ---------- 3. Naam: qalam se likhe jaane jaisa. Urdu hai, is liye dayen se bayen ---------- */
        gsap.utils.toArray<HTMLElement>('[data-write]').forEach((el) => {
          gsap.fromTo(
            el,
            { clipPath: 'inset(-30% -10% -30% 105%)', autoAlpha: 0.2 },
            {
              clipPath: 'inset(-30% -10% -30% -10%)',
              autoAlpha: 1,
              duration: 1.8,
              ease: 'power1.inOut',
              scrollTrigger: { trigger: el, start: 'top 85%', once: true },
            },
          );
        });

        /* ---------- 4. Hero ke bahar ki sunehri lakeerein scroll par draw hon ---------- */
        gsap.utils.toArray<SVGSVGElement>('svg').forEach((svg) => {
          if (hero?.contains(svg)) return;
          const paths = svg.querySelectorAll('[data-draw]');
          if (!paths.length) return;
          gsap.from(paths, {
            drawSVG: 0,
            duration: 1.6,
            ease: 'power2.inOut',
            stagger: 0.08,
            scrollTrigger: { trigger: svg, start: 'top 90%', once: true },
          });
        });

        /* ---------- 5. Jhalar upar se khulti hai ---------- */
        gsap.utils.toArray<SVGSVGElement>('[data-edge]').forEach((edge) => {
          gsap.from(edge, {
            scaleY: 0,
            transformOrigin: 'top',
            duration: 1,
            ease: 'back.out(2.5)',
            scrollTrigger: { trigger: edge, start: 'top 92%', once: true },
          });
        });

        /* ---------- 6. Button beech se dono taraf khulte hain ---------- */
        gsap.utils.toArray<HTMLElement>('[data-unroll]').forEach((btn) => {
          gsap.from(btn, {
            clipPath: 'inset(0 42% 0 42%)',
            autoAlpha: 0,
            duration: 0.9,
            ease: 'power3.out',
            clearProps: 'all',
            scrollTrigger: { trigger: btn, start: 'top 92%', once: true },
          });
        });

        // Fonts load hone aur lifafa hatne ke baad positions dobara naapo
        const refresh = () => ScrollTrigger.refresh();
        document.fonts?.ready.then(refresh);
        window.addEventListener('card:opened', refresh, { once: true });

        return () => {
          window.removeEventListener('card:reveal', reveal);
          window.removeEventListener('card:opened', refresh);
        };
      });

      return () => mm.revert();
    },
    { scope },
  );

  return <div ref={scope}>{children}</div>;
}
