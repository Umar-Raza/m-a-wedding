import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getGuest } from '@/db/queries';
import { guestEvents, guestGrooms } from '@/lib/guests';
import { shareMetadata } from '@/lib/og';
import { InlineScript } from '@/components/card/InlineScript';
import { CardMotion } from '@/components/card/CardMotion';
import { Envelope } from '@/components/card/Envelope';
import { Hero } from '@/components/card/Hero';
import { Dawat } from '@/components/card/Dawat';
import { Events } from '@/components/card/Events';
import { SaveDate } from '@/components/card/SaveDate';
import { Footer } from '@/components/card/Footer';
import '@/components/card/card.css';

/**
 * Cache Components mein kam se kam ek slug dena zaroori hai (DD-07). Build par DB nahi chahiye, is liye
 * ek nakli slug jo isGuestSlug par hi 404 ho jata hai. Har asli mehmaan ka card pehli dafa khulne par
 * banta hai aur phir cache hota hai.
 */
export function generateStaticParams() {
  return [{ slug: '__placeholder__' }];
}

export async function generateMetadata({ params }: PageProps<'/[slug]'>): Promise<Metadata> {
  const guest = await getGuest((await params).slug);
  if (!guest) return {};
  const names = guestGrooms(guest)
    .map((g) => g.name)
    .join(' و ');
  // WhatsApp preview: upar mehmaan ka naam, neeche us ke events (DD-08)
  const events = guestEvents(guest).map((e) => e.title);
  const list = events.length > 1 ? `${events.slice(0, -1).join('، ')} اور ${events.at(-1)}` : events[0];
  return shareMetadata(`${guest.name} | دعوتِ شادی ${names}`, `آپ ${list} میں مدعو ہیں`, guest.grooms, `/${guest.slug}`);
}

/**
 * Lifafe se pehle <html> par class: "js" (JS hai), aur "locked" (scroll band) ya "skip-env" (?open se lifafa skip, testing ke liye).
 * Lifafa dikhne se pehle chalti hai, is liye koi jhatka nahi.
 */
const htmlClass = `document.documentElement.classList.add('js',new URLSearchParams(location.search).has('open')?'skip-env':'locked')`;

export default async function GuestCard({ params }: PageProps<'/[slug]'>) {
  const guest = await getGuest((await params).slug);
  if (!guest) notFound();

  const events = guestEvents(guest);
  const grooms = guestGrooms(guest);

  return (
    <>
      <InlineScript html={htmlClass} />
      <CardMotion>
        <Envelope guestName={guest.name} letter={grooms.map((g) => g.name).join(' و ')} />
        <main className="relative z-10 mx-auto max-w-[480px] overflow-hidden bg-cream">
          <Hero />
          <Dawat guest={guest} grooms={grooms} />
          <Events events={events} />
          <SaveDate events={events} />
          <Footer />
        </main>
      </CardMotion>
    </>
  );
}
