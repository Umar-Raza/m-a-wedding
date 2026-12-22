import type { WeddingEvent } from '@/config/wedding';

const TZ = 'Asia/Karachi';
const PK_OFFSET = '+05:00';

export function eventStart(e: WeddingEvent): Date {
  return new Date(`${e.date}T${e.time}:00${PK_OFFSET}`);
}

export function eventEnd(e: WeddingEvent): Date {
  const end = new Date(`${e.date}T${e.endTime}:00${PK_OFFSET}`);
  // Khatam hone ka waqt aadhi raat ke baad ho to agla din
  if (end <= eventStart(e)) end.setDate(end.getDate() + 1);
  return end;
}

export function mapLink(e: WeddingEvent): string {
  return e.mapUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${e.venue}, ${e.address}`)}`;
}

/** Tareekh ke hisse Urdu mein: ہفتہ / 20 / فروری / 2027. ur-PK mein hindse angrezi hi hote hain. */
export function dateParts(d: Date) {
  const part = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('ur-PK', { ...o, timeZone: TZ }).format(d);
  return {
    weekday: part({ weekday: 'long' }),
    day: part({ day: 'numeric' }),
    month: part({ month: 'long' }),
    year: part({ year: 'numeric' }),
  };
}

/**
 * "شام 7 بجے", "دوپہر 1:30 بجے". Intl ur-PK "PM" deta hai, is liye apna.
 * Pakistan time (UTC+5, koi daylight saving nahi), is liye seedha +5 ghante.
 */
export function formatTimeUr(d: Date): string {
  const local = new Date(d.getTime() + 5 * 3_600_000);
  const h = local.getUTCHours();
  const m = local.getUTCMinutes();
  const period = h < 4 ? 'رات' : h < 12 ? 'صبح' : h < 16 ? 'دوپہر' : h < 20 ? 'شام' : 'رات';
  const h12 = h % 12 || 12;
  return `${period} ${m ? `${h12}:${String(m).padStart(2, '0')}` : h12} بجے`;
}

/** Calendar formats ke liye UTC: 20270220T140000Z */
export function toUtcStamp(d: Date): string {
  return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
}
