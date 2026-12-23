import type { Metadata, Viewport } from 'next';
import { fontVariables } from './fonts';
import './globals.css';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

export const metadata: Metadata = {
  // WhatsApp preview ke liye asli URL zaroori hai (DD-08)
  metadataBase: new URL(siteUrl),
  title: 'دعوتِ شادی | مظہر و اذہان',
  description: 'آپ کو دعوت دی جاتی ہے',
  // Kisi mehmaan ka card Google par na aaye (DD-09)
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: '#420b12',
  viewportFit: 'cover',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    // Card ka lifafa <html> par "js" / "locked" class lagata hai, is liye suppressHydrationWarning
    <html lang="ur" dir="rtl" className={fontVariables} suppressHydrationWarning>
      {/* Browser extensions (jaise ColorZilla ka `cz-shortcut-listen`) body par attribute lagati hain: us ka hydration warning band. */}
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
