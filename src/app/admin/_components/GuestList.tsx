'use client';

import Link from 'next/link';
import { useMemo, useState, useTransition } from 'react';
import { PencilIcon, SearchIcon, Trash2Icon, UsersIcon } from 'lucide-react';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { isFullFamily } from '@/lib/guest-form';
import { deleteGuest } from '../actions';
import { eventLabel, groomLabel } from './labels';
import { CopyLinkButton, WhatsAppButton } from './ShareButtons';

export interface GuestItem {
  id: string;
  name: string;
  slug: string;
  familyCount: number;
  grooms: string[];
  eventKeys: string[];
  phone: string | null;
  note: string | null;
}

export function GuestList({ guests }: { guests: GuestItem[] }) {
  const [query, setQuery] = useState('');

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return guests;
    return guests.filter((g) => [g.name, g.slug, g.phone ?? '', g.note ?? ''].some((v) => v.toLowerCase().includes(q)));
  }, [guests, query]);

  if (!guests.length) {
    return (
      <div className="grid justify-items-center gap-3 rounded-xl border border-dashed p-10 text-center">
        <UsersIcon className="size-8 text-muted-foreground" />
        <p className="text-muted-foreground">Abhi koi mehmaan nahi.</p>
        <Button nativeButton={false} render={<Link href="/admin/new" />}>
          Pehla mehmaan banayein
        </Button>
      </div>
    );
  }

  return (
    <section aria-label="Mehmaanon ki list" className="grid gap-3">
      <div className="relative">
        <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Naam, link, number ya note se dhoondein"
          aria-label="Mehmaan dhoondein"
          className="h-10 pl-9"
        />
      </div>
      {query && (
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {shown.length} / {guests.length} mehmaan
        </p>
      )}
      <ul className="grid gap-3">
        {shown.map((g) => (
          <GuestRow key={g.id} guest={g} />
        ))}
      </ul>
    </section>
  );
}

function GuestRow({ guest: g }: { guest: GuestItem }) {
  return (
    <li className="grid gap-3 rounded-xl border bg-card p-4">
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          {/* Admin angrezi (ltr) hai: Urdu naam bhi baen se, link aur ginti ki seedh mein */}
          <p dir="rtl" lang="ur" className="text-left text-lg leading-normal">
            {g.name}
          </p>
          <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
            <a href={`/${g.slug}`} target="_blank" rel="noopener" className="font-mono text-foreground underline-offset-4 hover:underline">
              /{g.slug}
            </a>
            <span aria-hidden>·</span>
            <span>
              {isFullFamily(g.familyCount) ? 'Poori family' : `${g.familyCount} ${g.familyCount === 1 ? 'fard' : 'afraad'}`}
            </span>
            {g.phone && (
              <>
                <span aria-hidden>·</span>
                <span className="tabular-nums">{g.phone}</span>
              </>
            )}
          </p>
        </div>
        <Button variant="ghost" size="icon" aria-label={`Edit ${g.slug}`} nativeButton={false} render={<Link href={`/admin/edit/${g.id}`} />}>
          <PencilIcon />
        </Button>
        <DeleteButton guest={g} />
      </div>

      <div className="flex flex-wrap gap-1.5">
        {g.grooms.map((k) => (
          <Badge key={k}>{groomLabel(k)}</Badge>
        ))}
        {g.eventKeys.map((k) => (
          <Badge key={k} variant="outline">
            {eventLabel(k)}
          </Badge>
        ))}
      </div>

      {g.note && (
        // Note Urdu mein bhi ho sakta hai
        <p dir="auto" className="text-left text-sm text-muted-foreground">
          {g.note}
        </p>
      )}

      <div className="flex flex-wrap gap-2">
        <WhatsAppButton slug={g.slug} name={g.name} phone={g.phone} />
        <CopyLinkButton slug={g.slug} />
      </div>
    </li>
  );
}

function DeleteButton({ guest }: { guest: GuestItem }) {
  const [pending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);

  function remove() {
    setOpen(false);
    startTransition(async () => {
      const { ok } = await deleteGuest(guest.id);
      if (ok) toast.success('Mehmaan delete ho gaya', { description: `/${guest.slug} ab nahi khulega.` });
      else toast.error('Ye mehmaan pehle hi delete ho chuka tha.');
    });
  }

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger render={<Button variant="ghost" size="icon" aria-label={`Delete ${guest.slug}`} disabled={pending} className="text-destructive" />}>
        <Trash2Icon />
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Mehmaan delete karein?</AlertDialogTitle>
          <AlertDialogDescription>
            <span dir="rtl" lang="ur" className="block text-base text-foreground">
              {guest.name}
            </span>
            Link <code>/{guest.slug}</code> band ho jayega. Agar bheja ja chuka hai to mehmaan ko &quot;link nahi mila&quot; dikhega. Ye wapas nahi hota.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={remove}>
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
