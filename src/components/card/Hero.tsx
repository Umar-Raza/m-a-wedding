import Image from 'next/image';
import bismillah from '@/assets/bismillah.webp';
import { GeometricPattern, MughalArch } from './patterns';
import { ScrollDown } from './ScrollDown';

// Surah Ar-Rum 30:21, tarjuma Kanz ul Irfan (dawateislami.net/quran)
const ayat = {
  ar: 'وَ مِنْ اٰیٰتِهٖۤ اَنْ خَلَقَ لَكُمْ مِّنْ اَنْفُسِكُمْ اَزْوَاجًا لِّتَسْكُنُوْۤا اِلَیْهَا وَ جَعَلَ بَیْنَكُمْ مَّوَدَّةً وَّ رَحْمَةًؕ-اِنَّ فِیْ ذٰلِكَ لَاٰیٰتٍ لِّقَوْمٍ یَّتَفَكَّرُوْنَ',
  ur: 'اور اس کی نشانیوں سے ہے کہ اس نے تمہارے لئے تمہاری ہی جنس سے جوڑے بنائے تاکہ تم ان کی طرف آرام پاؤ اور تمہارے درمیان محبت اور رحمت رکھی۔ بے شک اس میں غوروفکر کرنے والوں کیلئے نشانیاں ہیں۔',
  source: 'سورۃ الروم، آیت ۲۱',
};

/** Pehli screen: mehrab mein Bismillah, neeche ayat aur tarjuma. Poori ek screen mein aata hai. */
export function Hero() {
  return (
    <section className="hero relative flex flex-col overflow-hidden bg-maroon-deep px-5 text-center" data-hero>
      <GeometricPattern id="pat-hero" opacity={0.13} />

      {/* Mehrab ke andar Bismillah. Likhai ke baad jitni jagah bache, mehrab utni bari hoti hai. */}
      <div className="hero-top relative">
        <div className="hero-arch text-gold">
          {/* Mehrab ke andar sada rang, taake naqsh khattati ke peeche na aaye */}
          <svg className="absolute inset-0 h-full w-full" viewBox="0 0 300 360" aria-hidden="true">
            <path
              d="M8 356V150C8 92 62 70 104 56C128 48 142 34 150 12C158 34 172 48 196 56C238 70 292 92 292 150V356Z"
              fill="var(--color-maroon)"
            />
            <path d="M2 356.5H298" stroke="var(--color-gold)" strokeWidth="2.2" />
          </svg>
          <MughalArch />
          <div className="absolute inset-x-[17.5%] top-[36%] bottom-[16%] grid place-items-center">
            <Image src={bismillah} alt="بسم اللہ الرحمٰن الرحیم" priority className="h-auto w-full" data-wipe />
          </div>
        </div>
      </div>

      <div className="relative mx-auto max-w-sm" data-hero-item>
        <p lang="ar" className="hero-ayah text-balance text-gold-light">
          {ayat.ar}
        </p>
        <p lang="ur" className="hero-tarjuma text-balance text-cream/90">
          <span className="text-gold-light">ترجمہ کنزالعرفان:</span> {ayat.ur}
        </p>
        <p lang="ur" className="hero-source text-gold">
          {ayat.source}
        </p>
      </div>

      <ScrollDown />
    </section>
  );
}
