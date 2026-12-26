import type { Metadata } from 'next';
import { Toaster } from '@/components/ui/sonner';

export const metadata: Metadata = {
  title: 'Admin | M & A Wedding',
};

/**
 * Admin shadcn/ui mein, angrezi (ltr). Card ka Urdu/rtl root layout se aata hai, us ko yahan palat dete hain.
 * Rang aur font globals.css ke `body:has(> .admin)` se (DD-01).
 */
export default function AdminLayout({ children }: LayoutProps<'/admin'>) {
  return (
    <div lang="en" dir="ltr" className="admin min-h-dvh font-sans font-normal">
      {children}
      {/* Sonner khud <html dir="rtl"> parhta hai; admin angrezi hai is liye ltr */}
      <Toaster position="top-center" dir="ltr" />
    </div>
  );
}
