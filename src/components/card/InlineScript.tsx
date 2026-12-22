'use client';

/**
 * HTML parse hote hi chalne wali chhoti script (React aane se pehle).
 * Server par text/javascript, client par text/plain, taake React dev mein warning na de
 * (node_modules/next/dist/docs/app/guides/preventing-flash-before-hydration.md).
 */
export function InlineScript({ html }: { html: string }) {
  return (
    <script
      type={typeof window === 'undefined' ? 'text/javascript' : 'text/plain'}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
