import Link from 'next/link';
import { ArrowLeftIcon, LogOutIcon, PlusIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { logout } from '../actions';

/** Har admin page ke upar. `back` ho to list par wapas ka teer, warna "Naya mehmaan". */
export function AdminHeader({ title, back = false }: { title: string; back?: boolean }) {
  return (
    <header className="sticky top-0 z-20 border-b bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-3xl items-center gap-2 px-4">
        {back && (
          <Button variant="ghost" size="icon" aria-label="Wapas list par" nativeButton={false} render={<Link href="/admin" />}>
            <ArrowLeftIcon />
          </Button>
        )}
        <h1 className="me-auto truncate text-base font-semibold">{title}</h1>
        {!back && (
          <Button nativeButton={false} render={<Link href="/admin/new" />}>
            <PlusIcon /> Naya mehmaan
          </Button>
        )}
        <form action={logout}>
          <Button type="submit" variant="ghost" size="icon" aria-label="Logout" title="Logout">
            <LogOutIcon />
          </Button>
        </form>
      </div>
    </header>
  );
}
