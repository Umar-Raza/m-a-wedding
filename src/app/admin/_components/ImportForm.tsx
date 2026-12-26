'use client';

import Link from 'next/link';
import { useRef, useState, useTransition } from 'react';
import { AlertTriangleIcon, CheckCircle2Icon, DownloadIcon, FileUpIcon } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { FULL_FAMILY } from '@/lib/guest-form';
import { IMPORT_MAX_BYTES, IMPORT_MAX_ROWS, sampleCsv } from '@/lib/guest-import';
import { importGuests, previewImport, type ImportPreview, type ImportResult } from '../actions';
import { eventLabel, groomLabel } from './labels';

/** CSV: file chunein > preview (kuch save nahi) > save. Save par server file dobara jaanchta hai. */
export function ImportForm() {
  const input = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<{ name: string; text: string } | null>(null);
  const [preview, setPreview] = useState<ImportPreview | null>(null);
  const [withDuplicates, setWithDuplicates] = useState(false);
  const [result, setResult] = useState<ImportResult | null>(null);
  const [pending, start] = useTransition();

  function choose(f: File | undefined) {
    if (!f) return;
    setResult(null);
    setPreview(null);
    // Server Action 1 MB se bari file leta hi nahi; bhejne se pehle saaf jawab
    if (f.size > IMPORT_MAX_BYTES) {
      setFile(null);
      setPreview({ ok: false, error: 'File bohat bari hai (1 MB se zyada). Do hisson mein kar ke daalein.' });
      return;
    }
    start(async () => {
      const text = await f.text();
      setFile({ name: f.name, text });
      setPreview(await previewImport(text));
    });
  }

  function save() {
    if (!file) return;
    start(async () => setResult(await importGuests(file.text, withDuplicates)));
  }

  function reset() {
    setFile(null);
    setPreview(null);
    setResult(null);
    setWithDuplicates(false);
    if (input.current) input.current.value = '';
  }

  if (result?.ok) return <Done result={result} onAgain={reset} />;

  const rows = preview?.ok ? preview.rows : [];
  const bad = rows.filter((r) => r.errors.length);
  const existing = rows.filter((r) => !r.errors.length && r.duplicate === 'slug');
  const sameName = rows.filter((r) => !r.errors.length && r.duplicate === 'name');
  const toSave = rows.length - bad.length - existing.length - (withDuplicates ? 0 : sameName.length);

  return (
    <div className="grid gap-6">
      <Help />

      <div className="grid gap-2">
        <Label htmlFor="csv">CSV file</Label>
        <input
          ref={input}
          id="csv"
          type="file"
          accept=".csv,text/csv"
          onChange={(e) => choose(e.target.files?.[0])}
          disabled={pending}
          className="block w-full rounded-lg border bg-card p-2 text-sm file:me-3 file:rounded-md file:border-0 file:bg-primary file:px-3 file:py-1.5 file:text-primary-foreground"
        />
        {pending && !preview && <p className="text-sm text-muted-foreground">File parh rahe hain…</p>}
      </div>

      {preview && !preview.ok && (
        <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
          {preview.error}
        </p>
      )}
      {result && !result.ok && (
        <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
          {result.error}
        </p>
      )}

      {preview?.ok && (
        <section aria-label="Preview" className="grid gap-3">
          <p className="text-sm" aria-live="polite">
            <b>{file?.name}</b>: {rows.length} rows. <b>{toSave}</b> naye mehmaan banenge
            {bad.length > 0 && <>, {bad.length} mein ghalti (chhor di jayengi)</>}
            {existing.length > 0 && <>, {existing.length} ka link pehle se hai (chhor diye)</>}.
          </p>

          {sameName.length > 0 && (
            <label className="flex items-start gap-2 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm">
              <Checkbox checked={withDuplicates} onCheckedChange={(v) => setWithDuplicates(v === true)} className="mt-0.5" />
              <span>
                {sameName.length} naam pehle se list mein hain. Phir bhi naye bana dein? (Na chunein to woh chhor diye jayenge.)
              </span>
            </label>
          )}

          <ul className="grid gap-2">
            {rows.map((r) => (
              <PreviewItem key={r.line} row={r} withDuplicates={withDuplicates} />
            ))}
          </ul>

          <div className="sticky bottom-0 -mx-4 flex flex-wrap gap-2 border-t bg-background/95 p-4 backdrop-blur">
            <Button size="lg" className="h-10 px-5" onClick={save} disabled={pending || toSave === 0}>
              {pending ? 'Saving…' : `${toSave} mehmaan save karein`}
            </Button>
            <Button variant="ghost" size="lg" className="h-10" onClick={reset} disabled={pending}>
              Doosri file
            </Button>
          </div>
        </section>
      )}
    </div>
  );
}

type Row = Extract<ImportPreview, { ok: true }>['rows'][number];

function PreviewItem({ row: r, withDuplicates }: { row: Row; withDuplicates: boolean }) {
  const skipped = r.errors.length > 0 || r.duplicate === 'slug' || (r.duplicate === 'name' && !withDuplicates);
  return (
    <li className={`rounded-xl border bg-card p-3 text-sm ${skipped ? 'opacity-70' : ''} ${r.errors.length ? 'border-destructive/40' : ''}`}>
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="text-xs text-muted-foreground tabular-nums">Line {r.line}</span>
        <span dir="rtl" lang="ur" className="text-base font-medium">
          {r.name || '(naam nahi)'}
        </span>
        {r.link && <code className="rounded bg-muted px-1.5 py-0.5 text-xs">{r.link}</code>}
        {r.duplicate === 'slug' && <Badge variant="secondary">Pehle se hai</Badge>}
        {r.duplicate === 'name' && !r.errors.length && <Badge variant="secondary">Naam pehle se</Badge>}
      </div>
      {r.errors.length ? (
        <ul className="mt-1.5 grid gap-0.5 text-destructive">
          {r.errors.map((e) => (
            <li key={e} className="flex gap-1.5">
              <AlertTriangleIcon className="mt-0.5 size-3.5 shrink-0" /> {e}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-1 text-muted-foreground">
          {r.familyCount === FULL_FAMILY ? 'Poori family' : `${r.familyCount} afraad`} · {r.grooms.map(groomLabel).join(' & ')} · {r.eventKeys.map(eventLabel).join(', ')}
          {r.phone && <> · <span dir="ltr">{r.phone}</span></>}
        </p>
      )}
    </li>
  );
}

function Help() {
  function downloadSample() {
    const url = URL.createObjectURL(new Blob([sampleCsv()], { type: 'text/csv;charset=utf-8' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: 'mehmaan-namoona.csv' });
    a.click();
    URL.revokeObjectURL(url);
  }
  return (
    <Card>
      <CardContent className="grid gap-3 text-sm">
        <p>
          Excel ya Google Sheets mein mehmaan likh kar <b>CSV</b> mein save karein. Pehli line mein ye column (angrezi mein):
        </p>
        <ul className="grid gap-1 ps-4 [&>li]:list-disc">
          <li>
            <code>name</code>: card par jaisa aayega, misal{' '}
            <bdi lang="ur" dir="rtl" className="whitespace-nowrap">جناب احمد رضا صاحب</bdi>
          </li>
          <li>
            <code>link_name</code>: link ke liye angrezi mein chhota naam, misal <code>ahmed-raza</code>
          </li>
          <li>
            <code>family</code>: kitne afraad (khaali ho to 1), ya poori family ke liye <code>full</code>
          </li>
          <li>
            <code>groom</code>: <code>mazhar</code>, <code>azhar</code> ya <code>both</code>
          </li>
          <li>
            <code>events</code>: <code>mehndi, baraat, walima</code> mein se, ya <code>all</code>
          </li>
          <li>
            <code>phone</code>, <code>note</code>: optional
          </li>
        </ul>
        <p className="text-muted-foreground">
          Excel mein &quot;CSV UTF-8&quot; chunein, warna Urdu naam kharab ho jayenge. Ek dafa mein {IMPORT_MAX_ROWS} mehmaan tak.
          Export wali file (backup) bhi yahan wapas aa sakti hai: us ke mehmaan apne purane link ke saath aate hain.
        </p>
        <div>
          <Button type="button" variant="outline" size="sm" onClick={downloadSample}>
            <DownloadIcon /> Namoona file
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function Done({ result, onAgain }: { result: Extract<ImportResult, { ok: true }>; onAgain: () => void }) {
  return (
    <div className="grid justify-items-center gap-4 rounded-xl border bg-card p-8 text-center">
      <CheckCircle2Icon className="size-10 text-green-600" />
      <p className="text-lg font-semibold" role="status">
        {result.created} naye mehmaan ban gaye
      </p>
      {(result.skipped > 0 || result.failed > 0) && (
        <p className="text-sm text-muted-foreground">
          {result.skipped > 0 && <>{result.skipped} chhor diye (ghalti ya pehle se). </>}
          {result.failed > 0 && <>{result.failed} nahi bane: un ke link ke number khatam, thora alag link_name likhein.</>}
        </p>
      )}
      <div className="flex flex-wrap justify-center gap-2">
        <Button nativeButton={false} render={<Link href="/admin" />}>
          List dekhein
        </Button>
        <Button variant="ghost" onClick={onAgain}>
          <FileUpIcon /> Aur file
        </Button>
      </div>
    </div>
  );
}
