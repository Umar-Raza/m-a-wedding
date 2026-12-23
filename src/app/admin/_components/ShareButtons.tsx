'use client';

import { CopyIcon, MessageCircleIcon } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { guestUrl, shareMessage, whatsappLink } from '@/lib/whatsapp';

/** Site ka pata: NEXT_PUBLIC_SITE_URL, warna jis domain par admin khula hai */
function cardUrl(slug: string) {
  return guestUrl(process.env.NEXT_PUBLIC_SITE_URL || window.location.origin, slug);
}

export function CopyLinkButton({ slug, size = 'sm' }: { slug: string; size?: 'sm' | 'default' }) {
  async function copy() {
    const url = cardUrl(slug);
    try {
      await navigator.clipboard.writeText(url);
      toast.success('Link copy ho gaya', { description: url });
    } catch {
      // Purane browser / http par clipboard nahi milta
      window.prompt('Link copy karein:', url);
    }
  }
  return (
    <Button type="button" variant="outline" size={size} onClick={copy}>
      <CopyIcon /> Copy link
    </Button>
  );
}

export function WhatsAppButton({ slug, name, phone, size = 'sm' }: { slug: string; name: string; phone: string | null; size?: 'sm' | 'default' }) {
  function open() {
    window.open(whatsappLink(phone, shareMessage(name, cardUrl(slug))), '_blank', 'noopener');
  }
  return (
    <Button type="button" variant="outline" size={size} onClick={open} className="text-[#128c4b]">
      <MessageCircleIcon /> WhatsApp
    </Button>
  );
}
