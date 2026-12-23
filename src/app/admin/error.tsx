'use client';

import Link from 'next/link';
import { TriangleAlertIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';

/**
 * Admin mein koi anjaani ghalti (misal database tak na pahunch saka). Asal tafseel sirf server ke log mein;
 * yahan us ka number (digest) taake log mein dhoonda ja sake.
 */
export default function AdminError({ error, retry }: { error: unknown; retry: () => void }) {
  const digest = error instanceof Error && 'digest' in error ? String(error.digest) : null;
  return (
    <main className="mx-auto grid max-w-md gap-4 p-6 pt-16 text-center">
      <TriangleAlertIcon className="mx-auto size-8 text-destructive" />
      <h1 className="text-lg font-semibold">Kuch ghalat ho gaya</h1>
      <p className="text-sm text-muted-foreground">
        Shayad internet ya database ka masla hai. Dobara koshish karein. Baar baar ho to developer ko batayein
        {digest && (
          <>
            {' '}
            (code <code>{digest}</code>)
          </>
        )}
        .
      </p>
      <div className="flex justify-center gap-2">
        <Button onClick={() => retry()}>Dobara koshish</Button>
        <Button variant="outline" nativeButton={false} render={<Link href="/admin" />}>
          List
        </Button>
      </div>
    </main>
  );
}
