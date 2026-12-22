import { wedding } from '@/config/wedding';
import { Divider, Edge, GeometricPattern } from './patterns';

export function Footer() {
  const { developer, closing } = wedding;
  const contact = `https://wa.me/${developer.whatsapp}?text=${encodeURIComponent(developer.message)}`;

  return (
    <footer className="relative bg-maroon-deep px-6 pt-20 text-center">
      <GeometricPattern id="pat-footer" opacity={0.13} />
      <Edge color="var(--color-cream)" />
      <div className="relative" data-reveal>
        <p className="text-[1.15rem] text-balance text-gold-light">اللہ تعالیٰ اس رشتے کو بابرکت بنائے، آمین</p>
        <Divider className="my-5 text-gold" />
        <p className="text-[1rem] text-cream/80">{closing.label}</p>
        <p className="text-[1.25rem] text-cream">{closing.name}</p>
      </div>

      {/* Card yahan khatam; lakeer ke neeche sirf banane wale ka naam */}
      <div className="relative -mx-6 mt-14 border-t border-gold/40">
        <a
          lang="en"
          className="block px-2 pt-4 pb-[max(1.1rem,env(safe-area-inset-bottom))] text-[clamp(0.78rem,3.6vw,0.85rem)] leading-[1.6] whitespace-nowrap text-cream/75"
          href={contact}
          target="_blank"
          rel="noopener"
        >
          Designed &amp; developed by{' '}
          <span className="font-bold text-gold-light italic underline decoration-gold/60 underline-offset-4">{developer.name}</span>
          <svg
            className="ms-1.5 inline-block h-[0.75em] w-[0.75em] text-gold-light"
            viewBox="0 0 12 12"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M2 10L10 2M4 2H10V8" />
          </svg>
        </a>
      </div>
    </footer>
  );
}
