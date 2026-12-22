import { GeometricPattern, MughalArch } from './patterns';

/** "/" aur 404 ka sada page: mehrab mein do lines. Kisi mehmaan ka naam kabhi nahi (DD-09). */
export function Notice({ title, body }: { title: string; body: string }) {
  return (
    <main className="relative flex min-h-svh flex-col items-center justify-center overflow-hidden bg-maroon-deep px-6 text-center">
      <GeometricPattern id="pat-notice" opacity={0.13} />
      <div className="relative w-full max-w-[300px]">
        <div className="relative mx-auto aspect-[300/360] w-full text-gold">
          <MughalArch />
          <div className="absolute inset-x-[16%] top-[30%] bottom-[8%] flex flex-col items-center justify-center">
            <p className="text-[clamp(1.4rem,6.5vw,1.75rem)] leading-[1.9] text-balance text-gold-light">{title}</p>
            <p className="mt-3 text-[1rem] leading-loose text-balance text-cream/85">{body}</p>
          </div>
        </div>
      </div>
    </main>
  );
}
