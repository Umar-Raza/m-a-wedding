import type { Metadata, Viewport } from 'next';
import { groomKeys } from '@/config/wedding';
import { shareMetadata } from '@/lib/og';
import { siteUrl } from '@/lib/site';
import { fontVariables } from './fonts';
import './globals.css';

export const metadata: Metadata = {
  // WhatsApp preview ke liye asli URL zaroori hai (DD-08)
  metadataBase: new URL(siteUrl),
  ...shareMetadata('دعوتِ شادی | مظہر و اظہر', 'آپ کو دعوت دی جاتی ہے', groomKeys),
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
