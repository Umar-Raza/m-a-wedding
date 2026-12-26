import type { Metadata } from 'next';
import type { GroomKey } from '@/config/wedding';

/**
 * WhatsApp preview ki tasveer (DD-08). public/og/*.jpg pehle se bani hain (tools/make-og.mjs),
 * kyunke next/og Urdu Nastaliq nahi jor sakta. Mehmaan ka naam preview ke title mein aata hai.
 */
export function ogImage(grooms: readonly GroomKey[]) {
  const file = grooms.length === 1 ? (grooms[0] === 'mazhar' ? 'mazhar' : 'azhar') : 'both';
  return { url: `/og/${file}.jpg`, width: 1200, height: 630, type: 'image/jpeg', alt: 'دعوتِ شادی' };
}

/** Preview ke saare tags: WhatsApp og: wale parhta hai, <title> nahi */
export function shareMetadata(title: string, description: string, grooms: readonly GroomKey[], path = '/'): Metadata {
  const image = ogImage(grooms);
  return {
    title,
    description,
    openGraph: { type: 'website', locale: 'ur_PK', title, description, url: path, images: [image] },
    twitter: { card: 'summary_large_image', title, description, images: [image.url] },
  };
}
