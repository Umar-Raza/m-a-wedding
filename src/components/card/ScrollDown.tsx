'use client';

/** Hero ke neeche ka teer: dawat tak scroll. Link nahi, taake URL mein #dawat na lage. */
export function ScrollDown() {
  const go = () => {
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById('dawat')?.scrollIntoView({ behavior: still ? 'auto' : 'smooth' });
  };

  return (
    <button type="button" className="hero-down" onClick={go} aria-label="نیچے دیکھیں" data-hero-item>
      <svg
        viewBox="0 0 24 14"
        fill="none"
        stroke="var(--color-gold-light)"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M3 2.5L12 11L21 2.5" />
      </svg>
    </button>
  );
}
