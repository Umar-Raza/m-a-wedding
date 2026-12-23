import { wedding } from '@/config/wedding';

/**
 * WhatsApp ke liye number: sirf hindse, mulk ke code ke saath.
 * "0300-1234567" -> "923001234567", "+92 300 1234567" -> "923001234567", "0044..." -> "44...".
 */
export function whatsappNumber(phone: string | null | undefined): string | null {
  if (!phone) return null;
  let d = phone.replace(/\D/g, '');
  if (d.startsWith('00')) d = d.slice(2);
  else if (d.length === 11 && d.startsWith('03')) d = `92${d.slice(1)}`; // Pakistani mobile
  return d.length >= 10 ? d : null;
}

export function guestUrl(siteUrl: string, slug: string): string {
  return `${siteUrl.replace(/\/+$/, '')}/${slug}`;
}

export function shareMessage(name: string, link: string): string {
  return wedding.share.message.replace('{name}', name).replace('{link}', link);
}

/** Number ho to seedha us ki chat, warna WhatsApp khud contact chunwata hai (plan §7) */
export function whatsappLink(phone: string | null | undefined, message: string): string {
  const n = whatsappNumber(phone);
  return `https://wa.me/${n ?? ''}?text=${encodeURIComponent(message)}`;
}
