import { wedding } from '@/config/wedding';
import { icsContent } from '@/lib/calendar';

// Har event ki ek .ics file build par: /calendar/mehndi.ics, /calendar/baraat.ics ...
// Is mein kisi mehmaan ka data nahi, sirf saanjhe event.
export async function generateStaticParams() {
  return wedding.events.map((e) => ({ file: `${e.key}.ics` }));
}

export async function GET(_req: Request, { params }: RouteContext<'/calendar/[file]'>) {
  const { file } = await params;
  const event = wedding.events.find((e) => `${e.key}.ics` === file);
  if (!event) return new Response('Not found', { status: 404 });

  return new Response(icsContent(event), {
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': `attachment; filename="${file}"`,
    },
  });
}
