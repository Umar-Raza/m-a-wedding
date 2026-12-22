/**
 * Card ke naqsh: pichle card ke Astro patterns ka React roop (DD-10).
 * `data-draw` wali lakeerein aur `data-fade` CardMotion (GSAP) mein animate hoti hain.
 */

/** Sitara aur saleeb: purani masjidon ki kashi-kari wala naqsh. Sitaron ki nok milti hai, beech mein saleeb khud banti hai. */
export function GeometricPattern({ id, color = 'var(--color-gold)', opacity = 0.16 }: { id: string; color?: string; opacity?: number }) {
  const s = 48;
  const star = (R: number) =>
    Array.from({ length: 16 }, (_, i) => {
      const a = (i * 22.5 * Math.PI) / 180;
      const r = i % 2 === 0 ? R : R * 0.7654;
      return `${(s / 2 + r * Math.cos(a)).toFixed(2)},${(s / 2 + r * Math.sin(a)).toFixed(2)}`;
    }).join(' ');

  return (
    <svg className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true" style={{ color, opacity }}>
      <defs>
        <pattern id={id} width={s} height={s} patternUnits="userSpaceOnUse">
          <polygon points={star(s / 2)} fill="none" stroke="currentColor" strokeWidth="1" />
          <polygon points={star(s / 5)} fill="none" stroke="currentColor" strokeWidth="0.8" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

/** Mughal (ogee) mehrab ka frame */
export function MughalArch({ className = '' }: { className?: string }) {
  const outer = 'M8 356V150C8 92 62 70 104 56C128 48 142 34 150 12C158 34 172 48 196 56C238 70 292 92 292 150V356';
  const inner = 'M20 356V154C20 104 68 84 108 70C130 62 143 50 150 32C157 50 170 62 192 70C232 84 280 104 280 154V356';
  // Andar wali kangoray daar mehrab
  const cusp =
    'M36 356V170C36 156 46 150 52 150C52 136 62 128 70 128C72 112 86 104 96 106C102 92 118 86 128 90C134 78 144 70 150 62C156 70 166 78 172 90C182 86 198 92 204 106C214 104 228 112 230 128C238 128 248 136 248 150C254 150 264 156 264 170V356';

  return (
    <svg
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
      viewBox="0 0 300 360"
      preserveAspectRatio="xMidYMid meet"
      fill="none"
      aria-hidden="true"
    >
      <g stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        <path data-draw d={outer} strokeWidth="2.2" />
        <path data-draw d={inner} strokeWidth="1" />
        <path data-draw d={cusp} strokeWidth="0.8" opacity="0.7" />
      </g>
      {/* Upar ka kalas */}
      <g fill="currentColor" data-fade>
        <path d="M150 0L155 7L150 12L145 7Z" />
        <circle cx="150" cy="16" r="1.6" />
      </g>
    </svg>
  );
}

/** Kangoora: section ke upar latakti jhalar, upar wale section ke rang mein. Section ke bilkul shuru mein lagayen. */
export function Edge({ color }: { color: string }) {
  const n = 13;
  const w = 30;
  const scallop = (x: number) => `C${x + w - 2} 11 ${x + w / 2 + 4} 9 ${x + w / 2} 18C${x + w / 2 - 4} 9 ${x + 2} 11 ${x} 0`;
  const line = (x: number) => `M${x} 5C${x + 2} 16 ${x + w / 2 - 4} 14 ${x + w / 2} 23C${x + w / 2 + 4} 14 ${x + w - 2} 16 ${x + w} 5`;
  const tiles = Array.from({ length: n }, (_, i) => i * w);

  return (
    <svg data-edge className="absolute inset-x-0 -top-px w-full" viewBox={`0 0 ${n * w} 26`} aria-hidden="true" style={{ overflow: 'visible' }}>
      <rect y="-3" width={n * w} height="3.5" fill={color} />
      <path d={tiles.map((x) => `M${x + w} 0${scallop(x)}Z`).join('')} fill={color} />
      <path d={tiles.map(line).join('')} fill="none" stroke="var(--color-gold)" strokeWidth="1" />
    </svg>
  );
}

/** Do lakeeren, beech mein ek sitara */
export function Divider({ className = '' }: { className?: string }) {
  return (
    <svg className={`mx-auto block w-40 ${className}`} viewBox="0 0 160 16" fill="none" aria-hidden="true">
      <path data-draw d="M66 8H0" stroke="currentColor" />
      <path data-draw d="M94 8H160" stroke="currentColor" />
      <g fill="currentColor" transform="translate(80 8)" data-fade>
        <rect x="-5" y="-5" width="10" height="10" />
        <rect x="-5" y="-5" width="10" height="10" transform="rotate(45)" />
      </g>
    </svg>
  );
}
