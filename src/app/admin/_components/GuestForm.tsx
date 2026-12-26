'use client';

import Link from 'next/link';
import { useActionState, useState } from 'react';
import { CheckCircle2Icon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { GuestFormState } from '../actions';
import { FAMILY_MAX, isFullFamily, type GuestFormValues } from '@/lib/guest-form';
import { cleanSlugBase, SLUG_BASE_MAX, SLUG_DIGITS } from '@/lib/slug';
import { eventOptions, groomOptions } from './labels';
import { CopyLinkButton, WhatsAppButton } from './ShareButtons';

export interface GuestDefaults {
  name: string;
  familyCount: number;
  grooms: string[];
  eventKeys: string[];
  phone: string | null;
  note: string | null;
}

type Action = (state: GuestFormState, form: FormData) => Promise<GuestFormState>;

/** Naye mehmaan ke liye: sab events pehle se chune hue (zyada tar mehmaan sab mein), dulha khud chunna hai */
const blank: GuestDefaults = { name: '', familyCount: 1, grooms: [], eventKeys: eventOptions.map((e) => e.key), phone: null, note: null };

export function GuestForm({ action, defaults = blank, slug }: { action: Action; defaults?: GuestDefaults; slug?: string }) {
  // Save ke baad "ek aur mehmaan" par form naya (khaali) banane ke liye
  const [round, setRound] = useState(0);
  return <GuestFormInner key={round} action={action} defaults={defaults} slug={slug} onAnother={() => setRound((r) => r + 1)} />;
}

const toValues = (d: GuestDefaults): GuestFormValues => ({
  name: d.name,
  slugBase: '',
  // Poori family (0) ho to ginti ka khana khaali; checkbox hatane par admin likh de
  familyCount: isFullFamily(d.familyCount) ? '' : String(d.familyCount),
  fullFamily: isFullFamily(d.familyCount),
  grooms: d.grooms,
  eventKeys: d.eventKeys,
  phone: d.phone ?? '',
  note: d.note ?? '',
});

function GuestFormInner({ action, defaults, slug, onAnother }: { action: Action; defaults: GuestDefaults; slug?: string; onAnother: () => void }) {
  // <form action>: JS load hone se pehle bhi Server Action chalta hai
  const [state, formAction, pending] = useActionState(action, { status: 'idle' });
  const editing = Boolean(slug);

  if (state.status === 'created') return <Created state={state} onAnother={onAnother} />;

  const errors = state.status === 'error' ? state.errors : {};
  // React 19 action ke baad form khaali kar deta hai. Ghalti par server likhi hui values wapas bhejta hai,
  // aur form (naye key ke saath) unhi se dobara banta hai, taake client ka likha na mite.
  const v = state.status === 'error' ? state.values : toValues(defaults);

  return (
    <form key={state.status === 'error' ? state.at : 0} action={formAction} noValidate className="grid gap-6">
      {errors.form && (
        <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
          {errors.form}
        </p>
      )}

      <Field id="name" label="Naam (card par bilkul aise hi aayega)" error={errors.name}>
        <Input
          id="name"
          name="name"
          dir="rtl"
          lang="ur"
          defaultValue={v.name}
          placeholder="جناب احمد رضا صاحب"
          maxLength={120}
          required
          autoFocus={!editing && !v.name}
          className="h-11 text-lg"
          {...invalid('name', errors.name)}
        />
      </Field>

      {editing ? (
        <div className="grid gap-1.5">
          <span className="text-sm font-medium">Link</span>
          <p className="text-sm">
            <code className="rounded bg-muted px-1.5 py-0.5">/{slug}</code>
            <span className="ms-2 text-muted-foreground">Bheja ja chuka ho sakta hai, is liye nahi badalta.</span>
          </p>
        </div>
      ) : (
        <SlugField initial={v.slugBase} error={errors.slugBase} />
      )}

      <FamilyField count={v.familyCount} full={v.fullFamily} error={errors.familyCount} />

      <CheckGroup
        name="grooms"
        legend="Kis ka mehmaan"
        hint="Dono ka ho to dono chunein: card par “مظہر حسین اور اظہر حسین” aayega."
        options={groomOptions}
        checked={v.grooms}
        error={errors.grooms}
      />

      <CheckGroup name="eventKeys" legend="Events" options={eventOptions} checked={v.eventKeys} error={errors.eventKeys} />

      <Field id="phone" label="WhatsApp number (optional)" error={errors.phone} hint="Ho to WhatsApp button seedha is ki chat kholega.">
        <Input
          id="phone"
          name="phone"
          type="tel"
          inputMode="tel"
          dir="ltr"
          defaultValue={v.phone}
          placeholder="0300 1234567"
          className="h-10"
          {...invalid('phone', errors.phone)}
        />
      </Field>

      <Field id="note" label="Note (sirf admin ke liye, optional)" error={errors.note}>
        <Textarea id="note" name="note" dir="auto" defaultValue={v.note} placeholder="misal: dulhan ki khala" maxLength={300} rows={2} {...invalid('note', errors.note)} />
      </Field>

      <div className="flex gap-2">
        <Button type="submit" size="lg" className="h-10 px-5" disabled={pending}>
          {pending ? 'Saving…' : editing ? 'Save' : 'Mehmaan banayein'}
        </Button>
        <Button variant="ghost" size="lg" className="h-10" nativeButton={false} render={<Link href="/admin" />}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

/** Ginti, ya "Poori family" (card par "دعوت برائے پوری فیملی", ginti nahi) */
function FamilyField({ count, full, error }: { count: string; full: boolean; error?: string }) {
  const [isFull, setFull] = useState(full);
  return (
    <Field id="familyCount" label="Kitne afraad" error={error}>
      <div className="flex flex-wrap items-center gap-2">
        <Input
          id="familyCount"
          name="familyCount"
          type="number"
          inputMode="numeric"
          min={1}
          max={FAMILY_MAX}
          defaultValue={count}
          // Band khana form ke saath nahi jata; server bhi poori family par ginti nahi dekhta
          disabled={isFull}
          required={!isFull}
          aria-label="Kitne afraad"
          className="h-10 w-28"
          {...invalid('familyCount', error)}
        />
        <Label className="flex h-10 cursor-pointer items-center gap-2 rounded-lg border bg-card px-3 font-normal has-data-checked:border-primary has-data-checked:bg-primary/5">
          <Checkbox name="fullFamily" value="1" defaultChecked={full} onCheckedChange={(c) => setFull(c === true)} />
          Poori family
        </Label>
      </div>
    </Field>
  );
}

function SlugField({ initial, error }: { initial: string; error?: string }) {
  const [typed, setTyped] = useState(initial);
  const preview = cleanSlugBase(typed) || 'naam';
  return (
    <Field
      id="slugBase"
      label="Link ka naam (angrezi mein, chhota)"
      error={error}
      hint={
        <>
          Link banega: <code className="rounded bg-muted px-1.5 py-0.5">/{preview}-{'#'.repeat(SLUG_DIGITS)}</code> ({SLUG_DIGITS} random hindse)
        </>
      }
    >
      <Input
        id="slugBase"
        name="slugBase"
        // Uncontrolled: JS load hone se pehle likha hua bhi bacha rahe. Preview sirf state se.
        defaultValue={initial}
        onChange={(e) => setTyped(e.target.value)}
        placeholder="ahmed"
        maxLength={SLUG_BASE_MAX + 10}
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        required
        className="h-10"
        {...invalid('slugBase', error)}
      />
    </Field>
  );
}

const invalid = (id: string, error?: string) =>
  error ? { 'aria-invalid': true as const, 'aria-describedby': `${id}-error` } : {};

function Field({ id, label, error, hint, children }: { id: string; label: string; error?: string; hint?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {hint && !error && <p className="text-sm text-muted-foreground">{hint}</p>}
      {error && (
        <p id={`${id}-error`} className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

function CheckGroup({
  name,
  legend,
  hint,
  options,
  checked,
  error,
}: {
  name: string;
  legend: string;
  hint?: string;
  options: { key: string; label: string }[];
  checked: string[];
  error?: string;
}) {
  return (
    <fieldset className="grid gap-2" aria-describedby={error ? `${name}-error` : undefined}>
      <legend className="mb-1.5 text-sm font-medium">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <Label
            key={o.key}
            className="flex h-10 cursor-pointer items-center gap-2 rounded-lg border bg-card px-3 font-normal has-data-checked:border-primary has-data-checked:bg-primary/5"
          >
            <Checkbox name={name} value={o.key} defaultChecked={checked.includes(o.key)} />
            {o.label}
          </Label>
        ))}
      </div>
      {hint && !error && <p className="text-sm text-muted-foreground">{hint}</p>}
      {error && (
        <p id={`${name}-error`} className="text-sm text-destructive">
          {error}
        </p>
      )}
    </fieldset>
  );
}

function Created({ state, onAnother }: { state: Extract<GuestFormState, { status: 'created' }>; onAnother: () => void }) {
  return (
    <Card>
      <CardContent className="grid gap-4">
        <div className="flex items-start gap-3">
          <CheckCircle2Icon className="mt-0.5 size-5 shrink-0 text-green-700" />
          <div className="grid gap-1">
            <p className="font-medium">Mehmaan ban gaya</p>
            <p dir="rtl" lang="ur" className="text-left text-lg">
              {state.name}
            </p>
            <p className="text-sm">
              Link: <code className="rounded bg-muted px-1.5 py-0.5">/{state.slug}</code>
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <WhatsAppButton slug={state.slug} name={state.name} phone={state.phone} size="default" />
          <CopyLinkButton slug={state.slug} size="default" />
          <Button variant="outline" nativeButton={false} render={<a href={`/${state.slug}`} target="_blank" rel="noopener" />}>
            Card dekhein
          </Button>
        </div>
        <div className="flex gap-2 border-t pt-4">
          <Button onClick={onAnother}>Ek aur mehmaan</Button>
          <Button variant="ghost" nativeButton={false} render={<Link href="/admin" />}>
            List par wapas
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
