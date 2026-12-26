import { listGuests } from '@/db/queries';
import { guestsToCsv } from '@/lib/guest-import';
import { siteUrl } from '@/lib/site';

/**
 * Saare mehmaan CSV mein (backup, plan §5). Wapas /admin/import se aa sakte hain, apne purane link ke saath.
 * Login: proxy.ts, aur listGuests khud bhi check karta hai.
 */
export async function GET() {
  const rows = await listGuests();
  const day = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Karachi' }).format(new Date());
  return new Response(guestsToCsv(siteUrl, rows), {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="mehmaan-${day}.csv"`,
      'Cache-Control': 'private, no-store',
    },
  });
}
