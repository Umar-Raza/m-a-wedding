import { wedding, type WeddingEvent } from '@/config/wedding';
import { eventEnd, eventStart, toUtcStamp } from './time';

// Events saanjhe hain, is liye calendar mein dono bhaiyon ke naam
const couple = `${wedding.grooms.mazhar.name} و ${wedding.grooms.azhan.name}`;

function eventTitle(e: WeddingEvent): string {
  return `${e.title}: ${couple}`;
}

function eventLocation(e: WeddingEvent): string {
  return `${e.venue}، ${e.address}`;
}

const details = `رابطہ: ${wedding.contact.phones.map((p) => `${p.name} ${p.number}`).join('، ')}`;

/** Android / Google Calendar ke liye link */
export function googleCalendarUrl(e: WeddingEvent): string {
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: eventTitle(e),
    dates: `${toUtcStamp(eventStart(e))}/${toUtcStamp(eventEnd(e))}`,
    location: eventLocation(e),
    details,
    ctz: 'Asia/Karachi',
  });
  return `https://calendar.google.com/calendar/render?${params}`;
}

function icsEscape(s: string): string {
  return s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
}

/** DTSTAMP ke liye ek pakka waqt (build ke waqt "abhi" lena cache components mein mana hai) */
const STAMP = '20261222T000000Z';

/** iPhone / Outlook ke liye .ics file ka text */
export function icsContent(e: WeddingEvent): string {
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//MA Wedding//UR',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${e.key}-${e.date}@ma-wedding`,
    `DTSTAMP:${STAMP}`,
    `DTSTART:${toUtcStamp(eventStart(e))}`,
    `DTEND:${toUtcStamp(eventEnd(e))}`,
    `SUMMARY:${icsEscape(eventTitle(e))}`,
    `LOCATION:${icsEscape(eventLocation(e))}`,
    `DESCRIPTION:${icsEscape(details)}`,
    'BEGIN:VALARM',
    'TRIGGER:-PT3H',
    'ACTION:DISPLAY',
    `DESCRIPTION:${icsEscape(e.title)}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}
