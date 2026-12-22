import localFont from 'next/font/local';
import { Bodoni_Moda } from 'next/font/google';

/* Pichle card (D:\Mubashar wedding card) wale fonts (DD-10). Har font ka CSS variable <html> par lagta hai. */

// Ayat aur tarjume ke wahi font jo dawateislami.net/quran par hain
export const alQalam = localFont({
  src: '../assets/fonts/al-qalam-quran.woff2',
  variable: '--font-alqalam',
  adjustFontFallback: false,
});

export const mehrNastaliq = localFont({
  src: '../assets/fonts/mehr-nastaliq.woff2',
  variable: '--font-mehr',
  adjustFontFallback: false,
  // ye font dusre Nastaliq fonts se chhota hai
  declarations: [{ prop: 'size-adjust', value: '128%' }],
});

// Sirf hindse, "-" aur ":". Bodoni aur Nastaliq ke hindse saaf nahi parhe jaate.
// Fallback nahi, warna baaqi huroof bhi fallback font mein aa jayenge.
export const loraNumbers = localFont({
  src: '../assets/fonts/lora-numbers.woff2',
  variable: '--font-lora-num',
  weight: '400 500',
  adjustFontFallback: false,
  declarations: [{ prop: 'unicode-range', value: 'U+2D, U+30-3A' }],
});

// Angrezi ke liye (footer mein banane wale ka naam)
export const bodoni = Bodoni_Moda({
  subsets: ['latin'],
  weight: ['500'],
  style: ['normal', 'italic'],
  variable: '--font-bodoni',
});

export const fontVariables = [alQalam, mehrNastaliq, loraNumbers, bodoni].map((f) => f.variable).join(' ');
